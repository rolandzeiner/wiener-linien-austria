"""Entries set up while Home Assistant starts: the first poll runs off the boot path.

Bootstrap sets up every entry of the domain at once and waits for all of
them. Awaiting each entry's first refresh there would queue them 15 s apart
behind the cooldown and hold the boot up for the whole queue. While Home
Assistant is starting (`not_running` during bootstrap, then `starting`),
setup returns without a poll: departure boards get one combined fetch once
it has started, routes plan in the background.
"""

from __future__ import annotations

import asyncio
from collections.abc import Generator
from datetime import timedelta
from typing import Any
from unittest.mock import AsyncMock, patch

import aiohttp
import pytest
from freezegun.api import FrozenDateTimeFactory
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import (
    EVENT_HOMEASSISTANT_STARTED,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
)

from custom_components.wiener_linien_austria.api import ApiConnectionError
from custom_components.wiener_linien_austria.const import (
    BATCH_REGISTRY_KEY,
    CONF_DIVA,
    CONF_RBLS,
    CONF_STOP_NAME,
    DOMAIN,
    ENTRY_COUNT_KEY,
    ROUTING_TIME_ZONE,
)
from custom_components.wiener_linien_austria.live import async_get_live_board
from custom_components.wiener_linien_austria.routing import RoutingError
from custom_components.wiener_linien_austria.run_times import RunTimes
from custom_components.wiener_linien_austria.static import (
    CATALOGUE_KEY,
    StaticCatalogue,
)

from .conftest import (
    ROUTE_FETCH,
    async_setup_entry_and_wait,
    make_entry,
    route_entry,
    routing_body,
)
from .test_live import TRAM_49_R, U2_R, _catalogue

FETCH = "custom_components.wiener_linien_austria.batch.fetch_monitor"
CATALOGUE = "custom_components.wiener_linien_austria.coordinator.async_get_catalogue"

STARTING = pytest.mark.parametrize(
    "core_state", [CoreState.not_running, CoreState.starting]
)


@pytest.fixture(autouse=True)
def _no_frontend_registration() -> Generator[None]:
    """Starting Home Assistant registers the card resources; not under test."""
    with patch(
        "custom_components.wiener_linien_austria.JSModuleRegistration.async_register",
        new_callable=AsyncMock,
    ):
        yield


async def _started(hass: HomeAssistant, *, settle: bool = True) -> None:
    """Finish starting, as `hass.async_start` does."""
    hass.set_state(CoreState.running)
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
    if settle:
        await hass.async_block_till_done(wait_background_tasks=True)
    else:
        await hass.async_block_till_done()


def _entity_id(hass: HomeAssistant, entry: MockConfigEntry, suffix: str) -> str:
    entity_id = er.async_get(hass).async_get_entity_id(
        "sensor", DOMAIN, f"{entry.entry_id}_{suffix}"
    )
    assert entity_id is not None
    return entity_id


def _stalled(answer: Any) -> tuple[asyncio.Event, Any]:
    """A request that hangs until the returned event is set."""
    gate = asyncio.Event()

    async def request(*_args: Any, **_kwargs: Any) -> Any:
        await gate.wait()
        return answer

    return gate, request


async def _unload(hass: HomeAssistant, *entries: MockConfigEntry) -> None:
    for entry in entries:
        assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()


# ---------------------------------------------------------------------------
# Departure boards
# ---------------------------------------------------------------------------


@STARTING
async def test_board_setup_does_not_wait_for_the_first_fetch(
    hass: HomeAssistant, monitor_fixture: dict, core_state: CoreState
) -> None:
    hass.set_state(core_state)
    gate, request = _stalled(monitor_fixture)
    entry = make_entry()
    with patch(FETCH, side_effect=request) as fetch:
        await async_setup_entry_and_wait(hass, entry)
        assert entry.state is ConfigEntryState.LOADED
        sensor = _entity_id(hass, entry, "stop")

        # Loading, not down: available, no countdown, no answer yet. The
        # cards read a missing `server_time` as loading.
        state = hass.states.get(sensor)
        assert state is not None
        assert state.state == STATE_UNKNOWN
        assert state.attributes["server_time"] is None
        assert fetch.call_count == 0

        await _started(hass, settle=False)
        assert fetch.call_count == 1  # under way, and stalled

        gate.set()
        await hass.async_block_till_done(wait_background_tasks=True)

    state = hass.states.get(sensor)
    assert state is not None
    assert state.state.isdigit()
    assert state.attributes["server_time"]
    assert state.attributes["departures"]
    await _unload(hass, entry)


async def test_boards_set_up_during_startup_share_one_fetch(
    hass: HomeAssistant, monitor_fixture: dict
) -> None:
    """One request for every board at startup, then the regular cadence."""
    hass.set_state(CoreState.not_running)
    entries = [
        make_entry(unique_id="diva_60201012"),
        make_entry(
            {
                CONF_DIVA: 60200123,
                CONF_STOP_NAME: "Schwarzenbergplatz",
                CONF_RBLS: [1491],
            },
            unique_id="diva_60200123",
        ),
        make_entry(
            {CONF_DIVA: 60200124, CONF_STOP_NAME: "Karlsplatz", CONF_RBLS: [4101]},
            unique_id="diva_60200124",
        ),
    ]
    for entry in entries:
        entry.add_to_hass(hass)
    with patch(FETCH, return_value=monitor_fixture) as fetch:
        # Setting the domain up sets every entry up, as bootstrap does.
        await hass.config_entries.async_setup(entries[0].entry_id)
        await hass.async_block_till_done(wait_background_tasks=True)
        assert all(entry.state is ConfigEntryState.LOADED for entry in entries)

        # The group timer holds its ticks while Home Assistant starts.
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=61))
        await hass.async_block_till_done(wait_background_tasks=True)
        assert fetch.call_count == 0

        await _started(hass)
        assert fetch.call_count == 1
        assert fetch.call_args.args[1] == [1491, 4101, 4111, 4118]
        for entry in entries:
            assert entry.runtime_data.data is not None

        # The cadence counts from the startup fetch, so no second request
        # follows right behind it.
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=30))
        await hass.async_block_till_done(wait_background_tasks=True)
        assert fetch.call_count == 1
        async_fire_time_changed(hass, dt_util.utcnow() + timedelta(seconds=61))
        await hass.async_block_till_done(wait_background_tasks=True)
        assert fetch.call_count == 2
    await _unload(hass, *entries)


async def test_a_failed_startup_fetch_is_an_ordinary_failed_poll(
    hass: HomeAssistant,
) -> None:
    """The entry stays loaded, the sensor unavailable, the count balanced."""
    hass.set_state(CoreState.not_running)
    entry = make_entry()
    failure = ApiConnectionError(aiohttp.ClientConnectionError("refused"))
    with patch(FETCH, side_effect=failure) as fetch:
        await async_setup_entry_and_wait(hass, entry)
        await _started(hass)
        assert fetch.call_count == 1

    assert entry.state is ConfigEntryState.LOADED
    assert entry.runtime_data.last_update_success is False
    state = hass.states.get(_entity_id(hass, entry, "stop"))
    assert state is not None
    assert state.state == STATE_UNAVAILABLE
    assert hass.data[DOMAIN][ENTRY_COUNT_KEY] == 1

    await _unload(hass, entry)
    assert hass.data[DOMAIN][ENTRY_COUNT_KEY] == 0
    assert BATCH_REGISTRY_KEY not in hass.data[DOMAIN]


async def test_the_startup_fetch_waits_for_the_setup_hook(
    hass: HomeAssistant,
    monitor_fixture: dict,
    mock_static_catalogue: StaticCatalogue,
) -> None:
    """`_async_setup` runs on the deferred path, and before the first answer.

    Only `async_config_entry_first_refresh` runs it on its own. Without it
    the stop has no coordinates and no run times after a restart.
    """
    hass.set_state(CoreState.not_running)
    gate, load_catalogue = _stalled(mock_static_catalogue)
    entry = make_entry()
    with (
        patch(CATALOGUE, side_effect=load_catalogue),
        patch.object(RunTimes, "async_load", autospec=True) as load_run_times,
        patch(FETCH, return_value=monitor_fixture) as fetch,
    ):
        await async_setup_entry_and_wait(hass, entry)
        coordinator = entry.runtime_data
        assert coordinator.latitude is None
        load_run_times.assert_awaited_once()

        await _started(hass, settle=False)
        assert fetch.call_count == 0

        gate.set()
        await hass.async_block_till_done(wait_background_tasks=True)
        assert fetch.call_count == 1

    assert coordinator.latitude == 48.2085
    state = hass.states.get(_entity_id(hass, entry, "stop"))
    assert state is not None
    assert state.attributes["latitude"] == 48.2085
    await _unload(hass, entry)


async def test_a_board_unloaded_during_startup_fetches_nothing(
    hass: HomeAssistant, monitor_fixture: dict
) -> None:
    hass.set_state(CoreState.not_running)
    entry = make_entry()
    with patch(FETCH, return_value=monitor_fixture) as fetch:
        await async_setup_entry_and_wait(hass, entry)
        await _unload(hass, entry)
        await _started(hass)
        assert fetch.call_count == 0


async def test_outside_startup_setup_still_awaits_the_first_fetch(
    hass: HomeAssistant, monitor_fixture: dict
) -> None:
    """Adding a stop to a running instance: the first answer is there at once."""
    entry = make_entry()
    with patch(FETCH, return_value=monitor_fixture) as fetch:
        await async_setup_entry_and_wait(hass, entry)
        assert fetch.call_count == 1
        assert entry.runtime_data.data is not None
    await _unload(hass, entry)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@STARTING
async def test_route_setup_does_not_wait_for_the_first_plan(
    hass: HomeAssistant, frozen: FrozenDateTimeFactory, core_state: CoreState
) -> None:
    hass.set_state(core_state)
    gate, request = _stalled(routing_body())
    entry = route_entry()
    with patch(ROUTE_FETCH, side_effect=request):
        await async_setup_entry_and_wait(hass, entry)
        assert entry.state is ConfigEntryState.LOADED
        sensor = _entity_id(hass, entry, "route")

        # Loading: in the window, nothing planned yet. Still a bool, which is
        # how the cards recognise a route sensor.
        state = hass.states.get(sensor)
        assert state is not None
        assert state.state == STATE_UNKNOWN
        assert state.attributes["active"] is True
        assert state.attributes["fetched_at"] is None

        gate.set()
        await hass.async_block_till_done(wait_background_tasks=True)

    coordinator = entry.runtime_data
    # The setup hook ran: the window is read on the trip planner's clock,
    # and live times reach the route.
    assert str(coordinator._tz) == ROUTING_TIME_ZONE
    assert coordinator._unsub_live is not None
    state = hass.states.get(sensor)
    assert state is not None
    assert dt_util.parse_datetime(state.state) == dt_util.parse_datetime(
        "2026-09-14T07:57:00+02:00"
    )
    assert state.attributes["fetched_at"] is not None
    await _unload(hass, entry)


async def test_a_failed_first_plan_is_an_ordinary_failed_refresh(
    hass: HomeAssistant, frozen: FrozenDateTimeFactory
) -> None:
    hass.set_state(CoreState.not_running)
    entry = route_entry()
    with patch(ROUTE_FETCH, side_effect=RoutingError("api_timeout", {"seconds": "30"})):
        await async_setup_entry_and_wait(hass, entry)
        await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.state is ConfigEntryState.LOADED
    state = hass.states.get(_entity_id(hass, entry, "route"))
    assert state is not None
    assert state.state == STATE_UNAVAILABLE
    assert hass.data[DOMAIN][ENTRY_COUNT_KEY] == 1
    await _unload(hass, entry)
    assert hass.data[DOMAIN][ENTRY_COUNT_KEY] == 0


async def test_a_route_planned_during_startup_rides_in_the_board_fetch(
    hass: HomeAssistant,
    freezer: FrozenDateTimeFactory,
    monitor_fixture: dict,
    live_fetch: AsyncMock,
) -> None:
    """No `/monitor` call of the route's own while the boards' fetch is due.

    That fetch carries the stops the route leased, so the route's live times
    come with it instead of with a request ahead of the boards' first one.
    """
    # The tram and U2 trip test_live.py plans, with its catalogue.
    freezer.move_to("2026-09-15 04:17:30+00:00")
    hass.data.setdefault(DOMAIN, {})[CATALOGUE_KEY] = _catalogue()
    hass.set_state(CoreState.not_running)
    board = make_entry()
    route = route_entry()
    board.add_to_hass(hass)
    route.add_to_hass(hass)
    with (
        patch(
            ROUTE_FETCH,
            return_value=routing_body("routing_live_breitensee_schottentor.json"),
        ),
        patch(FETCH, return_value=monitor_fixture) as fetch,
    ):
        await hass.config_entries.async_setup(board.entry_id)
        await hass.async_block_till_done(wait_background_tasks=True)
        assert route.state is ConfigEntryState.LOADED
        assert route.runtime_data.data is not None

        assert async_get_live_board(hass).leased_rbls() >= {TRAM_49_R, U2_R}
        live_fetch.assert_not_awaited()

        await _started(hass)
        assert fetch.call_count == 1
        assert {TRAM_49_R, U2_R} <= set(fetch.call_args.args[1])
        live_fetch.assert_not_awaited()
    await _unload(hass, board, route)
