"""Tests for the Wiener Linien Austria coordinator."""

from __future__ import annotations

from datetime import timedelta
from unittest.mock import AsyncMock, patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_SCAN_INTERVAL
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import UpdateFailed
from homeassistant.util import dt as dt_util

from custom_components.wiener_linien_austria.batch import BatchResult
from custom_components.wiener_linien_austria.const import (
    CONF_DIVA,
    CONF_LINES,
    DOMAIN,
)
from custom_components.wiener_linien_austria.coordinator import (
    MonitorData,
    WienerLinienAustriaCoordinator,
    _normalise_lines,
    _parse_iso,
    _parse_monitor_body,
)

from .conftest import make_entry as _make_entry

# ---------------------------------------------------------------------------
# Parsing
# ---------------------------------------------------------------------------


def test_parse_monitor_body_sorts_by_countdown(monitor_fixture) -> None:
    """_parse_monitor_body sorts all departures by countdown ascending."""
    result = _parse_monitor_body(monitor_fixture, None, "2026-04-20T14:00:00+0200")
    countdowns = [d.countdown for d in result.departures]
    assert countdowns == sorted(countdowns)
    assert result.server_time == "2026-04-20T14:00:00+0200"


def test_parse_monitor_body_surfaces_platform(monitor_fixture) -> None:
    """The `platform` field (Gleis, e.g. "1" / "2") round-trips through Departure."""
    result = _parse_monitor_body(
        monitor_fixture, None, monitor_fixture["message"]["serverTime"]
    )
    # At least one departure in the fixture has a platform — capture it and
    # confirm it also appears in the dict form surfaced to sensor attributes.
    with_platform = [d for d in result.departures if d.platform]
    assert with_platform, (
        "fixture should contain at least one departure with a platform"
    )
    d = with_platform[0]
    assert isinstance(d.platform, str)
    assert d.to_dict()["platform"] == d.platform


def test_parse_monitor_body_filters_by_selected_lines(monitor_fixture) -> None:
    """Only selected line keys are included when `selected` is provided."""
    selected = {"U1|H|Leopoldau"}
    result = _parse_monitor_body(
        monitor_fixture, selected, monitor_fixture["message"]["serverTime"]
    )
    assert all(
        d.line == "U1" and d.direction == "H" and d.towards == "Leopoldau"
        for d in result.departures
    )


def test_parse_monitor_body_empty_returns_empty() -> None:
    """Missing `data` or empty monitors list returns an empty MonitorData."""
    result = _parse_monitor_body({}, None, None)
    assert result.departures == []
    assert result.server_time is None


def test_parse_monitor_body_preserves_vehicle_towards_on_branching_lines() -> None:
    """Each departure keeps its own `vehicle.towards`, not the line's.

    Regression for #18: U1 stop "Taubstummengasse" — the API returns one
    line block with `line.towards` set to whichever terminus the *next*
    vehicle is heading to (Oberlaa or Alaudagasse), but individual
    departures within that block carry their actual `vehicle.towards`.
    The parser must surface those per-vehicle destinations and must not
    drop the whole block when `line.towards` differs from the user's
    saved selection key.
    """
    body = {
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "towards": "Alaudagasse",
                            "direction": "R",
                            "type": "ptMetro",
                            "barrierFree": True,
                            "realtimeSupported": True,
                            "trafficjam": False,
                            "departures": {
                                "departure": [
                                    {
                                        "departureTime": {"countdown": 0},
                                        "vehicle": {"towards": "Oberlaa"},
                                    },
                                    {
                                        "departureTime": {"countdown": 3},
                                        "vehicle": {"towards": "Alaudagasse"},
                                    },
                                ]
                            },
                        }
                    ]
                }
            ]
        }
    }
    # User selected the OTHER terminus (Oberlaa) at config-flow time.
    selected = {"U1|R|Oberlaa"}
    result = _parse_monitor_body(body, selected, None)
    # Line block is not dropped, both departures kept, towards reflects
    # the actual vehicle destination.
    assert {d.towards for d in result.departures} == {"Oberlaa", "Alaudagasse"}
    assert all(d.line == "U1" and d.direction == "R" for d in result.departures)


def _cooling_body(vehicle: dict | None) -> dict:
    """One U3 departure whose `vehicle` block is the test's variable."""
    departure: dict = {"departureTime": {"countdown": 4}}
    if vehicle is not None:
        departure["vehicle"] = vehicle
    return {
        "data": {
            "monitors": [
                {
                    "locationStop": {"properties": {"attributes": {"rbl": 4921}}},
                    "lines": [
                        {
                            "name": "U3",
                            "towards": "Simmering",
                            "direction": "H",
                            "type": "ptMetro",
                            "departures": {"departure": [departure]},
                        }
                    ],
                }
            ]
        }
    }


@pytest.mark.parametrize(
    ("vehicle", "expected"),
    [
        ({"cooling": True}, True),
        ({"cooling": False}, False),
        ({"towards": "Simmering"}, False),
        (None, False),
    ],
    ids=["cooled", "not-cooled", "key-absent", "no-vehicle-block"],
)
def test_parse_monitor_body_reads_cooling_from_the_vehicle(vehicle, expected) -> None:
    """`cooling` lives on the vehicle, not the line, and is optional.

    The monitor endpoint only populates `departure.vehicle` "wenn
    abweichend von der Linie", so a row can legitimately arrive with no
    vehicle block at all. Absent must read as False rather than raising —
    the card renders only the positive case, so an unreported vehicle
    simply shows no snowflake.
    """
    result = _parse_monitor_body(_cooling_body(vehicle), None, None)

    assert len(result.departures) == 1
    assert result.departures[0].cooling is expected


def _step_free_body(line_flag: bool | None, vehicle: dict | None) -> dict:
    """The cooling body as a line 26 tram, with the line's `barrierFree` set."""
    body = _cooling_body(vehicle)
    line = body["data"]["monitors"][0]["lines"][0]
    line.update(name="26", type="ptTram", towards="Hausfeldstraße U")
    if line_flag is not None:
        line["barrierFree"] = line_flag
    return body


@pytest.mark.parametrize(
    ("line_flag", "vehicle", "expected"),
    [
        (True, {"barrierFree": False}, False),
        (False, {"barrierFree": True}, True),
        (True, {"cooling": True}, True),
        (False, None, False),
        (None, None, None),
        (True, {"barrierFree": "yes"}, None),
    ],
    ids=[
        "high-floor-on-step-free-line",
        "low-floor-on-mixed-line",
        "vehicle-silent",
        "no-vehicle-block",
        "nobody-says",
        "not-a-bool",
    ],
)
def test_parse_monitor_body_reads_step_free_from_the_vehicle(
    line_flag, vehicle, expected
) -> None:
    """The vehicle's `barrierFree` beats the line's (issue #135).

    On lines 25 and 26 the line flag stays put while E2s and Flexitys
    alternate, so only the vehicle tells a high-floor tram apart. Where
    nothing says, the row carries None rather than a guessed False.
    """
    result = _parse_monitor_body(_step_free_body(line_flag, vehicle), None, None)

    assert len(result.departures) == 1
    assert result.departures[0].barrier_free is expected


def test_departure_to_dict_carries_cooling() -> None:
    """The attribute payload exposes `cooling` so the card can read it."""
    result = _parse_monitor_body(_cooling_body({"cooling": True}), None, None)

    assert result.departures[0].to_dict()["cooling"] is True


def test_parse_monitor_body_falls_back_to_line_towards_when_vehicle_missing() -> None:
    """If `vehicle.towards` is absent, fall back to `line.towards`."""
    body = {
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U2",
                            "towards": "Seestadt",
                            "direction": "H",
                            "type": "ptMetro",
                            "barrierFree": True,
                            "realtimeSupported": True,
                            "trafficjam": False,
                            "departures": {
                                "departure": [
                                    {"departureTime": {"countdown": 1}},
                                ]
                            },
                        }
                    ]
                }
            ]
        }
    }
    result = _parse_monitor_body(body, None, None)
    assert [d.towards for d in result.departures] == ["Seestadt"]


# ---------------------------------------------------------------------------
# stops_ahead enrichment (per-departure trip-pattern lookup)
# ---------------------------------------------------------------------------


def _u1_catalogue_for_coord():
    """Catalogue + trip-pattern index covering U1 H + R for enrichment tests."""
    from custom_components.wiener_linien_austria.static import (
        StaticCatalogue,
        Station,
        TripPattern,
        TripPatternIndex,
    )

    stations = {
        62000001: Station(62000001, "Reumannplatz", "Wien", 16.37, 48.18, [4001]),
        60201012: Station(
            60201012, "Stephansplatz", "Wien", 16.37, 48.21, [4111, 4118]
        ),
        62000002: Station(62000002, "Praterstern", "Wien", 16.39, 48.22, [4222]),
        62000003: Station(62000003, "Leopoldau", "Wien", 16.47, 48.27, [4333]),
    }
    h_pattern = TripPattern(
        line_id=301, pattern_id=1, direction=1, stops=(4001, 4111, 4222, 4333)
    )
    r_pattern = TripPattern(
        line_id=301, pattern_id=2, direction=2, stops=(4333, 4222, 4118, 4001)
    )
    index = TripPatternIndex(
        patterns_by_line={301: [h_pattern, r_pattern]},
        lines_by_label={"U1": 301},
        means_by_line={301: "ptMetro"},
    )
    return StaticCatalogue(
        stations_by_diva=stations,
        last_fetched="t",
        trip_patterns=index,
    )


def _u1_h_body() -> dict:
    """A /monitor body with one U1/H departure towards Leopoldau."""
    return {
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "towards": "Leopoldau",
                            "direction": "H",
                            "type": "ptMetro",
                            "barrierFree": True,
                            "realtimeSupported": True,
                            "trafficjam": False,
                            "departures": {
                                "departure": [
                                    {
                                        "departureTime": {"countdown": 2},
                                        "vehicle": {"towards": "Leopoldau"},
                                    },
                                ]
                            },
                        }
                    ]
                }
            ]
        }
    }


def _wlb_catalogue():
    """A catalogue that spells LineID 399 the way linien.csv does ("LB").

    That is the pre-refresh shape a running install has on the first tick
    after upgrading: the cached index still carries the CSV label while
    the feed is already answering "WLB".
    """
    from custom_components.wiener_linien_austria.static import (
        StaticCatalogue,
        Station,
        TripPattern,
        TripPatternIndex,
    )

    stations = {
        62000010: Station(62000010, "Eichenstraße", "Wien", 16.34, 48.18, [4900]),
        62000011: Station(62000011, "Wien Oper", "Wien", 16.37, 48.20, [4901]),
    }
    index = TripPatternIndex(
        patterns_by_line={
            399: [
                TripPattern(line_id=399, pattern_id=1, direction=1, stops=(4900, 4901))
            ]
        },
        lines_by_label={"LB": 399},
        means_by_line={399: "ptTramWLB"},
    )
    return StaticCatalogue(
        stations_by_diva=stations, last_fetched="t", trip_patterns=index
    )


def _wlb_body() -> dict:
    """One Badner Bahn departure, spelled the way /monitor spells it."""
    return {
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "WLB",
                            "lineId": 399,
                            "towards": "Wien Oper",
                            "direction": "H",
                            "type": "ptTramWLB",
                            "barrierFree": True,
                            "realtimeSupported": True,
                            "trafficjam": False,
                            "departures": {
                                "departure": [
                                    {
                                        "departureTime": {"countdown": 4},
                                        "vehicle": {"towards": "Wien Oper"},
                                    },
                                ]
                            },
                        }
                    ]
                }
            ]
        }
    }


def test_parse_monitor_body_keeps_legacy_line_label_selection() -> None:
    """A selection saved as "LB|H" still matches the feed's "WLB" rows.

    Issue #110: the picker offered the static catalogue's label, the feed
    answers with a different one, and the (line, direction) compare dropped
    every Badner Bahn departure without logging anything.
    """
    result = _parse_monitor_body(
        _wlb_body(),
        {"LB|H"},
        None,
        catalogue=_wlb_catalogue(),
        entry_rbls=[4900],
    )
    assert [d.line for d in result.departures] == ["WLB"]


def test_normalise_lines_canonicalises_legacy_selection() -> None:
    """Saved keys are folded onto the realtime spelling before matching.

    This is the path a user is on once the catalogue has refreshed: it now
    spells LineID 399 "WLB" like the feed does, so the lineId join has
    nothing left to widen and the saved "LB|H" has to be translated on the
    way in instead.
    """
    from custom_components.wiener_linien_austria.static import (
        StaticCatalogue,
        Station,
        TripPattern,
        TripPatternIndex,
    )

    refreshed = StaticCatalogue(
        stations_by_diva={
            62000010: Station(62000010, "Eichenstraße", "Wien", 16.34, 48.18, [4900]),
            62000011: Station(62000011, "Wien Oper", "Wien", 16.37, 48.20, [4901]),
        },
        last_fetched="t",
        trip_patterns=TripPatternIndex(
            patterns_by_line={
                399: [
                    TripPattern(
                        line_id=399, pattern_id=1, direction=1, stops=(4900, 4901)
                    )
                ]
            },
            lines_by_label={"WLB": 399},
            means_by_line={399: "ptTramWLB"},
        ),
    )
    assert _normalise_lines(["LB|H"]) == {"WLB|H"}
    result = _parse_monitor_body(
        _wlb_body(),
        _normalise_lines(["LB|H"]),
        None,
        catalogue=refreshed,
        entry_rbls=[4900],
    )
    assert [d.line for d in result.departures] == ["WLB"]


def test_parse_monitor_body_matches_realtime_line_label_selection() -> None:
    """The realtime spelling matches directly, with or without a catalogue."""
    for catalogue in (_wlb_catalogue(), None):
        result = _parse_monitor_body(
            _wlb_body(), {"WLB|H"}, None, catalogue=catalogue, entry_rbls=[4900]
        )
        assert [d.line for d in result.departures] == ["WLB"]


def test_parse_monitor_body_line_id_alias_respects_direction() -> None:
    """The lineId join widens the label, never the direction."""
    result = _parse_monitor_body(
        _wlb_body(),
        {"LB|R"},
        None,
        catalogue=_wlb_catalogue(),
        entry_rbls=[4900],
    )
    assert result.departures == []


def test_parse_monitor_body_line_id_alias_does_not_leak_other_lines() -> None:
    """An unrelated line is not pulled in just because a lineId is present."""
    body = _wlb_body()
    body["data"]["monitors"][0]["lines"][0].update({"name": "6", "lineId": 106})
    result = _parse_monitor_body(
        body, {"LB|H"}, None, catalogue=_wlb_catalogue(), entry_rbls=[4900]
    )
    assert result.departures == []


def test_parse_monitor_body_stops_ahead_uses_line_id_for_aliased_line() -> None:
    """stops_ahead resolves off lineId when the label lookup would miss."""
    result = _parse_monitor_body(
        _wlb_body(), None, None, catalogue=_wlb_catalogue(), entry_rbls=[4900]
    )
    sa = result.departures[0].stops_ahead
    assert sa is not None
    assert [s["name"] for s in sa] == ["Wien Oper"]


def _wlb_two_platforms():
    """Eichenstraße's Badner Bahn platforms as the route data has them:
    399 Oper-bound (Direction 2), 427 Baden-bound (Direction 1)."""
    from custom_components.wiener_linien_austria.static import (
        StaticCatalogue,
        Station,
        TripPattern,
        TripPatternIndex,
    )

    stations = {
        1: Station(1, "Eichenstraße", "Wien", 16.34, 48.18, [399, 427]),
        2: Station(2, "Matzleinsdorfer Platz", "Wien", 16.35, 48.18, [400]),
        3: Station(3, "Oper, Karlsplatz", "Wien", 16.37, 48.20, [401]),
        4: Station(4, "Bhf. Meidling", "Wien", 16.33, 48.17, [428]),
        5: Station(5, "Josefsplatz", "Baden", 16.23, 48.01, [429]),
    }
    index = TripPatternIndex(
        patterns_by_line={
            399: [
                TripPattern(399, 1, 1, (427, 428, 429)),
                TripPattern(399, 2, 2, (399, 400, 401)),
            ]
        },
        lines_by_label={"WLB": 399},
    )
    return StaticCatalogue(
        stations_by_diva=stations, last_fetched="t", trip_patterns=index
    )


def _wlb_line(direction: str, towards: str, planned: str, *, live: bool) -> dict:
    time = {"countdown": 5, "timePlanned": f"2026-11-10T{planned}:00.000+0100"}
    if live:
        time["timeReal"] = f"2026-11-10T{planned}:30.000+0100"
    return {
        "name": "WLB",
        "lineId": 399,
        "towards": towards,
        "direction": direction,
        "type": "ptTramWLB",
        "departures": {"departure": [{"departureTime": time}]},
    }


# The feed's serverTime, just before its first departure. Without it the
# parser falls back to the wall clock, and once 05:05 has passed it drops
# every row as gone.
WLB_SERVER_TIME = "2026-11-10T05:00:00.000+0100"


def _wlb_feed() -> dict:
    """The Badner Bahn at Eichenstraße as /monitor answered on 2026-11-10:
    live rows coded H on the Oper-bound platform and R on the Baden-bound
    one, and each Oper-bound train once more, timetable-only, coded R."""
    return {
        "data": {
            "monitors": [
                {
                    "locationStop": {"properties": {"attributes": {"rbl": 399}}},
                    "lines": [
                        _wlb_line("H", "Wien Oper", "05:05", live=True),
                        _wlb_line("R", "Wien Oper", "05:05", live=False),
                    ],
                },
                {
                    "locationStop": {"properties": {"attributes": {"rbl": 427}}},
                    "lines": [_wlb_line("R", "Baden Josefspl.", "05:25", live=True)],
                },
            ]
        }
    }


def test_parse_monitor_body_trail_follows_the_platform_over_the_code() -> None:
    """A live row's code says H at the Oper-bound platform: the trail goes to
    the Oper, and travel times are asked for by the route's direction."""
    result = _parse_monitor_body(
        _wlb_feed(),
        None,
        WLB_SERVER_TIME,
        catalogue=_wlb_two_platforms(),
        entry_rbls=[399, 427],
    )

    by_towards = {d.towards: d for d in result.departures}
    oper, baden = by_towards["Wien Oper"], by_towards["Baden Josefspl."]
    assert (oper.direction, oper.route_direction) == ("H", "R")
    assert [s["name"] for s in oper.stops_ahead or []] == [
        "Matzleinsdorfer Platz",
        "Oper, Karlsplatz",
    ]
    assert oper.to_dict()["route_direction"] == "R"
    assert (baden.direction, baden.route_direction) == ("R", "H")
    assert [s["name"] for s in baden.stops_ahead or []] == [
        "Bhf. Meidling",
        "Josefsplatz",
    ]


def test_parse_monitor_body_lists_a_train_listed_twice_once() -> None:
    """The timetable-only copy of a live row at the same platform goes; the
    live one stays, whichever comes first."""
    feed = _wlb_feed()
    lines = feed["data"]["monitors"][0]["lines"]
    lines.reverse()

    result = _parse_monitor_body(
        feed,
        None,
        WLB_SERVER_TIME,
        catalogue=_wlb_two_platforms(),
        entry_rbls=[399, 427],
    )

    oper = [d for d in result.departures if d.towards == "Wien Oper"]
    assert len(oper) == 1
    assert oper[0].time_real is not None


def test_parse_monitor_body_keeps_the_code_where_the_platform_agrees() -> None:
    """No route_direction where the feed and the route data agree."""
    feed = _wlb_feed()
    feed["data"]["monitors"][0]["lines"] = [
        _wlb_line("R", "Wien Oper", "05:05", live=True)
    ]

    result = _parse_monitor_body(
        feed,
        None,
        WLB_SERVER_TIME,
        catalogue=_wlb_two_platforms(),
        entry_rbls=[399, 427],
    )

    (oper,) = [d for d in result.departures if d.towards == "Wien Oper"]
    assert oper.route_direction is None
    assert "route_direction" not in oper.to_dict()


def test_parse_monitor_body_enriches_with_stops_ahead() -> None:
    """When catalogue + entry_rbls are passed, departures get stops_ahead."""
    catalogue = _u1_catalogue_for_coord()
    result = _parse_monitor_body(
        _u1_h_body(),
        None,
        None,
        catalogue=catalogue,
        entry_rbls=[4111, 4118],
    )
    assert len(result.departures) == 1
    sa = result.departures[0].stops_ahead
    assert sa is not None
    assert [s["name"] for s in sa] == ["Praterstern", "Leopoldau"]
    assert sa[-1].get("is_terminus") is True


def test_parse_monitor_body_chooses_a_trail_once_for_like_rows() -> None:
    """Rows of one line, platform and terminus share a route choice: the
    matcher ran once per row before, some forty times a poll at a hub."""
    from custom_components.wiener_linien_austria.static import stops_ahead_for_match

    body = _u1_h_body()
    rows = body["data"]["monitors"][0]["lines"][0]["departures"]["departure"]
    rows.extend({"departureTime": {"countdown": minutes}} for minutes in (6, 10))

    with patch(
        "custom_components.wiener_linien_austria.coordinator.stops_ahead_for_match",
        wraps=stops_ahead_for_match,
    ) as matcher:
        result = _parse_monitor_body(
            body,
            None,
            None,
            catalogue=_u1_catalogue_for_coord(),
            entry_rbls=[4111, 4118],
        )

    assert len(result.departures) == 3
    assert matcher.call_count == 1
    trails = [d.stops_ahead for d in result.departures]
    assert trails[0] is not None
    assert trails[0] == trails[1] == trails[2]


def test_parse_monitor_body_omits_stops_ahead_for_unknown_line() -> None:
    """Unknown line label → stops_ahead absent on the dict, None on the dataclass."""
    catalogue = _u1_catalogue_for_coord()
    body = _u1_h_body()
    body["data"]["monitors"][0]["lines"][0]["name"] = "U99"
    result = _parse_monitor_body(
        body, None, None, catalogue=catalogue, entry_rbls=[4111]
    )
    assert result.departures[0].stops_ahead is None
    assert "stops_ahead" not in result.departures[0].to_dict()


def test_parse_monitor_body_skips_enrichment_when_no_catalogue() -> None:
    """Without catalogue/entry_rbls, the parser leaves stops_ahead None."""
    result = _parse_monitor_body(_u1_h_body(), None, None)
    assert result.departures[0].stops_ahead is None


def test_parse_monitor_body_failsoft_on_match_exception() -> None:
    """A throwing matcher must not poison the rest of the parse."""
    catalogue = _u1_catalogue_for_coord()
    body = _u1_h_body()

    def _boom(*_args, **_kwargs):
        raise RuntimeError("synthetic matcher failure")

    # Patch the symbol bound in coordinator (where it's actually called):
    # the module-level import means patching `static.stops_ahead_for_match`
    # would not intercept.
    with patch(
        "custom_components.wiener_linien_austria.coordinator.stops_ahead_for_match",
        side_effect=_boom,
    ):
        result = _parse_monitor_body(
            body, None, None, catalogue=catalogue, entry_rbls=[4111]
        )
    # Departure parsed; stops_ahead silently None.
    assert len(result.departures) == 1
    assert result.departures[0].stops_ahead is None


# ---------------------------------------------------------------------------
# Parser edge cases + first-refresh / setup behaviour
# ---------------------------------------------------------------------------


async def test_parser_skips_departures_without_countdown() -> None:
    """Departures with no countdown are silently dropped, not crashed on."""
    body = {
        "data": {
            "monitors": [
                {
                    "locationStop": {"properties": {"name": "x", "title": "x"}},
                    "lines": [
                        {
                            "name": "U1",
                            "towards": "Leopoldau",
                            "direction": "H",
                            "type": "ptMetro",
                            "departures": {
                                "departure": [
                                    # Missing countdown — should be skipped
                                    {
                                        "departureTime": {
                                            "timePlanned": "2026-01-01T00:00:00+0000"
                                        }
                                    },
                                    # Well-formed — should survive
                                    {"departureTime": {"countdown": 3}},
                                ]
                            },
                        }
                    ],
                }
            ]
        },
        "message": {"messageCode": 1},
    }
    result = _parse_monitor_body(body, None, None)
    assert len(result.departures) == 1
    assert result.departures[0].countdown == 3


async def test_config_entry_not_ready_on_first_refresh_failure(
    hass: HomeAssistant,
) -> None:
    """If the first fetch fails, the config entry ends up in SETUP_RETRY state.

    This is the `test-before-setup` Platinum rule. Uses the real UpdateFailed
    type that production code raises, so the test exercises the actual path
    HA takes — not just "any exception becomes SETUP_RETRY".
    """
    entry = _make_entry()
    entry.add_to_hass(hass)

    with patch(
        "custom_components.wiener_linien_austria.coordinator.WienerLinienAustriaCoordinator._async_update_data",
        side_effect=UpdateFailed(
            translation_domain=DOMAIN,
            translation_key="api_timeout",
            translation_placeholders={"seconds": "30"},
        ),
    ):
        await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()

    assert entry.state is ConfigEntryState.SETUP_RETRY


# ---------------------------------------------------------------------------
# async_setup: lat/lon population from the static catalogue
# ---------------------------------------------------------------------------


async def test_async_setup_populates_coordinates(hass: HomeAssistant) -> None:
    """Coordinator pulls the station's lat/lon from the cached catalogue."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    await coordinator._async_setup()
    # Sample catalogue in conftest carries Stephansplatz @ 48.2085, 16.3726.
    assert coordinator.latitude == 48.2085
    assert coordinator.longitude == 16.3726


async def test_async_setup_no_coords_when_catalogue_load_fails(
    hass: HomeAssistant,
) -> None:
    """Failure loading the catalogue leaves lat/lon as None, not fatal."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)

    # Patch the binding `coordinator` resolves at runtime, not the source
    # in `static`: `coordinator.async_get_catalogue` is bound at import
    # time, so patching the source module wouldn't affect it.
    with patch(
        "custom_components.wiener_linien_austria.coordinator.async_get_catalogue",
        new_callable=AsyncMock,
        side_effect=RuntimeError("upstream unreachable"),
    ):
        await coordinator._async_setup()

    assert coordinator.latitude is None
    assert coordinator.longitude is None


async def test_async_setup_no_coords_when_diva_not_in_catalogue(
    hass: HomeAssistant,
) -> None:
    """Catalogue load succeeds but the DIVA is absent → coords stay None."""
    entry = _make_entry({CONF_DIVA: 99999999})
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    await coordinator._async_setup()
    assert coordinator.latitude is None
    assert coordinator.longitude is None


# ---------------------------------------------------------------------------
# Parser against the bus/tram fixture — guards ptBusCity + platform handling
# ---------------------------------------------------------------------------


def test_parse_monitor_body_handles_bus_fixture(tram_fixture) -> None:
    """Line 4A (ptBusCity) round-trips type + platform + barrier_free."""
    result = _parse_monitor_body(
        tram_fixture, None, tram_fixture["message"]["serverTime"]
    )
    assert result.departures, "tram fixture should yield at least one departure"
    first = result.departures[0]
    assert first.line == "4A"
    assert first.type == "ptBusCity"
    assert first.platform == "1"
    assert first.barrier_free is True
    # All parsed departures are the same line/direction in this fixture.
    assert all(d.line == "4A" and d.direction == "H" for d in result.departures)


# ---------------------------------------------------------------------------
# Batch delegation — the coordinator doesn't fetch; it parses its slice
# out of a shared batch result. The HTTP / backoff / rate-limit / domain
# cooldown behaviour lives in test_batch.py against MonitorBatchGroup.
# ---------------------------------------------------------------------------


class _FakeBatch:
    """Minimal stand-in for a MonitorBatchGroup with a scripted async_fetch."""

    def __init__(self, result: BatchResult | Exception) -> None:
        self._result = result

    async def async_fetch(self) -> BatchResult:
        if isinstance(self._result, Exception):
            raise self._result
        return self._result


def _batch_result(body: dict, server_time: str | None = None) -> BatchResult:
    return BatchResult(body=body, server_time=server_time)


async def test_async_update_data_parses_slice_from_batch(
    hass: HomeAssistant, monitor_fixture
) -> None:
    """_async_update_data returns this entry's parsed slice of the batch body."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    server_time = monitor_fixture["message"]["serverTime"]
    coordinator.attach_batch(
        _FakeBatch(_batch_result(monitor_fixture, server_time))  # type: ignore[arg-type]
    )

    data = await coordinator._async_update_data()

    assert isinstance(data, MonitorData)
    assert len(data.departures) > 0
    assert data.departures == sorted(
        data.departures, key=lambda d: (d.countdown, d.line, d.towards)
    )
    assert data.server_time == server_time


async def test_async_update_data_raises_without_batch(hass: HomeAssistant) -> None:
    """Reaching _async_update_data before a batch is attached fails cleanly."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)

    with pytest.raises(UpdateFailed) as exc:
        await coordinator._async_update_data()
    assert exc.value.translation_key == "api_invalid_response"


async def test_async_update_data_propagates_batch_failure(
    hass: HomeAssistant,
) -> None:
    """An UpdateFailed from the batch fetch surfaces unchanged."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    coordinator.attach_batch(
        _FakeBatch(
            UpdateFailed(
                translation_domain=DOMAIN,
                translation_key="api_timeout",
                translation_placeholders={"seconds": "30"},
            )
        )  # type: ignore[arg-type]
    )

    with pytest.raises(UpdateFailed) as exc:
        await coordinator._async_update_data()
    assert exc.value.translation_key == "api_timeout"


async def test_batch_apply_pushes_parsed_data(
    hass: HomeAssistant, monitor_fixture
) -> None:
    """batch_apply parses the slice and pushes it as a successful update."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)

    coordinator.batch_apply(_batch_result(monitor_fixture, "2026-04-20T14:00:00+0200"))

    assert coordinator.last_update_success is True
    assert coordinator.data is not None
    assert len(coordinator.data.departures) > 0


async def test_batch_apply_only_includes_own_lines(hass: HomeAssistant) -> None:
    """Two entries sharing a body each keep only their own selected lines."""
    body = {
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "towards": "Leopoldau",
                            "direction": "H",
                            "type": "ptMetro",
                            "barrierFree": True,
                            "realtimeSupported": True,
                            "trafficjam": False,
                            "departures": {
                                "departure": [
                                    {"departureTime": {"countdown": 2}},
                                ]
                            },
                        },
                        {
                            "name": "U3",
                            "towards": "Simmering",
                            "direction": "H",
                            "type": "ptMetro",
                            "barrierFree": True,
                            "realtimeSupported": True,
                            "trafficjam": False,
                            "departures": {
                                "departure": [
                                    {"departureTime": {"countdown": 5}},
                                ]
                            },
                        },
                    ]
                }
            ]
        },
        "message": {"messageCode": 1},
    }
    entry_u1 = _make_entry({CONF_LINES: ["U1|H"]}, unique_id="diva_u1")
    entry_u3 = _make_entry({CONF_LINES: ["U3|H"]}, unique_id="diva_u3")
    entry_u1.add_to_hass(hass)
    entry_u3.add_to_hass(hass)
    coord_u1 = WienerLinienAustriaCoordinator(hass, entry_u1)
    coord_u3 = WienerLinienAustriaCoordinator(hass, entry_u3)

    coord_u1.batch_apply(_batch_result(body))
    coord_u3.batch_apply(_batch_result(body))

    assert coord_u1.data is not None and coord_u3.data is not None
    assert {d.line for d in coord_u1.data.departures} == {"U1"}
    assert {d.line for d in coord_u3.data.departures} == {"U3"}


async def test_batch_set_error_marks_unsuccessful(hass: HomeAssistant) -> None:
    """batch_set_error flips the coordinator to an unsuccessful update."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    coordinator.batch_apply(_batch_result({"message": {"messageCode": 1}}))
    assert coordinator.last_update_success is True

    coordinator.batch_set_error(
        UpdateFailed(
            translation_domain=DOMAIN,
            translation_key="api_timeout",
            translation_placeholders={"seconds": "30"},
        )
    )
    assert coordinator.last_update_success is False


async def test_apply_upstream_meta_records_server_time_and_code(
    hass: HomeAssistant,
) -> None:
    """apply_upstream_meta records the last server time and message code."""
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)

    coordinator.apply_upstream_meta("2026-04-20T14:00:00+0200", 1)
    assert coordinator.server_time == "2026-04-20T14:00:00+0200"
    assert coordinator.last_error_code == 1


async def test_scan_interval_reflects_config(hass: HomeAssistant) -> None:
    """The configured scan interval is exposed and drives batch grouping.

    The coordinator doesn't self-poll (update_interval is None); the shared
    batch group is keyed on this value instead.
    """
    entry = _make_entry({CONF_SCAN_INTERVAL: 120})
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    assert coordinator.scan_interval == timedelta(seconds=120)
    assert coordinator.update_interval is None


@pytest.mark.parametrize(("stored", "effective"), [(5, 30), (99999, 600)])
async def test_scan_interval_is_clamped_to_its_range(
    hass: HomeAssistant, stored: int, effective: int
) -> None:
    """A hand-edited entry can't put its batch group below the 30 s floor."""
    entry = _make_entry({CONF_SCAN_INTERVAL: stored})
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    assert coordinator.scan_interval == timedelta(seconds=effective)


# ---------------------------------------------------------------------------
# Upstream staleness (issue #103)
# ---------------------------------------------------------------------------

# `serverTime` from the captured fixture. Every staleness assertion is
# anchored on it rather than on wall-clock now, so these tests keep meaning
# the same thing in 2027 as they did the evening the outage was captured.
# The one test that exercises the `dt_util.utcnow()` fallback can't take the
# anchor as an argument, so it pins the clock here instead — same invariant,
# applied through `freezer` rather than through the parameter.
STALE_FIXTURE_SERVER_TIME = "2026-08-29T19:11:47.000+0200"


def test_stale_records_dropped_healthy_kept(stale_metro_fixture) -> None:
    """The frozen U1 ghosts go; the 48A bus from the same response stays.

    This is the whole bug in one payload: without the filter the two U1
    records render as a ~3600-minute delay beside a permanent "Jetzt".
    """
    result = _parse_monitor_body(stale_metro_fixture, None, STALE_FIXTURE_SERVER_TIME)

    assert result.stale_dropped == 2
    assert {d.line for d in result.departures} == {"48A"}
    assert all(d.type == "ptBusCity" for d in result.departures)
    # Newest planned time among the dropped records — when the feed froze.
    assert result.stale_since == "2026-08-27T06:42:00+02:00"


def test_stale_filter_leaves_healthy_response_untouched(monitor_fixture) -> None:
    """A normal response loses nothing and reports no staleness."""
    server_time = monitor_fixture["message"]["serverTime"]
    result = _parse_monitor_body(monitor_fixture, None, server_time)

    assert result.stale_dropped == 0
    assert result.stale_since is None
    assert len(result.departures) > 0


def test_late_departure_survives_the_filter() -> None:
    """A vehicle running badly late is a real departure, not a ghost.

    The single most important negative case: `timePlanned` sitting in the
    past is normal for any delayed vehicle. Only hours-deep records are
    ghosts, so a 45-minute delay must pass straight through.
    """
    body = {
        "data": {
            "monitors": [
                {
                    "locationStop": {"properties": {"attributes": {"rbl": 1401}}},
                    "lines": [
                        {
                            "name": "48A",
                            "towards": "Klinik Penzing",
                            "direction": "H",
                            "type": "ptBusCity",
                            "departures": {
                                "departure": [
                                    {
                                        "departureTime": {
                                            "timePlanned": "2026-08-29T18:26:00.000+0200",
                                            "timeReal": "2026-08-29T19:12:00.000+0200",
                                            "countdown": 0,
                                        }
                                    }
                                ]
                            },
                        }
                    ],
                }
            ]
        }
    }
    result = _parse_monitor_body(body, None, STALE_FIXTURE_SERVER_TIME)

    assert result.stale_dropped == 0
    assert len(result.departures) == 1


@pytest.mark.parametrize(
    "planned",
    [None, "", "not-a-timestamp", 1756486320],
    ids=["missing", "empty", "unparseable", "epoch-int"],
)
def test_unjudgeable_timestamp_keeps_the_departure(planned) -> None:
    """Fail open: a record we can't date is never dropped on a guess."""
    body = {
        "data": {
            "monitors": [
                {
                    "locationStop": {"properties": {"attributes": {"rbl": 1401}}},
                    "lines": [
                        {
                            "name": "48A",
                            "towards": "Klinik Penzing",
                            "direction": "H",
                            "type": "ptBusCity",
                            "departures": {
                                "departure": [
                                    {
                                        "departureTime": {
                                            "timePlanned": planned,
                                            "countdown": 5,
                                        }
                                    }
                                ]
                            },
                        }
                    ],
                }
            ]
        }
    }
    result = _parse_monitor_body(body, None, STALE_FIXTURE_SERVER_TIME)

    assert result.stale_dropped == 0
    assert len(result.departures) == 1


def test_missing_server_time_falls_back_to_local_clock(
    stale_metro_fixture, freezer: FrozenDateTimeFactory
) -> None:
    """No serverTime in the payload still catches a 60-hour-old record.

    The fallback matters because `serverTime` lives in the envelope, not the
    monitor block — a batch slice or a truncated response can arrive without
    it, and that must not disable the plausibility check entirely.

    Pinning the clock to the capture instant is what the assertion means:
    in production the response was just fetched, so our clock stands in for
    the `serverTime` the envelope didn't carry. On the real clock the test
    quietly changes subject as the fixture ages — once every row is past the
    three-hour floor it stops distinguishing the frozen U1 rows from the
    healthy 48A ones and starts asserting that everything is dropped.
    """
    freezer.move_to(STALE_FIXTURE_SERVER_TIME)

    result = _parse_monitor_body(stale_metro_fixture, None, None)

    assert result.stale_dropped == 2
    assert {d.line for d in result.departures} == {"48A"}


def test_stale_warning_latches_until_recovery(
    hass: HomeAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    """Warn once per freeze episode, not once per poll.

    A frozen feed persists for days; at a 60-second cadence an unlatched
    warning would emit thousands of identical lines.
    """
    entry = _make_entry()
    entry.add_to_hass(hass)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    stale = MonitorData(
        departures=[],
        server_time=STALE_FIXTURE_SERVER_TIME,
        stale_dropped=2,
        stale_since="2026-08-27T06:42:00+02:00",
    )

    with caplog.at_level("WARNING"):
        coordinator._note_stale_departures(stale)
        coordinator._note_stale_departures(stale)
    assert sum("Dropped 2 stale" in r.message for r in caplog.records) == 1

    # Feed recovers, then freezes again — the second episode warns afresh.
    caplog.clear()
    coordinator._note_stale_departures(
        MonitorData(departures=[], server_time=STALE_FIXTURE_SERVER_TIME)
    )
    with caplog.at_level("WARNING"):
        coordinator._note_stale_departures(stale)
    assert sum("Dropped 2 stale" in r.message for r in caplog.records) == 1


# ---------------------------------------------------------------------------
# Naive/aware timestamp handling (`_parse_iso`)
# ---------------------------------------------------------------------------


def _naive_body(planned: str, countdown: int = 5) -> dict:
    """One departure whose `timePlanned` is whatever the caller passes."""
    return {
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "towards": "Leopoldau",
                            "direction": "H",
                            "type": "ptMetro",
                            "departures": {
                                "departure": [
                                    {
                                        "departureTime": {
                                            "timePlanned": planned,
                                            "countdown": countdown,
                                        },
                                        "vehicle": {"towards": "Leopoldau"},
                                    }
                                ]
                            },
                        }
                    ]
                }
            ]
        }
    }


def test_parse_iso_stamps_the_default_zone_on_a_naive_timestamp() -> None:
    """A `timePlanned` with no offset is read as HA-local, not as UTC.

    Forcing UTC would shift a Vienna timestamp by one or two hours, which
    against `STALE_DEPARTURE_MAX_AGE` starts dropping real departures —
    a worse failure than the `TypeError` it would be fixing.
    """
    parsed = _parse_iso("2026-08-29T19:11:47.000")

    assert parsed is not None
    assert parsed.tzinfo is not None
    assert parsed.utcoffset() == dt_util.get_default_time_zone().utcoffset(
        parsed.replace(tzinfo=None)
    )


def test_parse_iso_leaves_an_offset_aware_timestamp_alone() -> None:
    """The shape the feed actually sends is passed through untouched."""
    parsed = _parse_iso("2026-08-29T19:11:47.000+0200")

    assert parsed is not None
    assert parsed.utcoffset() == timedelta(hours=2)


def test_naive_planned_time_with_aware_server_time_does_not_raise() -> None:
    """One naive field is enough to reach the comparison — it must not raise.

    Mixed naive/aware is the crash the zone stamp exists to prevent: the
    record here is fresh, so it has to survive the stale filter rather
    than take the whole parse down with a `TypeError`.
    """
    body = _naive_body(dt_util.now().replace(tzinfo=None).isoformat())

    result = _parse_monitor_body(body, None, STALE_FIXTURE_SERVER_TIME)

    assert result.stale_dropped == 0
    assert len(result.departures) == 1


def test_naive_planned_time_with_no_server_time_does_not_raise() -> None:
    """The likelier trigger: `serverTime` absent, so the cutoff is UTC-aware.

    `_parse_monitor_body` falls back to `dt_util.utcnow()` whenever
    `serverTime` is missing or unparseable, so a single naive
    `timePlanned` reaches an aware cutoff with nothing else needed.
    """
    body = _naive_body(dt_util.now().replace(tzinfo=None).isoformat())

    result = _parse_monitor_body(body, None, None)

    assert result.stale_dropped == 0
    assert len(result.departures) == 1


def test_naive_planned_time_is_still_dropped_when_genuinely_stale() -> None:
    """Stamping a zone must not smuggle ghost records past the filter."""
    frozen = (dt_util.now() - timedelta(days=2)).replace(tzinfo=None)
    body = _naive_body(frozen.isoformat())

    result = _parse_monitor_body(body, None, None)

    assert result.stale_dropped == 1
    assert result.departures == []
