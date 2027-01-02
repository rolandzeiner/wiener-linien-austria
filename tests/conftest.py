"""Shared pytest fixtures for Wiener Linien Austria tests."""

from __future__ import annotations

import json
from collections.abc import Generator
from pathlib import Path
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.const import CONF_SCAN_INTERVAL
from homeassistant.core import HomeAssistant
from pytest_homeassistant.common import MockConfigEntry
from pytest_homeassistant.syrupy import HomeAssistantSnapshotExtension
from syrupy.assertion import SnapshotAssertion

from custom_components.wiener_linien_austria import rate_limit
from custom_components.wiener_linien_austria.const import (
    CONF_ACTIVE_DAYS,
    CONF_DESTINATION_DIVA,
    CONF_DESTINATION_NAME,
    CONF_DIVA,
    CONF_ENTRY_TYPE,
    CONF_EXCLUDED_MEANS,
    CONF_LINES,
    CONF_MAX_CHANGES,
    CONF_MIN_TRANSFER_MINUTES,
    CONF_ORIGIN_DIVA,
    CONF_ORIGIN_NAME,
    CONF_RBLS,
    CONF_ROUTE_TYPE,
    CONF_STOP_NAME,
    CONF_WALK_SPEED,
    DOMAIN,
    ENTRY_TYPE_ROUTE,
)
from custom_components.wiener_linien_austria.static import (
    StaticCatalogue,
    Station,
    TripPattern,
    TripPatternIndex,
)


@pytest.fixture(autouse=True)
def _collapse_domain_cooldown(request: pytest.FixtureRequest) -> Generator[None]:
    """Zero the domain cooldown so tests don't pay it in wall clock.

    `rate_limit.async_enforce_domain_cooldown` sleeps for real, so any
    test that fetches twice would sit out `DOMAIN_COOLDOWN_SECONDS`.
    Autouse rather than per-test because the cost is invisible at the
    call site: a test looks fast and only shows up in `--durations`.

    Patches the constant, not `asyncio.sleep`: patching
    `rate_limit.asyncio.sleep` resolves the singleton asyncio module and
    silences every sleep in the process, HA core's included.

    Zeroing it makes `elapsed < DOMAIN_COOLDOWN_SECONDS` false for any
    non-negative elapsed, so the sleep branch is never entered.

    Opt out with `@pytest.mark.real_domain_cooldown` when asserting the
    cooldown arithmetic.
    """
    if "real_domain_cooldown" in request.keywords:
        yield
        return
    with (
        patch.object(rate_limit, "DOMAIN_COOLDOWN_SECONDS", 0),
        patch.object(rate_limit, "ROUTING_COOLDOWN_SECONDS", 0),
    ):
        yield


LIVE_FETCH = "custom_components.wiener_linien_austria.live.async_fetch_monitor_body"


@pytest.fixture(autouse=True)
def live_fetch() -> Generator[AsyncMock]:
    """The live-times `/monitor` call, answering with no departures.

    Autouse so no route or on-demand test can reach the real endpoint. Tests
    about live times set `return_value` (see `_monitor_body` in test_live.py).
    """
    with patch(
        LIVE_FETCH, new_callable=AsyncMock, return_value={"data": {"monitors": []}}
    ) as mock:
        yield mock


def make_response_cm(resp: Any) -> MagicMock:
    """Wrap a mock response as an async context manager.

    Production code uses `async with session.get(...) as resp:` so the
    return value of `session.get` must support `__aenter__` / `__aexit__`.
    Real aiohttp's `_RequestContextManager` is both awaitable and a
    context manager; mocks need to mimic the context-manager half.
    """
    cm = MagicMock()
    cm.__aenter__ = AsyncMock(return_value=resp)
    cm.__aexit__ = AsyncMock(return_value=None)
    return cm


@pytest.fixture
def snapshot(snapshot: SnapshotAssertion) -> SnapshotAssertion:
    """Use the HA snapshot extension so diagnostics / state dumps diff cleanly.

    Create/update snapshots with: pytest --snapshot-update
    Stored under tests/snapshots/ next to the test module.
    """
    return snapshot.use_extension(HomeAssistantSnapshotExtension)


FIXTURES = Path(__file__).parent / "fixtures"

# Canonical entry data used by every test that builds a MockConfigEntry.
# Stephansplatz with two RBLs (4111 inbound, 4118 outbound) carrying U1.
BASE_ENTRY_DATA: dict = {
    CONF_DIVA: 60201012,
    CONF_STOP_NAME: "Stephansplatz",
    CONF_RBLS: [4111, 4118],
    CONF_LINES: ["U1|H", "U1|R"],
    CONF_SCAN_INTERVAL: 60,
}


def make_entry(
    data: dict | None = None,
    *,
    unique_id: str = "diva_60201012",
) -> MockConfigEntry:
    """Build a MockConfigEntry with realistic Stephansplatz data.

    `unique_id` defaults to the production formula (`diva_{diva}`) so the
    diagnostics snapshot is reproducible across runs — without it MockConfigEntry
    generates a fresh random id each run and the snapshot diff is unstable.
    """
    entry_data = {**BASE_ENTRY_DATA, **(data or {})}
    return MockConfigEntry(
        domain=DOMAIN,
        data=entry_data,
        options={},
        title="Stephansplatz",
        version=2,
        minor_version=2,
        unique_id=unique_id,
    )


def make_v1_entry(
    *,
    lines: list[str] | None = None,
    options_lines: list[str] | None = None,
    rbls: list[int] | None = None,
    diva: int = 60201012,
    stop_name: str = "Stephansplatz",
    title: str = "Stephansplatz",
) -> MockConfigEntry:
    """Build a v1-shaped MockConfigEntry for `async_migrate_entry` tests.

    The v1 schema carries `CONF_LINES` triples (`line|direction|towards`)
    rather than the v2 pairs (`line|direction`). Tests for the migration
    path must explicitly construct v1 data — the default `make_entry`
    helper hardcodes `version=2` because every other test should run
    against the current schema.

    Pass `options_lines` to put CONF_LINES in `entry.options` instead of
    `entry.data`.
    """
    from homeassistant.const import CONF_SCAN_INTERVAL

    data: dict = {
        CONF_DIVA: diva,
        CONF_STOP_NAME: stop_name,
        CONF_RBLS: rbls if rbls is not None else [4111, 4118],
        CONF_SCAN_INTERVAL: 60,
    }
    if lines is not None:
        data[CONF_LINES] = lines
    options: dict = {}
    if options_lines is not None:
        options[CONF_LINES] = options_lines
    return MockConfigEntry(
        domain=DOMAIN,
        version=1,
        data=data,
        options=options,
        title=title,
    )


# ---------------------------------------------------------------------------
# Routing: shared by test_route.py and test_adhoc.py
# ---------------------------------------------------------------------------

ROUTE_FETCH = (
    "custom_components.wiener_linien_austria.route_coordinator.async_fetch_trip_body"
)

# What the trip planner answers when nothing runs at the asked time: code
# -4000 and no trips (live, 2027-01-02, a bus without weekend service).
NO_CONNECTION_BODY: dict[str, Any] = {
    "itdMessageList": [
        {
            "message": [
                {"name": "code", "value": "-4000"},
                {"name": "error", "value": "itp"},
                {"name": "type", "value": "warning"},
                {"name": "module", "value": "BROKER"},
            ]
        }
    ],
    "trips": None,
}
# 07:50 in Vienna on the capture day — every captured trip is still ahead.
ROUTE_NOW = "2026-09-14 05:50:00+00:00"

ROUTE_DATA: dict[str, Any] = {
    CONF_ENTRY_TYPE: ENTRY_TYPE_ROUTE,
    CONF_ORIGIN_DIVA: 60201468,
    CONF_ORIGIN_NAME: "Westbahnhof",
    CONF_DESTINATION_DIVA: 60201040,
    CONF_DESTINATION_NAME: "Praterstern",
    CONF_ROUTE_TYPE: "leasttime",
    CONF_MAX_CHANGES: "any",
    CONF_WALK_SPEED: "normal",
    CONF_MIN_TRANSFER_MINUTES: 2,
    CONF_EXCLUDED_MEANS: [],
    CONF_ACTIVE_DAYS: [],
    CONF_SCAN_INTERVAL: 300,
}


def routing_body(name: str = "routing_westbahnhof_praterstern.json") -> dict[str, Any]:
    """A captured trip-planner response."""
    result: dict[str, Any] = json.loads((FIXTURES / name).read_text())
    return result


def route_entry(**overrides: Any) -> MockConfigEntry:
    """A Westbahnhof → Praterstern route entry, not yet added to hass."""
    return MockConfigEntry(
        domain=DOMAIN,
        data={**ROUTE_DATA, **overrides},
        title="Westbahnhof → Praterstern",
        version=2,
        minor_version=2,
        unique_id="route_60201468_60201040",
    )


async def async_setup_entry_and_wait(
    hass: HomeAssistant, entry: MockConfigEntry
) -> None:
    """Add `entry` to hass, set it up and let it settle."""
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()


@pytest.fixture
def frozen(freezer: FrozenDateTimeFactory) -> FrozenDateTimeFactory:
    """The clock at `ROUTE_NOW`."""
    freezer.move_to(ROUTE_NOW)
    return freezer


@pytest.fixture
def fetch() -> Generator[AsyncMock]:
    """The trip-planner request, answering with the captured response."""
    with patch(
        ROUTE_FETCH, new_callable=AsyncMock, return_value=routing_body()
    ) as mock:
        yield mock


def _load_fixture(name: str) -> dict:
    return json.loads((FIXTURES / name).read_text())


def _sample_catalogue() -> StaticCatalogue:
    """A tiny in-memory catalogue covering a few central Vienna stops.

    Includes Taubstummengasse with U1 in both directions because that
    line has two terminus variants per direction (Oberlaa and
    Alaudagasse on R; Leopoldau on H) — the same kind of branching
    that historically tripped up the trip-pattern matcher and the
    config-flow line picker. Keeping it in the shared fixture means
    every test that loads the catalogue exercises that edge case.
    """
    # Synthetic RBLs for U1 patterns. RBLs 90011/90012 are at
    # Taubstummengasse (one per direction), 90013/90014 at the H/R
    # mid-stops, and 90015/90016/90017 at the three terminus stops:
    # Leopoldau (H), Oberlaa (R) and Alaudagasse (R short-turn).
    stations = {
        60201012: Station(
            diva=60201012,
            name="Stephansplatz",
            municipality="Wien",
            longitude=16.3726,
            latitude=48.2085,
            rbls=[4111, 4118],
        ),
        60200123: Station(
            diva=60200123,
            name="Schwarzenbergplatz",
            municipality="Wien",
            longitude=16.3740,
            latitude=48.2005,
            rbls=[1491],
        ),
        60201468: Station(
            diva=60201468,
            name="Taubstummengasse",
            municipality="Wien",
            longitude=16.3711,
            latitude=48.1953,
            rbls=[90011, 90012],
        ),
        60201470: Station(
            diva=60201470,
            name="Leopoldau",
            municipality="Wien",
            longitude=16.4660,
            latitude=48.2613,
            rbls=[90015],
        ),
        60201471: Station(
            diva=60201471,
            name="Oberlaa",
            municipality="Wien",
            longitude=16.4019,
            latitude=48.1646,
            rbls=[90016],
        ),
        60201472: Station(
            diva=60201472,
            name="Alaudagasse",
            municipality="Wien",
            longitude=16.4006,
            latitude=48.1660,
            rbls=[90017],
        ),
    }
    # U1 trip-pattern set: 1 H-direction pattern (Leopoldau terminus)
    # plus 2 R-direction patterns (Oberlaa full line + Alaudagasse
    # short-turn). The matcher uses the towards string to disambiguate
    # the two R variants — same pattern Wiener Linien runs in real
    # service when capacity is reduced overnight.
    u1_line_id = 1
    trip_patterns = TripPatternIndex(
        patterns_by_line={
            u1_line_id: [
                TripPattern(
                    line_id=u1_line_id,
                    pattern_id=101,
                    direction=1,  # H — Leopoldau
                    stops=(90013, 90011, 90015),
                ),
                TripPattern(
                    line_id=u1_line_id,
                    pattern_id=102,
                    direction=2,  # R — Oberlaa (full)
                    stops=(90014, 90012, 90016),
                ),
                TripPattern(
                    line_id=u1_line_id,
                    pattern_id=103,
                    direction=2,  # R — Alaudagasse (short turn)
                    stops=(90014, 90012, 90017),
                ),
            ],
        },
        lines_by_label={"U1": u1_line_id},
        means_by_line={u1_line_id: "ptMetro"},
        lines_at_diva={
            60201468: ("U1",),  # Taubstummengasse
            60201470: ("U1",),  # Leopoldau
            60201471: ("U1",),  # Oberlaa
            60201472: ("U1",),  # Alaudagasse
        },
    )
    return StaticCatalogue(
        stations_by_diva=stations,
        last_fetched="2026-04-20T12:00:00+00:00",
        trip_patterns=trip_patterns,
    )


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Enable custom integrations for all tests in this package."""
    yield


@pytest.fixture(autouse=True)
def mock_aiohttp_session():
    """Stub the aiohttp session to prevent pycares DNS thread leaks.

    The batch group owns the /monitor session; the coordinator doesn't
    create one. Patch the batch binding so a group timer firing during a
    time-advancing test can't reach the real network.
    """
    with (
        patch(
            "custom_components.wiener_linien_austria.batch.async_get_clientsession",
        ),
        patch(
            "custom_components.wiener_linien_austria.route_coordinator.async_get_clientsession",
        ),
    ):
        yield


@pytest.fixture(autouse=True)
def mock_static_catalogue():
    """Stub the static catalogue loader so tests never hit the network.

    Patch every binding the runtime can resolve `async_get_catalogue`
    through: the source in `static.py` PLUS each module that imports it
    at module-load time (`coordinator`, `config_flow`). Without the
    per-importer patches, callers that bound the name at import would
    sail past the source-module patch and call the real network path.
    """
    catalogue = _sample_catalogue()
    with (
        patch(
            "custom_components.wiener_linien_austria.static.async_load_catalogue",
            new_callable=AsyncMock,
            return_value=catalogue,
        ),
        patch(
            "custom_components.wiener_linien_austria.static.async_get_catalogue",
            new_callable=AsyncMock,
            return_value=catalogue,
        ),
        patch(
            "custom_components.wiener_linien_austria.coordinator.async_get_catalogue",
            new_callable=AsyncMock,
            return_value=catalogue,
        ),
        patch(
            "custom_components.wiener_linien_austria.config_flow.async_get_catalogue",
            new_callable=AsyncMock,
            return_value=catalogue,
        ),
        patch(
            "custom_components.wiener_linien_austria.static.async_refresh_catalogue",
            new_callable=AsyncMock,
            return_value=catalogue,
        ),
    ):
        yield catalogue


@pytest.fixture(autouse=True)
def mock_s_bahn_picker_probe():
    """Stub the line picker's S-Bahn probe so config-flow tests stay offline.

    Returns no S-Bahn lines, which is what most stops have. Tests that
    exercise the S-Bahn options set `return_value` on the yielded mock.
    """
    with patch(
        "custom_components.wiener_linien_austria.config_flow.async_probe_picker_rows",
        new_callable=AsyncMock,
        return_value=[],
    ) as probe:
        yield probe


@pytest.fixture(autouse=True)
def mock_s_bahn_network_update():
    """Keep entry setup from starting the S-Bahn network crawl.

    Setup schedules it as a background task that would queue seven routing
    requests behind the 15 s cooldown. Only the binding `__init__` calls is
    patched, so test_s_bahn_network.py still reaches the real scheduler
    through its own module.
    """
    with patch(
        "custom_components.wiener_linien_austria.async_schedule_network_update",
    ) as schedule:
        yield schedule


@pytest.fixture
def monitor_fixture() -> dict:
    """Canonical monitor response captured against the live API."""
    return _load_fixture("monitor_stephansplatz.json")


@pytest.fixture
def tram_fixture() -> dict:
    """Canonical /monitor response for a bus stop (line 4A, ptBusCity)."""
    return _load_fixture("monitor_tram.json")


@pytest.fixture
def stale_metro_fixture() -> dict:
    """Live capture of the 2026-08-27 ptMetro freeze (issue #103).

    One combined response holding both halves of the bug: two U1 monitors
    (rbl 4109 / 4111) whose `timePlanned` had been frozen at 06:4x on
    2026-08-27 for 60+ hours while `timeReal` tracked `serverTime` and
    `countdown` stayed 0, plus a healthy 48A bus monitor (rbl 1401) from
    the same request. Captured 2026-08-29T19:11:47+0200 — not reproducible
    once Wiener Linien restored the feed, which is why it is checked in.
    """
    return _load_fixture("monitor_stale_metro.json")


@pytest.fixture
def mock_fetch(monitor_fixture):
    """Stub the coordinator's fetch + the config-flow live probe."""
    # Mirror _probe_monitor_lines: dedupe on (line, direction) pair and
    # keep the first-seen `towards` as a display-only label.
    parsed_lines: list[dict] = []
    seen: set[str] = set()
    for monitor in monitor_fixture["data"]["monitors"]:
        for line in monitor["lines"]:
            key = f"{line['name']}|{line['direction']}"
            if key in seen:
                continue
            seen.add(key)
            parsed_lines.append(
                {
                    "key": key,
                    "line": line["name"],
                    "towards": line["towards"],
                    "direction": line["direction"],
                    "type": line["type"],
                }
            )
    from custom_components.wiener_linien_austria.coordinator import _parse_monitor_body

    parsed = _parse_monitor_body(
        monitor_fixture,
        None,
        monitor_fixture.get("message", {}).get("serverTime"),
    )

    with (
        patch(
            "custom_components.wiener_linien_austria.coordinator.WienerLinienAustriaCoordinator._async_update_data",
            new_callable=AsyncMock,
            return_value=parsed,
        ) as m,
        patch(
            "custom_components.wiener_linien_austria.config_flow._probe_monitor_lines",
            new_callable=AsyncMock,
            return_value=parsed_lines,
        ),
    ):
        yield m


@pytest.fixture(autouse=True)
def no_deprecated_ha_api(
    request: pytest.FixtureRequest, caplog: pytest.LogCaptureFixture
) -> Generator[None]:
    """Fail any test that trips Home Assistant's deprecation channel.

    `frame.report_usage` logs through `_LOGGER.warning` and never calls
    `warnings.warn`, so `pytest.ini`'s `error::DeprecationWarning` filter
    cannot see it. This is that filter's counterpart for HA's own channel,
    and it runs on every test rather than on one.

    HA emits two message shapes and picks the severity tier from whichever
    applies (`homeassistant/helpers/frame.py`):

    - "Detected that custom integration '<x>' ..." when the stack walk finds
      our integration. Governed by `custom_integration_behavior`, the most
      lenient tier — it is still LOG long after core has moved on.
    - "Detected code that ..." when HA cannot attribute the call to any
      integration, which is exactly what happens for a call made from a
      *test* file. Governed by `core_behavior`, the strictest tier, and so
      the first to turn a warning into a `RuntimeError`.

    Both count, because a deprecated call made only from a test file shows
    just the second shape, and turns into a hard failure later.

    Records are read per phase via `get_records`, not from `caplog.text`:
    pytest installs a fresh handler for each of setup/call/teardown, so by
    the time this finaliser runs `caplog.text` holds teardown records only
    and would miss everything the test body logged.

    Opt out for a test that asserts deprecation behaviour on purpose:

        @pytest.mark.allow_deprecated_ha_api
    """
    yield
    if request.node.get_closest_marker("allow_deprecated_ha_api"):
        return
    hits = [
        message
        for phase in ("setup", "call")
        for record in caplog.get_records(phase)
        if (message := record.getMessage()).startswith(
            ("Detected that ", "Detected code that ")
        )
    ]
    if hits:
        pytest.fail(
            "Home Assistant reported deprecated API use:\n  " + "\n  ".join(hits),
            pytrace=False,
        )
