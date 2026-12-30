"""Tests for the Wiener Linien Austria config flow."""

from __future__ import annotations

from datetime import timedelta
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import aiohttp
import pytest
from homeassistant import config_entries
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_SCAN_INTERVAL
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import ConfigEntryNotReady
from pytest_homeassistant.common import MockConfigEntry

from custom_components.wiener_linien_austria.api import WienerLinienApiError
from custom_components.wiener_linien_austria.config_flow import (
    _probe_monitor_lines,
    _resolve_lines_for_picker,
    _static_lines_for_station,
)
from custom_components.wiener_linien_austria.const import (
    CONF_DIVA,
    CONF_LINES,
    CONF_RBLS,
    CONF_STOP_NAME,
    DOMAIN,
)
from custom_components.wiener_linien_austria.static import (
    StaticCatalogue,
    Station,
    TripPattern,
    TripPatternIndex,
)
from custom_components.wiener_linien_austria.stops import (
    format_distance,
    nearest_stations,
    stop_options,
)
from tests.conftest import async_setup_entry_and_wait, make_entry, make_response_cm

DEFAULT_LINES = ["U1|H", "U1|R"]


async def _start_stop_flow(hass: HomeAssistant) -> Any:
    """Open the user flow and pick the departure-board branch of the menu."""
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": config_entries.SOURCE_USER}
    )
    assert result["type"] == FlowResultType.MENU
    return await hass.config_entries.flow.async_configure(
        result["flow_id"], {"next_step_id": "stop"}
    )


async def _complete_flow(
    hass: HomeAssistant,
    *,
    diva: str = "60201012",
    lines: list[str] | None = None,
    scan_interval: int = 60,
) -> dict:
    """Walk the 2-step flow end-to-end and return the final result.

    Used by tests that only care about the *outcome* of a successful flow;
    tests that assert intermediate step transitions (step_id/type checks)
    stay in-line so those assertions remain readable.
    """
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: diva}
    )
    return await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {
            CONF_LINES: lines if lines is not None else list(DEFAULT_LINES),
            CONF_SCAN_INTERVAL: scan_interval,
        },
    )


async def test_full_flow_creates_entry(hass: HomeAssistant, mock_fetch) -> None:
    """Pick stop → pick lines → entry created with correct data."""
    # Step 1: pick Stephansplatz straight out of the catalogue dropdown
    result = await _start_stop_flow(hass)
    assert result["step_id"] == "stop"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "60201012"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["step_id"] == "select_lines"

    # Step 2: accept defaults — the config flow writes (line, direction)
    # pair keys, not (line, direction, towards) triples.
    lines_default = ["U1|H", "U1|R"]
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {CONF_LINES: lines_default, CONF_SCAN_INTERVAL: 60},
    )
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert result["title"] == "Stephansplatz"
    assert result["data"][CONF_DIVA] == 60201012
    assert result["data"][CONF_STOP_NAME] == "Stephansplatz"
    assert result["data"][CONF_RBLS] == [4111, 4118]
    assert set(result["data"][CONF_LINES]) == set(lines_default)


async def test_duplicate_entry_aborted(hass: HomeAssistant, mock_fetch) -> None:
    """A second entry for the same DIVA is aborted on unique_id."""
    result = await _complete_flow(hass)
    assert result["type"] == FlowResultType.CREATE_ENTRY
    result = await _complete_flow(hass)
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_empty_line_selection_rejected(hass: HomeAssistant, mock_fetch) -> None:
    """Submitting the lines step with no lines selected shows `no_lines`."""
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "60201012"}
    )
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_LINES: [], CONF_SCAN_INTERVAL: 60}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["errors"][CONF_LINES] == "no_lines"


async def test_cannot_connect_during_probe(hass: HomeAssistant) -> None:
    """Live /monitor probe failure surfaces cannot_connect."""
    result = await _start_stop_flow(hass)
    with patch(
        "custom_components.wiener_linien_austria.config_flow._probe_monitor_lines",
        new_callable=AsyncMock,
        return_value=[],
    ):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_DIVA: "60201012"}
        )
    assert result["type"] == FlowResultType.FORM
    assert result["errors"]["base"] == "cannot_connect"


async def test_reconfigure_preserves_unique_id(hass: HomeAssistant, mock_fetch) -> None:
    """Reconfigure updates data, keeps unique_id + entity identity stable."""
    await _complete_flow(hass)
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    original_unique_id = entry.unique_id

    flow = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={
            "source": config_entries.SOURCE_RECONFIGURE,
            "entry_id": entry.entry_id,
        },
    )
    # reconfigure jumps straight to select_lines
    assert flow["step_id"] == "select_lines"
    result = await hass.config_entries.flow.async_configure(
        flow["flow_id"],
        {CONF_LINES: ["U1|H"], CONF_SCAN_INTERVAL: 120},
    )
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"

    refreshed = hass.config_entries.async_get_entry(entry.entry_id)
    assert refreshed is not None
    assert refreshed.unique_id == original_unique_id
    assert refreshed.data[CONF_LINES] == ["U1|H"]
    assert refreshed.data[CONF_SCAN_INTERVAL] == 120


async def test_reconfigure_after_options_save_wins(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Configure saves 180 s, Reconfigure saves 30 s: the stop polls every 30 s.

    Both forms show the interval and every reader merges data and options,
    so an interval left in the options would shadow each later reconfigure.
    Read from the running coordinator, with one reload per save.
    """
    await _complete_flow(hass)
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    result = await hass.config_entries.options.async_init(entry.entry_id)
    await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SCAN_INTERVAL: 180}
    )
    await hass.async_block_till_done()
    assert entry.runtime_data.scan_interval == timedelta(seconds=180)

    flow = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={
            "source": config_entries.SOURCE_RECONFIGURE,
            "entry_id": entry.entry_id,
        },
    )
    offered = next(
        key.default()
        for key in flow["data_schema"].schema
        if str(key) == CONF_SCAN_INTERVAL
    )
    assert offered == 180
    with patch.object(
        hass.config_entries, "async_reload", wraps=hass.config_entries.async_reload
    ) as reload:
        result = await hass.config_entries.flow.async_configure(
            flow["flow_id"], {CONF_LINES: ["U1|H"], CONF_SCAN_INTERVAL: 30}
        )
        await hass.async_block_till_done()
    assert result["reason"] == "reconfigure_successful"
    assert reload.call_count == 1
    assert CONF_SCAN_INTERVAL not in entry.options
    assert entry.runtime_data.scan_interval == timedelta(seconds=30)


async def _entry_in_state(
    hass: HomeAssistant, setup: dict[str, Any] | None
) -> MockConfigEntry:
    """A stop entry, loaded or with a setup that then failed."""
    entry = make_entry()
    await async_setup_entry_and_wait(hass, entry)
    if setup is not None:
        with patch(
            "custom_components.wiener_linien_austria.async_setup_entry", **setup
        ):
            await hass.config_entries.async_reload(entry.entry_id)
    return entry


SETUPS = pytest.mark.parametrize(
    ("setup", "state"),
    [
        (None, ConfigEntryState.LOADED),
        ({"return_value": False}, ConfigEntryState.SETUP_ERROR),
        ({"side_effect": ConfigEntryNotReady}, ConfigEntryState.SETUP_RETRY),
    ],
)


@SETUPS
@pytest.mark.parametrize("lines", [["U1|R"], None])
async def test_reconfigure_reloads_once(
    hass: HomeAssistant,
    mock_fetch,
    setup: dict[str, Any] | None,
    state: ConfigEntryState,
    lines: list[str] | None,
) -> None:
    """Saving takes effect at once: new lines, or the ones the entry has.

    The update listener exists only after a successful setup and stays quiet
    when nothing changed. A flow that relies on it alone says "successful"
    while the entry stays dead.
    """
    entry = await _entry_in_state(hass, setup)
    assert entry.state is state
    lines = lines or entry.data[CONF_LINES]

    flow = await entry.start_reconfigure_flow(hass)
    with patch.object(
        hass.config_entries, "async_reload", wraps=hass.config_entries.async_reload
    ) as reload:
        result = await hass.config_entries.flow.async_configure(
            flow["flow_id"],
            {CONF_LINES: lines, CONF_SCAN_INTERVAL: entry.data[CONF_SCAN_INTERVAL]},
        )
        await hass.async_block_till_done()
    assert result["reason"] == "reconfigure_successful"
    assert reload.call_count == 1
    assert entry.state is ConfigEntryState.LOADED
    assert entry.data[CONF_LINES] == lines


@SETUPS
async def test_options_reload_once(
    hass: HomeAssistant,
    mock_fetch,
    setup: dict[str, Any] | None,
    state: ConfigEntryState,
) -> None:
    """A saved interval takes effect at once, also when the setup had failed."""
    entry = await _entry_in_state(hass, setup)
    assert entry.state is state

    flow = await hass.config_entries.options.async_init(entry.entry_id)
    with patch.object(
        hass.config_entries, "async_reload", wraps=hass.config_entries.async_reload
    ) as reload:
        result = await hass.config_entries.options.async_configure(
            flow["flow_id"], {CONF_SCAN_INTERVAL: 180}
        )
        await hass.async_block_till_done()
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert reload.call_count == 1
    assert entry.state is ConfigEntryState.LOADED
    assert entry.runtime_data.scan_interval == timedelta(seconds=180)


async def test_reconfigure_does_not_depend_on_the_unique_id(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Reconfigure reads the stop from the entry, so its unique_id can't differ.

    The form changes lines and interval only. An entry whose unique_id
    doesn't follow today's formula still reconfigures, and keeps its id.
    """
    entry = make_entry(unique_id="60201012")
    await async_setup_entry_and_wait(hass, entry)

    flow = await entry.start_reconfigure_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        flow["flow_id"], {CONF_LINES: ["U1|R"], CONF_SCAN_INTERVAL: 60}
    )
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "reconfigure_successful"
    assert entry.unique_id == "60201012"
    assert entry.data[CONF_LINES] == ["U1|R"]


async def test_reconfigure_preselects_canonical_line_keys(
    hass: HomeAssistant, mock_fetch
) -> None:
    """A key saved as "LB|H" pre-ticks the picker's "WLB|H" option.

    The picker offers whatever the catalogue now spells the line — the
    realtime label. An unmapped legacy default matches no option, and the
    user opens reconfigure to find their own selection gone (issue #110).
    """
    await _complete_flow(hass)
    entry = hass.config_entries.async_entries(DOMAIN)[0]
    hass.config_entries.async_update_entry(
        entry, data={**entry.data, CONF_LINES: ["LB|H", "U1|H"]}
    )

    flow = await hass.config_entries.flow.async_init(
        DOMAIN,
        context={
            "source": config_entries.SOURCE_RECONFIGURE,
            "entry_id": entry.entry_id,
        },
    )
    assert flow["step_id"] == "select_lines"
    default = next(
        key.default() for key in flow["data_schema"].schema if str(key) == CONF_LINES
    )
    assert default == ["WLB|H", "U1|H"]


async def test_options_flow_updates_interval(hass: HomeAssistant, mock_fetch) -> None:
    """Options flow changes only the scan interval."""
    await _complete_flow(hass)
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SCAN_INTERVAL: 180}
    )
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert entry.options[CONF_SCAN_INTERVAL] == 180


async def test_catalogue_unavailable_aborts_user_step(hass: HomeAssistant) -> None:
    """Without the catalogue there is no picker to render, so the flow aborts.

    There is no free-text fallback left to degrade to — an empty dropdown
    would be a dead end, so ending the flow with a reason the user can act
    on is the honest outcome.
    """
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_catalogue",
        new_callable=AsyncMock,
        side_effect=WienerLinienApiError("upstream down"),
    ):
        result = await _start_stop_flow(hass)
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "catalogue_unavailable"


async def test_reconfigure_aborts_when_catalogue_unavailable(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Reconfigure with a failing catalogue load aborts with a clear reason."""
    await _complete_flow(hass)
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_catalogue",
        new_callable=AsyncMock,
        side_effect=WienerLinienApiError("upstream down"),
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN,
            context={
                "source": config_entries.SOURCE_RECONFIGURE,
                "entry_id": entry.entry_id,
            },
        )
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "catalogue_unavailable"


async def test_probe_monitor_lines_dedupes_and_sorts(hass: HomeAssistant) -> None:
    """Multi-RBL responses with overlapping (line, direction) collapse to one row.

    The probe is the source of truth for the line-selection step. Wiener Linien
    sometimes returns the same line twice across RBLs (e.g. inbound + outbound
    platforms both list the connecting U-Bahn) and may also list the same
    (line, direction) under different `towards` termini on branching lines.
    The probe must dedupe by `(line, direction)` — the towards segment is
    label-only, not part of the saved key.
    """
    body = {
        "message": {"messageCode": 1},
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "direction": "H",
                            "towards": "Leopoldau",
                            "type": "ptMetro",
                        },
                        {
                            "name": "U1",
                            "direction": "H",
                            "towards": "Leopoldau",
                            "type": "ptMetro",
                        },  # dup
                    ]
                },
                {
                    "lines": [
                        {
                            "name": "U1",
                            "direction": "R",
                            "towards": "Alaudagasse",
                            "type": "ptMetro",
                        },
                        # Empty towards must be dropped, not crash.
                        {
                            "name": "U1",
                            "direction": "H",
                            "towards": "",
                            "type": "ptMetro",
                        },
                        # Empty name must be dropped.
                        {
                            "name": "",
                            "direction": "H",
                            "towards": "X",
                            "type": "ptMetro",
                        },
                    ]
                },
            ]
        },
    }
    resp = MagicMock()
    resp.status = 200
    resp.raise_for_status = MagicMock()
    resp.json = AsyncMock(return_value=body)
    session = MagicMock()
    session.get = MagicMock(return_value=make_response_cm(resp))

    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_clientsession",
        return_value=session,
    ):
        rows = await _probe_monitor_lines(hass, [4111, 4118])

    # Two unique (line, direction) pairs, sorted by (line, towards label).
    # "Alaudagasse" sorts before "Leopoldau" so U1|R comes first.
    assert [r["key"] for r in rows] == ["U1|R", "U1|H"]


async def test_reconfigure_aborts_when_stop_removed_from_catalogue(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Reconfigure aborts with `stop_gone` if the DIVA vanished upstream."""
    from custom_components.wiener_linien_austria.static import StaticCatalogue

    await _complete_flow(hass)
    entry = hass.config_entries.async_entries(DOMAIN)[0]

    empty = StaticCatalogue(stations_by_diva={}, last_fetched="t")
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_catalogue",
        new_callable=AsyncMock,
        return_value=empty,
    ):
        result = await hass.config_entries.flow.async_init(
            DOMAIN,
            context={
                "source": config_entries.SOURCE_RECONFIGURE,
                "entry_id": entry.entry_id,
            },
        )
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "stop_gone"


async def test_reconfigure_aborts_on_a_stop_entry_without_its_diva(
    hass: HomeAssistant,
) -> None:
    """A hand-edited stop entry ends in `stop_gone`, not an unknown error."""
    entry = make_entry({CONF_DIVA: "not-a-number"})
    entry.add_to_hass(hass)
    result = await entry.start_reconfigure_flow(hass)
    assert result["type"] == FlowResultType.ABORT
    assert result["reason"] == "stop_gone"


# ---------------------------------------------------------------------------
# Static-catalogue / merged line picker (off-service line visibility)
# ---------------------------------------------------------------------------


def _u1_catalogue() -> tuple[StaticCatalogue, Station]:
    """Tiny catalogue with U1 in both directions for static-line tests.

    Mirrors the conftest fixture's branching-terminus shape but local
    so this test file doesn't depend on the autouse mock_static_catalogue
    swap-in path.
    """
    taubstummengasse = Station(
        diva=60201468,
        name="Taubstummengasse",
        municipality="Wien",
        longitude=16.3711,
        latitude=48.1953,
        rbls=[90011, 90012],
    )
    leopoldau = Station(
        diva=60201470,
        name="Leopoldau",
        municipality="Wien",
        longitude=16.4660,
        latitude=48.2613,
        rbls=[90015],
    )
    oberlaa = Station(
        diva=60201471,
        name="Oberlaa",
        municipality="Wien",
        longitude=16.4019,
        latitude=48.1646,
        rbls=[90016],
    )
    trip_patterns = TripPatternIndex(
        patterns_by_line={
            1: [
                TripPattern(
                    line_id=1, pattern_id=101, direction=1, stops=(90011, 90015)
                ),
                TripPattern(
                    line_id=1, pattern_id=102, direction=2, stops=(90012, 90016)
                ),
            ],
        },
        lines_by_label={"U1": 1},
        means_by_line={1: "ptMetro"},
        lines_at_diva={60201468: ("U1",), 60201470: ("U1",), 60201471: ("U1",)},
    )
    catalogue = StaticCatalogue(
        stations_by_diva={
            60201468: taubstummengasse,
            60201470: leopoldau,
            60201471: oberlaa,
        },
        last_fetched="t",
        trip_patterns=trip_patterns,
    )
    return catalogue, taubstummengasse


def test_static_lines_for_station_returns_both_directions() -> None:
    """Off-service U1 visible from the static catalogue alone."""
    catalogue, station = _u1_catalogue()
    rows = _static_lines_for_station(catalogue, station)
    assert {r["key"] for r in rows} == {"U1|H", "U1|R"}
    h = next(r for r in rows if r["key"] == "U1|H")
    r = next(r for r in rows if r["key"] == "U1|R")
    assert h["towards"] == "Leopoldau"
    assert r["towards"] == "Oberlaa"
    assert h["type"] == "ptMetro"


def test_static_lines_for_station_empty_when_no_trip_patterns() -> None:
    """Catalogue without a trip-pattern index yields an empty list."""
    catalogue, station = _u1_catalogue()
    catalogue_no_idx = StaticCatalogue(
        stations_by_diva=catalogue.stations_by_diva,
        last_fetched="t",
        trip_patterns=None,
    )
    assert _static_lines_for_station(catalogue_no_idx, station) == []


def test_static_lines_for_station_empty_when_diva_not_in_index() -> None:
    """Stations missing from `lines_at_diva` produce no rows."""
    catalogue, _ = _u1_catalogue()
    orphan = Station(
        diva=99999,
        name="Nowhere",
        municipality="Wien",
        longitude=0.0,
        latitude=0.0,
        rbls=[],
    )
    assert _static_lines_for_station(catalogue, orphan) == []


async def test_resolve_lines_for_picker_merges_live_and_static(
    hass: HomeAssistant,
) -> None:
    """Merge keeps live entries (accurate towards) and adds static-only ones."""
    catalogue, station = _u1_catalogue()

    # Live response covers only U1|H — U1|R is "off service" right now.
    body = {
        "message": {"messageCode": 1},
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "direction": "H",
                            "towards": "Leopoldau",
                            "type": "ptMetro",
                        },
                    ]
                },
            ]
        },
    }
    resp = MagicMock()
    resp.status = 200
    resp.raise_for_status = MagicMock()
    resp.json = AsyncMock(return_value=body)
    session = MagicMock()
    session.get = MagicMock(return_value=make_response_cm(resp))
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_clientsession",
        return_value=session,
    ):
        rows = await _resolve_lines_for_picker(hass, catalogue, station)

    keys = {r["key"] for r in rows}
    assert keys == {"U1|H", "U1|R"}
    # U1|H came from the live row, U1|R from static — both present.


async def test_resolve_lines_for_picker_falls_back_to_live_only(
    hass: HomeAssistant,
) -> None:
    """When the catalogue has no trip-pattern index, return the live list verbatim."""
    catalogue, station = _u1_catalogue()
    catalogue_no_idx = StaticCatalogue(
        stations_by_diva=catalogue.stations_by_diva,
        last_fetched="t",
        trip_patterns=None,
    )
    body = {
        "message": {"messageCode": 1},
        "data": {
            "monitors": [
                {
                    "lines": [
                        {
                            "name": "U1",
                            "direction": "H",
                            "towards": "Leopoldau",
                            "type": "ptMetro",
                        },
                    ]
                },
            ]
        },
    }
    resp = MagicMock()
    resp.status = 200
    resp.raise_for_status = MagicMock()
    resp.json = AsyncMock(return_value=body)
    session = MagicMock()
    session.get = MagicMock(return_value=make_response_cm(resp))
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_clientsession",
        return_value=session,
    ):
        rows = await _resolve_lines_for_picker(hass, catalogue_no_idx, station)

    assert {r["key"] for r in rows} == {"U1|H"}


def test_static_catalogue_index_by_rbl_caches() -> None:
    """index_by_rbl builds once and re-uses the cached dict."""
    catalogue, station = _u1_catalogue()
    first = catalogue.index_by_rbl()
    second = catalogue.index_by_rbl()
    assert first is second
    # 90011 belongs to Taubstummengasse, 90015 to Leopoldau.
    assert first[90011] == (station.diva, "Taubstummengasse")
    assert first[90015] == (60201470, "Leopoldau")
    assert 99999 not in first


# ---------------------------------------------------------------------------
# Repairs issue surfacing when the catalogue load fails inside select_lines.
# Without it the picker just loses any off-service lines (nightlines during
# the day) with no user-visible signal.
# ---------------------------------------------------------------------------


async def test_select_lines_raises_repairs_issue_when_catalogue_fails(
    hass: HomeAssistant, mock_fetch, mock_static_catalogue
) -> None:
    """Catalogue failure during select_lines must create a Repairs issue."""
    from homeassistant.helpers import issue_registry as ir

    result = await _start_stop_flow(hass)

    # The step-1 picker needs the catalogue to render at all, so let the
    # first load succeed and fail only the second — the one select_lines
    # makes when it merges the static line list into the live probe.
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_catalogue",
        new_callable=AsyncMock,
        side_effect=[
            mock_static_catalogue,
            WienerLinienApiError("OGD endpoint down"),
        ],
    ):
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_DIVA: "60201012"}
        )

    # Flow still progresses to select_lines — the degraded picker is
    # better than blocking entirely on a transient OGD outage.
    assert result["step_id"] == "select_lines"

    issue = ir.async_get(hass).async_get_issue(DOMAIN, "catalogue_unavailable")
    assert issue is not None
    assert issue.translation_key == "catalogue_unavailable"
    assert issue.severity == ir.IssueSeverity.WARNING


async def test_select_lines_clears_repairs_issue_on_recovery(
    hass: HomeAssistant, mock_fetch
) -> None:
    """A successful catalogue load clears any prior catalogue_unavailable issue."""
    from homeassistant.helpers import issue_registry as ir

    # Pre-seed the issue as if a previous attempt failed.
    ir.async_create_issue(
        hass,
        DOMAIN,
        "catalogue_unavailable",
        is_fixable=False,
        severity=ir.IssueSeverity.WARNING,
        translation_key="catalogue_unavailable",
    )
    assert (
        ir.async_get(hass).async_get_issue(DOMAIN, "catalogue_unavailable") is not None
    )

    # Run the flow normally — the autouse mock_static_catalogue fixture
    # makes async_get_catalogue succeed, so the issue should be cleared.
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "60201012"}
    )
    assert result["step_id"] == "select_lines"

    assert ir.async_get(hass).async_get_issue(DOMAIN, "catalogue_unavailable") is None


# ----------------------------------------------------------------------
# Step 1 — the searchable all-stops dropdown
# ----------------------------------------------------------------------

# Right on top of the fixture's Stephansplatz (48.2085/16.3726). At this
# origin the sample catalogue puts exactly three stops inside the 2 km
# radius — Stephansplatz (~70 m), Schwarzenbergplatz (~850 m) and
# Taubstummengasse (~1.4 km) — while Leopoldau / Oberlaa / Alaudagasse
# sit several kilometres out and fall into the alphabetical remainder.
HOME_LATITUDE = 48.2080
HOME_LONGITUDE = 16.3720


def _set_home(hass: HomeAssistant, latitude: float, longitude: float) -> None:
    """Point the HA home location at the given coordinates."""
    hass.config.latitude = latitude
    hass.config.longitude = longitude


def _schema_keys(result: dict) -> list[str]:
    """Field names present in a form result's schema, in order."""
    return [str(key) for key in result["data_schema"].schema]


def _options(result: dict) -> list[dict]:
    """The SelectOptionDicts offered by the stop picker."""
    for key, validator in result["data_schema"].schema.items():
        if str(key) == CONF_DIVA:
            options = validator.config["options"]
            assert isinstance(options, list)
            return options
    raise AssertionError(f"{CONF_DIVA} not in schema: {_schema_keys(result)}")


async def test_picker_holds_every_trackable_stop(hass: HomeAssistant) -> None:
    """One field, one option per trackable stop — no separate search step."""
    _set_home(hass, HOME_LATITUDE, HOME_LONGITUDE)

    result = await _start_stop_flow(hass)
    assert result["step_id"] == "stop"
    assert _schema_keys(result) == [CONF_DIVA]

    options = _options(result)
    # All six fixture stations carry RBLs, so all six are offered exactly once.
    assert len(options) == 6
    values = [o["value"] for o in options]
    assert len(set(values)) == len(values)
    assert set(values) == {
        "60201012",
        "60200123",
        "60201468",
        "60201470",
        "60201471",
        "60201472",
    }


async def test_nearby_stops_pinned_first_with_distance(
    hass: HomeAssistant,
) -> None:
    """The nearest stops head the list, carrying their distance."""
    _set_home(hass, HOME_LATITUDE, HOME_LONGITUDE)

    result = await _start_stop_flow(hass)
    options = _options(result)

    # First three: nearest-first, distance in the label.
    assert [o["value"] for o in options[:3]] == [
        "60201012",
        "60200123",
        "60201468",
    ]
    assert options[0]["label"].startswith("Stephansplatz (Wien) — ")
    assert options[0]["label"].endswith(" m")
    assert options[2]["label"].endswith(" km")

    # Remainder: alphabetical, no distance, no repeat of the pinned three.
    rest = options[3:]
    assert [o["label"] for o in rest] == [
        "Alaudagasse (Wien)",
        "Leopoldau (Wien)",
        "Oberlaa (Wien)",
    ]
    assert all("—" not in o["label"] for o in rest)


async def test_picker_is_alphabetical_without_a_home_location(
    hass: HomeAssistant,
) -> None:
    """A never-onboarded 0/0 home location just drops the pinned block."""
    _set_home(hass, 0.0, 0.0)

    result = await _start_stop_flow(hass)
    options = _options(result)
    assert [o["label"] for o in options] == [
        "Alaudagasse (Wien)",
        "Leopoldau (Wien)",
        "Oberlaa (Wien)",
        "Schwarzenbergplatz (Wien)",
        "Stephansplatz (Wien)",
        "Taubstummengasse (Wien)",
    ]


async def test_picker_is_alphabetical_when_home_is_far_away(
    hass: HomeAssistant,
) -> None:
    """A home location outside the network still gets the full catalogue.

    A radius-gated suggestion list would offer nothing here; the dropdown is
    equally usable at any distance.
    """
    _set_home(hass, 47.0707, 15.4395)  # Graz — 145 km out

    result = await _start_stop_flow(hass)
    options = _options(result)
    assert len(options) == 6
    assert options[0]["label"] == "Alaudagasse (Wien)"
    assert all("—" not in o["label"] for o in options)


async def test_picking_a_stop_goes_straight_to_lines(
    hass: HomeAssistant, mock_fetch
) -> None:
    """One pick is enough to reach line selection and save the entry."""
    _set_home(hass, HOME_LATITUDE, HOME_LONGITUDE)

    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "60201012"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["step_id"] == "select_lines"

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"],
        {CONF_LINES: list(DEFAULT_LINES), CONF_SCAN_INTERVAL: 60},
    )
    assert result["type"] == FlowResultType.CREATE_ENTRY
    assert result["title"] == "Stephansplatz"
    assert result["data"][CONF_RBLS] == [4111, 4118]
    assert result["result"].unique_id == "diva_60201012"


async def test_typed_text_with_several_matches_shows_the_shortlist(
    hass: HomeAssistant,
) -> None:
    """Ambiguous free text falls through to the match list."""
    result = await _start_stop_flow(hass)
    # "gasse" hits Taubstummengasse, Lafitegasse-style names — several stops.
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "gasse"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["step_id"] == "select_stop"
    assert result["description_placeholders"]["query"] == "gasse"

    options = _options(result)
    values = [o["value"] for o in options]
    # Every hit plus the escape hatch back to step 1.
    assert "__search_again__" in values
    assert "60201468" in values  # Taubstummengasse


async def test_typed_text_with_one_match_skips_the_shortlist(
    hass: HomeAssistant, mock_fetch
) -> None:
    """Unambiguous free text is clear enough — go straight to the lines."""
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "Stephans"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["step_id"] == "select_lines"


async def test_picking_from_the_shortlist_goes_to_lines(
    hass: HomeAssistant, mock_fetch
) -> None:
    """A stop picked from the matches is the stop the entry is made for."""
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "gasse"}
    )
    assert result["step_id"] == "select_stop"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "60201468"}
    )
    assert result["step_id"] == "select_lines"
    assert result["description_placeholders"]["stop_name"] == "Taubstummengasse"


@pytest.mark.parametrize("value", ["60201012", "not-a-number"])
async def test_shortlist_rejects_a_stop_it_did_not_offer(
    hass: HomeAssistant, value: str
) -> None:
    """Only the matches can be picked: Stephansplatz isn't one for "gasse".

    The selector refuses such a value before the step sees it, so the step
    is called directly: this is its own guard against stale flow state.
    """
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "gasse"}
    )
    flow = hass.config_entries.flow._progress[result["flow_id"]]
    result = await flow.async_step_select_stop({CONF_DIVA: value})
    assert result["step_id"] == "select_stop"
    assert result["errors"] == {CONF_DIVA: "invalid_stop"}


async def test_search_again_returns_to_step_one(hass: HomeAssistant) -> None:
    """The shortlist keeps its escape hatch back to the picker."""
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "gasse"}
    )
    assert result["step_id"] == "select_stop"
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "__search_again__"}
    )
    assert result["type"] == FlowResultType.FORM
    assert result["step_id"] == "stop"


async def test_typed_text_matching_nothing_reports_no_matches(
    hass: HomeAssistant,
) -> None:
    """Free text that matches no stop stays on step 1 with a clear error."""
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "XYZ-nope"}
    )
    assert result["step_id"] == "stop"
    assert result["errors"][CONF_DIVA] == "no_matches"


async def test_typed_text_too_short_is_rejected(hass: HomeAssistant) -> None:
    """A single character is not a search — say so rather than scanning."""
    result = await _start_stop_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {CONF_DIVA: "a"}
    )
    assert result["errors"][CONF_DIVA] == "query_too_short"


async def test_typed_text_too_long_is_not_searched(hass: HomeAssistant) -> None:
    """A pasted wall of text matches no stop, and isn't scanned for either."""
    result = await _start_stop_flow(hass)
    with patch.object(StaticCatalogue, "search") as search:
        result = await hass.config_entries.flow.async_configure(
            result["flow_id"], {CONF_DIVA: "Stephansplatz " * 8}
        )
    search.assert_not_called()
    assert result["errors"][CONF_DIVA] == "no_matches"


async def test_custom_value_is_enabled_on_the_picker(hass: HomeAssistant) -> None:
    """The picker must accept typed text, not just a pick from the list."""
    result = await _start_stop_flow(hass)
    for key, validator in result["data_schema"].schema.items():
        if str(key) == CONF_DIVA:
            assert validator.config["custom_value"] is True
            assert validator.config["mode"] == "dropdown"
            break
    else:
        raise AssertionError("stop picker not in schema")


def test_platformless_stops_are_never_offered() -> None:
    """A DIVA with no RBLs can't be polled, so it is left out of the picker."""
    catalogue = StaticCatalogue(
        stations_by_diva={
            1: Station(
                diva=1,
                name="Trackable",
                municipality="Wien",
                longitude=16.3720,
                latitude=48.2080,
                rbls=[4111],
            ),
            2: Station(
                diva=2,
                name="No platforms",
                municipality="Wien",
                longitude=16.3721,
                latitude=48.2081,
                rbls=[],
            ),
        },
        last_fetched="2026-04-20T12:00:00+00:00",
    )
    # Nearby block and alphabetical remainder must both exclude it.
    assert [
        s.diva for s, _ in nearest_stations(catalogue, HOME_LATITUDE, HOME_LONGITUDE)
    ] == [1]
    assert [
        o["value"] for o in stop_options(catalogue, HOME_LATITUDE, HOME_LONGITUDE, "en")
    ] == ["1"]


def test_nearest_stations_honours_limit() -> None:
    """The pinned block is capped even when many stops are in range."""
    catalogue = StaticCatalogue(
        stations_by_diva={
            diva: Station(
                diva=diva,
                name=f"Stop {diva}",
                municipality="Wien",
                longitude=16.3720,
                # ~11 m apart, so all 5 sit well inside the radius.
                latitude=48.2080 + diva * 0.0001,
                rbls=[diva],
            )
            for diva in range(1, 6)
        },
        last_fetched="2026-04-20T12:00:00+00:00",
    )
    nearest = nearest_stations(catalogue, HOME_LATITUDE, HOME_LONGITUDE, limit=2)
    assert [station.diva for station, _ in nearest] == [1, 2]


def test_format_distance_localises_the_decimal_separator() -> None:
    """Metres below 1 km, kilometres above — with a German decimal comma."""
    assert format_distance(72.4, "en") == "70 m"
    assert format_distance(846.0, "de") == "850 m"
    assert format_distance(1412.0, "en") == "1.4 km"
    assert format_distance(1412.0, "de") == "1,4 km"


def test_same_named_stops_are_disambiguated() -> None:
    """Two DIVAs sharing a name get the lines that serve them appended.

    Vienna really does this — "Schottenring (Wien)" is both the U2/U4 hub
    and a nightline-only stop — and identical labels leave the user
    picking blind.
    """
    catalogue = StaticCatalogue(
        stations_by_diva={
            1: Station(
                diva=1,
                name="Schottenring",
                municipality="Wien",
                longitude=16.3720,
                latitude=48.2080,
                rbls=[11],
            ),
            2: Station(
                diva=2,
                name="Schottenring",
                municipality="Wien",
                longitude=16.3730,
                latitude=48.2090,
                rbls=[22],
            ),
            3: Station(
                diva=3,
                name="Unique",
                municipality="Wien",
                longitude=16.3740,
                latitude=48.2100,
                rbls=[33],
            ),
        },
        last_fetched="2026-04-20T12:00:00+00:00",
        trip_patterns=TripPatternIndex(
            lines_at_diva={1: ("U2", "U4", "1", "2", "31"), 2: ("N31",)},
        ),
    )
    labels = {o["value"]: o["label"] for o in stop_options(catalogue, 0.0, 0.0, "en")}
    # Truncated at 4 lines — a 14-line hub would be unreadable otherwise.
    assert labels["1"] == "Schottenring (Wien) · U2, U4, 1, 2, …"
    assert labels["2"] == "Schottenring (Wien) · N31"
    # A name nobody shares is left alone.
    assert labels["3"] == "Unique (Wien)"


def test_identical_line_sets_fall_back_to_the_diva() -> None:
    """When the lines match too (Lafitegasse, both 54A), the DIVA breaks the tie."""
    catalogue = StaticCatalogue(
        stations_by_diva={
            1: Station(
                diva=1,
                name="Lafitegasse",
                municipality="Wien",
                longitude=16.3720,
                latitude=48.2080,
                rbls=[11],
            ),
            2: Station(
                diva=2,
                name="Lafitegasse",
                municipality="Wien",
                longitude=16.3730,
                latitude=48.2090,
                rbls=[22],
            ),
        },
        last_fetched="2026-04-20T12:00:00+00:00",
        trip_patterns=TripPatternIndex(
            lines_at_diva={1: ("54A",), 2: ("54A",)},
        ),
    )
    labels = sorted(o["label"] for o in stop_options(catalogue, 0.0, 0.0, "en"))
    assert labels == [
        "Lafitegasse (Wien) · 54A · #1",
        "Lafitegasse (Wien) · 54A · #2",
    ]
    assert len(set(labels)) == 2


def test_collision_without_line_data_still_resolves() -> None:
    """A cache with no trip-pattern index falls straight through to DIVAs."""
    catalogue = StaticCatalogue(
        stations_by_diva={
            1: Station(
                diva=1,
                name="Kirchengasse",
                municipality="Wien",
                longitude=16.3720,
                latitude=48.2080,
                rbls=[11],
            ),
            2: Station(
                diva=2,
                name="Kirchengasse",
                municipality="Wien",
                longitude=16.3730,
                latitude=48.2090,
                rbls=[22],
            ),
        },
        last_fetched="2026-04-20T12:00:00+00:00",
    )
    labels = sorted(o["label"] for o in stop_options(catalogue, 0.0, 0.0, "en"))
    assert labels == ["Kirchengasse (Wien) · #1", "Kirchengasse (Wien) · #2"]


# ---------------------------------------------------------------------------
# _static_lines_for_station — the filters that keep the picker honest
# ---------------------------------------------------------------------------


def _station(diva: int, name: str, rbls: list[int]) -> Station:
    return Station(
        diva=diva,
        name=name,
        municipality="Wien",
        longitude=16.37,
        latitude=48.20,
        rbls=rbls,
    )


def test_static_lines_skips_a_pattern_that_misses_this_station() -> None:
    """A line can have short-turn and branch patterns that never call here.

    Listing them would offer the user a direction their platform does not
    actually serve, which then never produces a departure.
    """
    here = _station(1, "Hier", [100])
    elsewhere = _station(2, "Woanders", [200])
    terminus = _station(3, "Endstelle", [300])
    catalogue = StaticCatalogue(
        stations_by_diva={1: here, 2: elsewhere, 3: terminus},
        last_fetched="t",
        trip_patterns=TripPatternIndex(
            patterns_by_line={
                7: [
                    # Does not touch RBL 100.
                    TripPattern(line_id=7, pattern_id=1, direction=1, stops=(200, 300)),
                ]
            },
            lines_by_label={"U7": 7},
            means_by_line={7: "ptMetro"},
            lines_at_diva={1: ("U7",)},
        ),
    )

    assert _static_lines_for_station(catalogue, here) == []


def test_static_lines_skips_a_pattern_terminating_here() -> None:
    """ "U1 → Westbahnhof" while standing at Westbahnhof is noise.

    The live /monitor never emits it — the vehicle has already arrived —
    so it only ever appears via the static merge, and only as a mistake.
    """
    here = _station(1, "Westbahnhof", [100])
    catalogue = StaticCatalogue(
        stations_by_diva={1: here},
        last_fetched="t",
        trip_patterns=TripPatternIndex(
            patterns_by_line={
                7: [
                    # Terminates at this station's own RBL.
                    TripPattern(line_id=7, pattern_id=1, direction=1, stops=(50, 100)),
                ]
            },
            lines_by_label={"U7": 7},
            means_by_line={7: "ptMetro"},
            lines_at_diva={1: ("U7",)},
        ),
    )

    assert _static_lines_for_station(catalogue, here) == []


def test_static_lines_skips_an_unknown_line_label() -> None:
    """`lines_at_diva` naming a label absent from `lines_by_label`.

    Reachable on a half-migrated cache, where the two indexes were built
    by different versions of the parser.
    """
    here = _station(1, "Hier", [100])
    catalogue = StaticCatalogue(
        stations_by_diva={1: here},
        last_fetched="t",
        trip_patterns=TripPatternIndex(
            patterns_by_line={},
            lines_by_label={},
            means_by_line={},
            lines_at_diva={1: ("U99",)},
        ),
    )

    assert _static_lines_for_station(catalogue, here) == []


def test_static_lines_skips_a_pattern_whose_terminus_has_no_name() -> None:
    """No resolvable terminus name means no usable `towards` label.

    Offering a direction with a blank destination is worse than omitting
    it: the user cannot tell the two directions apart in the picker.
    """
    here = _station(1, "Hier", [100])
    catalogue = StaticCatalogue(
        stations_by_diva={1: here},
        last_fetched="t",
        trip_patterns=TripPatternIndex(
            patterns_by_line={
                7: [
                    # RBL 999 belongs to no station in the catalogue.
                    TripPattern(line_id=7, pattern_id=1, direction=1, stops=(100, 999)),
                ]
            },
            lines_by_label={"U7": 7},
            means_by_line={7: "ptMetro"},
            lines_at_diva={1: ("U7",)},
        ),
    )

    assert _static_lines_for_station(catalogue, here) == []


def test_static_lines_dedupes_two_patterns_in_the_same_direction() -> None:
    """Branches sharing a direction collapse to one picker row.

    Keys are `{line}|{direction}`, so a second pattern in the same
    direction would otherwise produce a duplicate the user cannot
    distinguish.
    """
    here = _station(1, "Hier", [100])
    a = _station(2, "Endstelle A", [200])
    b = _station(3, "Endstelle B", [300])
    catalogue = StaticCatalogue(
        stations_by_diva={1: here, 2: a, 3: b},
        last_fetched="t",
        trip_patterns=TripPatternIndex(
            patterns_by_line={
                7: [
                    TripPattern(line_id=7, pattern_id=1, direction=1, stops=(100, 200)),
                    TripPattern(line_id=7, pattern_id=2, direction=1, stops=(100, 300)),
                ]
            },
            lines_by_label={"U7": 7},
            means_by_line={7: "ptMetro"},
            lines_at_diva={1: ("U7",)},
        ),
    )

    rows = _static_lines_for_station(catalogue, here)

    assert [r["key"] for r in rows] == ["U7|H"]


# ---------------------------------------------------------------------------
# _probe_monitor_lines — upstream shapes that must not raise
# ---------------------------------------------------------------------------


def _probe_response(body: object) -> MagicMock:
    """A mock /monitor response carrying `body`.

    `make_response_cm` wraps a response object, not a body — the probe
    calls `raise_for_status()` before `json()`, so both have to exist.
    """
    resp = MagicMock()
    resp.status = 200
    resp.raise_for_status = MagicMock()
    resp.json = AsyncMock(return_value=body)
    return make_response_cm(resp)


async def test_probe_returns_empty_on_a_non_dict_body(hass: HomeAssistant) -> None:
    """A JSON array or scalar where an object was expected."""
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_clientsession"
    ) as session:
        session.return_value.get.return_value = _probe_response(["not", "a", "dict"])
        assert await _probe_monitor_lines(hass, [4111]) == []


@pytest.mark.parametrize(
    "body",
    [
        {"message": {"messageCode": 316}, "data": {"monitors": []}},
        {
            "data": {
                "monitors": [
                    {"lines": [{"name": "U1", "towards": "Oberlaa", "direction": "R"}]}
                ]
            }
        },
    ],
    ids=["rate-limit", "no-envelope"],
)
async def test_probe_returns_empty_on_anything_but_message_code_1(
    hass: HomeAssistant, body: dict[str, Any]
) -> None:
    """Anything but messageCode 1 means the payload is not data.

    Code 316 is the rate limit; treating its body as a stop with no lines
    would silently offer the user an empty picker.
    """
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_clientsession"
    ) as session:
        session.return_value.get.return_value = _probe_response(body)
        assert await _probe_monitor_lines(hass, [4111]) == []


async def test_probe_returns_empty_on_a_transport_failure(
    hass: HomeAssistant,
) -> None:
    """Probing is best-effort — the flow falls back to the static picker."""
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_get_clientsession"
    ) as session:
        session.return_value.get.side_effect = aiohttp.ClientError("boom")
        assert await _probe_monitor_lines(hass, [4111]) == []
