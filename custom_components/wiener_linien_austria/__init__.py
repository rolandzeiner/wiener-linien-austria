"""Wiener Linien Austria integration."""

from __future__ import annotations

import asyncio
import functools
import logging
import random
from datetime import datetime, timedelta
from typing import Any

import voluptuous as vol
from homeassistant.components.websocket_api import async_register_command
from homeassistant.components.websocket_api.connection import ActiveConnection
from homeassistant.components.websocket_api.decorators import (
    async_response,
    websocket_command,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED, Platform
from homeassistant.core import CoreState, Event, HassJob, HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.event import async_call_later, async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from . import run_times, s_bahn_network, static
from .adhoc import ADHOC_PLANNER_KEY, AdhocPlanner
from .alerts import async_refresh_alerts
from .batch import MonitorBatchGroup
from .card_registration import JSModuleRegistration
from .const import (
    ALERTS_REFRESH_SECONDS,
    ALERTS_REFRESH_UNSUB_KEY,
    BATCH_REGISTRY_KEY,
    CARD_VERSION,
    CONF_ENTRY_TYPE,
    CONF_LINES,
    DOMAIN,
    DOMAIN_LAST_CALL_KEY,
    ELEVATOR_INFO_KEY,
    ENTRY_COUNT_KEY,
    ENTRY_TYPE_ROUTE,
    ESCALATOR_INFO_KEY,
    FLAP_CARD_VERSION,
    RESOURCES_REGISTERED_KEY,
    RETRO_CARD_VERSION,
    ROUTE_CARD_VERSION,
    S_BAHN_NETWORK_CHECK_INTERVAL,
    STATIC_CACHE_CHECK_INTERVAL,
    STATIC_CACHE_FIRST_CHECK_SECONDS,
    TRAFFIC_INFO_KEY,
)
from .coordinator import WienerLinienAustriaCoordinator, WienerLinienConfigEntry
from .live import LIVE_BOARD_KEY
from .outage import async_clear_outage
from .rate_limit import (
    LOCK_KEY,
    LOCK_LOOP_KEY,
    ROUTING_LAST_CALL_KEY,
    ROUTING_LOCK_KEY,
    ROUTING_LOCK_LOOP_KEY,
    backoff_delay,
)
from .route_coordinator import WienerLinienRouteCoordinator
from .run_times import RUN_TIMES_KEY, async_get_run_times
from .s_bahn_network import (
    S_BAHN_NETWORK_KEY,
    S_BAHN_NETWORK_TASK_KEY,
    async_schedule_network_update,
)
from .services import async_setup_services
from .skipped_stops import STOP_CALLS_KEY, STOP_NOTICES_KEY
from .static import (
    BACKGROUND_REFRESH_TASK_KEY,
    CATALOGUE_KEY,
    async_refresh_catalogue,
    async_set_cached_catalogue,
    catalogue_is_stale,
    current_catalogue,
)
from .stop_corrections import entry_corrections
from .websocket import STOPS_CACHE_KEY, async_setup_websocket

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

_LOGGER = logging.getLogger(__name__)
PLATFORMS: list[Platform] = [Platform.BINARY_SENSOR, Platform.SENSOR]

STATIC_REFRESH_UNSUB_KEY = "static_refresh_unsub"
S_BAHN_NETWORK_UNSUB_KEY = "s_bahn_network_unsub"


@websocket_command({vol.Required("type"): "wiener_linien_austria/card_version"})
@async_response
async def _websocket_card_version(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the version all four cards' banners compare their own with."""
    connection.send_result(msg["id"], {"version": CARD_VERSION})


@websocket_command({vol.Required("type"): "wiener_linien_austria/retro_card_version"})
@async_response
async def _websocket_retro_card_version(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the retro card version, for bundles older than the shared banner."""
    connection.send_result(msg["id"], {"version": RETRO_CARD_VERSION})


@websocket_command({vol.Required("type"): "wiener_linien_austria/flap_card_version"})
@async_response
async def _websocket_flap_card_version(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the flap card version, for bundles older than the shared banner."""
    connection.send_result(msg["id"], {"version": FLAP_CARD_VERSION})


@websocket_command({vol.Required("type"): "wiener_linien_austria/route_card_version"})
@async_response
async def _websocket_route_card_version(
    hass: HomeAssistant,
    connection: ActiveConnection,
    msg: dict[str, Any],
) -> None:
    """Return the route card version, for bundles older than the shared banner."""
    connection.send_result(msg["id"], {"version": ROUTE_CARD_VERSION})


async def async_setup(hass: HomeAssistant, config: dict[str, Any]) -> bool:
    """Set up the Wiener Linien Austria component.

    Process-scoped concerns only: register the WebSocket commands
    (`card_version`, the three per-card ones older bundles ask, plus the
    route card's `stops` / `plan`, see websocket.py), the `plan_trip` action
    and the Lovelace JS resources.
    Domain-wide *timers* are booted from the FIRST `async_setup_entry` and
    torn down by the LAST `async_unload_entry` — see `_ensure_domain_timers`
    and `_teardown_domain_state`. Putting the timers here would leak across
    the "remove last entry, add a new one" flow because `async_setup` only
    runs once per HA process.
    """
    # WS commands are process-scoped — HA core has no deregister API.
    # `async_setup` only runs once per HA process, so duplicate
    # registration can't happen. The flip side: the handlers outlive a
    # removed integration, which is why the ad-hoc ones answer
    # `not_loaded` unless an entry is loaded.
    async_register_command(hass, _websocket_card_version)
    async_register_command(hass, _websocket_retro_card_version)
    async_register_command(hass, _websocket_flap_card_version)
    async_register_command(hass, _websocket_route_card_version)
    async_setup_websocket(hass)
    async_setup_services(hass)

    registration = JSModuleRegistration(hass)
    # Right away: HA's web server answers before the started event, and the
    # resource of the last run already sends every dashboard to the bundle.
    await registration.async_register_paths()

    async def _register_frontend(_event: Event | None = None) -> None:
        await registration.async_register()
        # Flag the sentinel so the first-entry boot doesn't double-
        # register on the happy path. _ensure_domain_timers re-runs
        # registration on its own if the sentinel is missing — which
        # is exactly what we want after async_remove_entry tore the
        # resources down.
        hass.data.setdefault(DOMAIN, {})[RESOURCES_REGISTERED_KEY] = True

    if hass.state == CoreState.running:
        await _register_frontend()
    else:
        hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STARTED, _register_frontend)

    return True


def _ensure_domain_timers(hass: HomeAssistant) -> None:
    """(Re)create domain-wide refresh timers if they're not running.

    Idempotent: safe to call from every `async_setup_entry`, only does
    work when the previous unsub is missing. Booted from the first
    entry, torn down by the last entry, recreated on a re-add.
    """
    domain_data = hass.data.setdefault(DOMAIN, {})

    # Re-register Lovelace resources every time `_ensure_domain_timers`
    # finds the sentinel missing. `async_setup` only runs ONCE per HA
    # process — its JSModuleRegistration call can't recover from an
    # async_remove_entry that fired on a previous (now-deleted) last
    # entry. The delete + re-add cycle would otherwise leave the cards
    # silently unloaded until a full HA restart. `_teardown_domain_state`
    # pops the sentinel so the next first-entry boot re-runs this.
    # async_register is idempotent — short-circuits on already-current
    # resources, and does nothing in yaml-mode Lovelace. The static paths stay
    # up for the HA process, so they need no second registration.
    if RESOURCES_REGISTERED_KEY not in domain_data:
        domain_data[RESOURCES_REGISTERED_KEY] = True
        hass.async_create_task(
            JSModuleRegistration(hass).async_register(),
            name=f"{DOMAIN}_resource_register",
        )

    if STATIC_REFRESH_UNSUB_KEY not in domain_data:

        async def _periodic_refresh(_now: Any) -> None:
            # Checked daily, fetched weekly: the catalogue's own age decides,
            # so a restart doesn't put the refresh off (see
            # STATIC_CACHE_CHECK_INTERVAL for what a bare weekly timer did).
            if not catalogue_is_stale(current_catalogue(hass), dt_util.utcnow()):
                return
            # Belt-and-braces: async_refresh_catalogue catches the known
            # network / parse errors, but Store I/O can still raise
            # OSError / JSONDecodeError. Without this guard, a refresh
            # failure inside an async_track_time_interval callback only
            # logs to HA core's generic listener log — invisible to the
            # user under this integration's namespace.
            try:
                refreshed = await async_refresh_catalogue(hass)
            except Exception as err:  # noqa: BLE001 — periodic callback safety net
                _LOGGER.warning("Static-catalogue periodic refresh failed: %s", err)
                return
            if refreshed is not None:
                # Publish the new catalogue. Coordinators, sensors and live.py
                # read the shared ref on every use, so they pick it up without
                # a reload; only a stop's coordinates, captured at setup, wait
                # for the next entry reload.
                async_set_cached_catalogue(hass, refreshed)

        unsub_daily = async_track_time_interval(
            hass,
            _periodic_refresh,
            STATIC_CACHE_CHECK_INTERVAL,
            cancel_on_shutdown=True,
        )
        # One check soon after the start as well, at a random moment: the
        # daily timer starts over with Home Assistant too.
        unsub_first = async_call_later(
            hass,
            random.uniform(*STATIC_CACHE_FIRST_CHECK_SECONDS),
            HassJob(
                _periodic_refresh,
                f"{DOMAIN} first static check",
                cancel_on_shutdown=True,
            ),
        )

        @callback
        def _unsub_static() -> None:
            unsub_daily()
            unsub_first()

        domain_data[STATIC_REFRESH_UNSUB_KEY] = _unsub_static

    if ALERTS_REFRESH_UNSUB_KEY not in domain_data:
        failures = 0
        not_before: datetime | None = None

        async def _periodic_alerts(now: datetime) -> None:
            nonlocal failures, not_before
            # Backing off (see ALERTS_REFRESH_SECONDS). Skipped here, before
            # the request takes the shared cooldown slot, so a tick that
            # asks nothing never holds a departure poll up either.
            if not_before is not None and now < not_before:
                return
            # Same safety-net rationale as _periodic_refresh above —
            # exceptions inside an async_track_time_interval callback
            # log to HA core's generic listener log, not under this
            # integration's namespace.
            try:
                refreshed = await async_refresh_alerts(hass)
            except Exception as err:  # noqa: BLE001 — periodic callback safety net
                _LOGGER.warning("Alerts periodic refresh failed: %s", err)
                refreshed = False
            if refreshed:
                if not_before is not None:
                    _LOGGER.info("Alerts are answering again")
                failures = 0
                not_before = None
                return
            failures += 1
            # One failure waits a tick, and the next tick is that already.
            if failures < 2:
                return
            delay = backoff_delay(
                timedelta(seconds=ALERTS_REFRESH_SECONDS), failures, jitter=True
            )
            # Counted from the tick, not from the failure: the request can
            # take half a minute to fail, and that must not cost a tick more.
            not_before = now + delay
            _LOGGER.info(
                "Alerts failing %d times in a row; next try in about %d min",
                failures,
                round(delay.total_seconds() / 60),
            )

        # No eager first fetch — the periodic timer populates the cache after
        # ALERTS_REFRESH_SECONDS. During the warm-up window (up to 5 min after
        # start) sensors simply expose empty traffic_info / elevator_info
        # lists; not surfacing a possibly-stale alert during the first few
        # minutes is a reasonable trade for keeping startup non-blocking and
        # side-effect-free.
        domain_data[ALERTS_REFRESH_UNSUB_KEY] = async_track_time_interval(
            hass,
            _periodic_alerts,
            timedelta(seconds=ALERTS_REFRESH_SECONDS),
            cancel_on_shutdown=True,
        )


def _ensure_s_bahn_network(hass: HomeAssistant) -> None:
    """Start the S-Bahn network's daily staleness check, and one check now.

    Board entries only: the network feeds the stops-ahead transfer chips,
    and a route-only install has no stops-ahead trails. Idempotent like
    `_ensure_domain_timers`; the check itself fetches nothing while every
    hub sample is fresh, so a restart costs a Store read.
    """
    domain_data = hass.data.setdefault(DOMAIN, {})
    if S_BAHN_NETWORK_UNSUB_KEY in domain_data:
        return

    @callback
    def _periodic_check(_now: Any) -> None:
        async_schedule_network_update(hass)

    domain_data[S_BAHN_NETWORK_UNSUB_KEY] = async_track_time_interval(
        hass,
        _periodic_check,
        S_BAHN_NETWORK_CHECK_INTERVAL,
        cancel_on_shutdown=True,
    )
    async_schedule_network_update(hass)


def _register_in_batch(
    hass: HomeAssistant, coordinator: WienerLinienAustriaCoordinator
) -> MonitorBatchGroup:
    """Add a coordinator to the shared batch group for its scan interval.

    Groups are keyed by interval seconds so every entry sharing a cadence
    fetches through ONE combined /monitor request. The group timer is created
    and started on first membership. Idempotent per entry (the group keys
    members by entry_id), so a ConfigEntryNotReady retry re-adds cleanly.
    """
    domain_data = hass.data.setdefault(DOMAIN, {})
    registry: dict[int, MonitorBatchGroup] = domain_data.setdefault(
        BATCH_REGISTRY_KEY, {}
    )
    seconds = int(coordinator.scan_interval.total_seconds())
    group = registry.get(seconds)
    if group is None:
        group = MonitorBatchGroup(hass, seconds)
        registry[seconds] = group
        group.start()
    group.add_member(coordinator)
    coordinator.attach_batch(group)
    return group


def _deregister_from_batch(
    hass: HomeAssistant, coordinator: WienerLinienAustriaCoordinator
) -> None:
    """Remove a coordinator from its batch group; stop the group if now empty.

    Read-only on the registry when there's nothing to do, so it never
    re-creates domain state that `_teardown_domain_state` has already popped.
    """
    domain_data = hass.data.get(DOMAIN)
    if not domain_data:
        return
    registry: dict[int, MonitorBatchGroup] | None = domain_data.get(BATCH_REGISTRY_KEY)
    if not registry:
        return
    seconds = int(coordinator.scan_interval.total_seconds())
    group = registry.get(seconds)
    if group is None:
        return
    if group.remove_member(coordinator.entry_id):
        group.stop()
        registry.pop(seconds, None)


def _defer_first_refresh(hass: HomeAssistant) -> bool:
    """Whether setup leaves the first poll to the background.

    Bootstrap sets up every entry of the domain at once and waits for all of
    them. Each first refresh queues for a 15 s cooldown (the domain one for a
    departure board, the routing one for a route), so awaiting them would hold
    the boot up by about 15 s per entry. Deferred, the entities appear at once
    and fill in when the first poll lands; a failed one is an ordinary
    failed poll (the entry stays loaded, its sensor unavailable, backoff),
    not a setup retry.

    `not_running` counts as starting: bootstrap sets the entries up before
    `hass.async_start`. Outside startup (adding an entry, an options-save
    reload, a setup retry) setup awaits the first refresh: there is no queue
    to speak of, and its ConfigEntryNotReady tells the user the stop can't
    be reached right now.
    """
    return hass.state is not CoreState.running


async def async_setup_entry(
    hass: HomeAssistant, entry: WienerLinienConfigEntry
) -> bool:
    """Set up Wiener Linien Austria from a config entry."""
    if entry.data.get(CONF_ENTRY_TYPE) == ENTRY_TYPE_ROUTE:
        return await _async_setup_route_entry(hass, entry)
    coordinator = WienerLinienAustriaCoordinator(hass, entry)
    # Register into the shared batch group for this entry's scan interval
    # BEFORE the first refresh, so the combined /monitor request already
    # carries this entry's RBLs. Wire the dereg via `async_on_unload` so it
    # fires on normal unload AND on a setup that never completes (first-refresh
    # ConfigEntryNotReady, or a later platform-forward failure) — HA runs the
    # registered on_unload callbacks in both cases.
    group = _register_in_batch(hass, coordinator)
    entry.async_on_unload(functools.partial(_deregister_from_batch, hass, coordinator))
    defer = _defer_first_refresh(hass)
    if not defer:
        # Raises ConfigEntryNotReady when the fetch fails. It also runs the
        # coordinator's `_async_setup` hook; the deferred path runs that
        # hook through `async_prepare` below.
        await coordinator.async_config_entry_first_refresh()

    # Bump the counter and boot the timers only past the point where setup
    # can still raise ConfigEntryNotReady (the awaited first refresh above):
    # HA doesn't call `async_unload_entry` after it, so a retry storm would
    # otherwise pile up phantom entries and strand timers with no entry to
    # consume them.
    domain_data = hass.data.setdefault(DOMAIN, {})
    domain_data[ENTRY_COUNT_KEY] = domain_data.get(ENTRY_COUNT_KEY, 0) + 1
    # Boot the domain-wide refresh timers if they're not already running.
    # Idempotent — only the FIRST entry actually creates them; subsequent
    # entries no-op. After a last-entry teardown + add cycle this also
    # recreates them, which `async_setup` (process-scoped, runs once)
    # cannot do.
    _ensure_domain_timers(hass)
    _ensure_s_bahn_network(hass)

    entry.runtime_data = coordinator

    # Register the device up-front so the Devices panel shows the entry
    # even before any entity reports state.
    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
        manufacturer="Wiener Linien",
        model="Abfahrtsmonitor",
        configuration_url="https://www.wienerlinien.at/",
    )

    # If platform setup raises, HA puts the entry in setup-error state
    # and may NOT call `async_unload_entry`. We've already incremented
    # the counter and booted the timers above, so roll those back here
    # to keep `ENTRY_COUNT_KEY` honest. Without this, a
    # `forward_entry_setups` failure leaves a phantom entry in the
    # count and a subsequent removal can prematurely tear down domain
    # state that other live entries still need.
    try:
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        # Catch broad: HA core may surface platform-setup failures from
        # third-party libraries as anything from `ImportError` to
        # `ValueError`; we don't want to enumerate them here. Reraise
        # AFTER rolling back the bookkeeping above so the caller sees
        # the original exception and HA's setup-error path runs.
        await _rollback_setup_failure(hass, coordinator)
        raise
    # Register cleanup ONLY after platform forwarding succeeds. The
    # rollback path above already runs `coordinator.async_shutdown()`;
    # registering before forward_entry_setups would mean a double call
    # on setup-failure rollback (HA invokes `async_on_unload` callbacks
    # on both successful unload AND setup-failure paths).
    entry.async_on_unload(coordinator.async_shutdown)
    entry.async_on_unload(entry.add_update_listener(_async_reload_entry))
    if defer:
        # After the platforms, so the first data lands in subscribed sensors.
        # The group answers every board set up during startup with one fetch
        # once Home Assistant has started, after their setup hooks. A
        # background task: bootstrap and `hass.async_start` wait for plain
        # tasks, and an unload cancels this one instead of waiting for it.
        prepared = entry.async_create_background_task(
            hass, coordinator.async_prepare(), f"{DOMAIN}_prepare_{entry.entry_id}"
        )
        group.defer_first_fetch(prepared)
    return True


async def _async_setup_route_entry(
    hass: HomeAssistant, entry: ConfigEntry[Any]
) -> bool:
    """Set up an A→B route entry.

    Mirrors the stop path's bookkeeping — entry count, domain timers, the
    up-front device, rollback on a platform failure — minus the batch
    group: a route polls the routing backend on its own coordinator timer.
    Its live times come from `/monitor` through live.py, riding in the
    boards' batch request where one exists. It still counts as a live
    entry, so the alerts refresh keeps running for a route-only install and
    route legs can be matched against disruptions.

    While Home Assistant starts, the first refresh runs in the background
    (`_defer_first_refresh`). Routes don't share a request, so each runs its
    own, queued behind the routing cooldown.
    """
    coordinator = WienerLinienRouteCoordinator(hass, entry)
    defer = _defer_first_refresh(hass)
    if not defer:
        await coordinator.async_config_entry_first_refresh()

    domain_data = hass.data.setdefault(DOMAIN, {})
    domain_data[ENTRY_COUNT_KEY] = domain_data.get(ENTRY_COUNT_KEY, 0) + 1
    _ensure_domain_timers(hass)

    entry.runtime_data = coordinator
    # Explicit keywords, not `**route_device_info(entry)`: DeviceInfo is a
    # dataclass from HA 2026.11 and the splat goes through a deprecated
    # compatibility layer that ends with 2027.12.
    dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
        manufacturer="Wiener Linien",
        model="Verbindung",
        configuration_url="https://www.wienerlinien.at/",
    )
    try:
        await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    except Exception:
        await _rollback_setup_failure(hass, coordinator)
        raise
    entry.async_on_unload(coordinator.async_shutdown)
    entry.async_on_unload(entry.add_update_listener(_async_reload_entry))
    if defer:
        # After the platforms, as for a board; a background task for the
        # same reasons. The entity's listener has armed the interval timer
        # already, and this refresh restarts it.
        entry.async_create_background_task(
            hass,
            coordinator.async_deferred_first_refresh(),
            f"{DOMAIN}_first_refresh_{entry.entry_id}",
        )
    return True


def _teardown_domain_state(domain_data: dict[str, Any]) -> None:
    """Tear down every domain-wide resource that should die with the LAST entry.

    Single source of truth used by both `async_unload_entry` (normal
    last-unload path) and `_rollback_setup_failure` (setup-failure
    path) so a new cleanup key only has to land in one place.

    Cancels timer subscriptions, in-flight bg tasks, and pops every
    cache and cooldown key.

    For NEW per-entry cleanup prefer `entry.async_on_unload`, which HA
    invokes on both unload and setup-failure. This exists because the
    cleanup here is domain-wide and refcount-driven — the wrong
    granularity for a per-entry callback.
    """
    for unsub_key in (
        ALERTS_REFRESH_UNSUB_KEY,
        STATIC_REFRESH_UNSUB_KEY,
        S_BAHN_NETWORK_UNSUB_KEY,
    ):
        unsub = domain_data.pop(unsub_key, None)
        if callable(unsub):
            unsub()
    # Cancel any in-flight static-refresh background task so it can't
    # complete after teardown and re-poison the catalogue ref. The
    # task's done-callback also self-clears the slot; popping here is
    # belt-and-braces.
    for task_key in (BACKGROUND_REFRESH_TASK_KEY, S_BAHN_NETWORK_TASK_KEY):
        bg_task = domain_data.pop(task_key, None)
        if isinstance(bg_task, asyncio.Task) and not bg_task.done():
            bg_task.cancel()
    # Stop every remaining batch-group timer. Groups normally self-stop as
    # their last member deregisters, but the LAST entry's `async_on_unload`
    # dereg fires AFTER this teardown runs (HA runs on_unload callbacks after
    # `async_unload_entry` returns), so its group is still live here.
    registry = domain_data.pop(BATCH_REGISTRY_KEY, None)
    if isinstance(registry, dict):
        for group in registry.values():
            group.stop()
    # Drop the rest of the domain-wide state — the caches are stale by
    # definition once no entry is around to consume them.
    # RESOURCES_REGISTERED_KEY pops too so the next first-entry boot
    # re-runs JSModuleRegistration.async_register — covers the user's
    # delete-last-entry + async_remove_entry-tore-down-resources case.
    for stale_key in (
        TRAFFIC_INFO_KEY,
        ELEVATOR_INFO_KEY,
        ESCALATOR_INFO_KEY,
        DOMAIN_LAST_CALL_KEY,
        LOCK_KEY,
        LOCK_LOOP_KEY,
        ROUTING_LAST_CALL_KEY,
        ROUTING_LOCK_KEY,
        ROUTING_LOCK_LOOP_KEY,
        CATALOGUE_KEY,
        S_BAHN_NETWORK_KEY,
        # Holds a reference to the catalogue it was built from.
        STOPS_CACHE_KEY,
        # Live rows and leases name the stops routes and dashboards use.
        LIVE_BOARD_KEY,
        # The samples stay in their Store; a request still on the wire
        # finishes and saves into it.
        RUN_TIMES_KEY,
        STOP_NOTICES_KEY,
        STOP_CALLS_KEY,
        RESOURCES_REGISTERED_KEY,
    ):
        domain_data.pop(stale_key, None)
    # The ad-hoc planner stays, so removing and re-adding the integration
    # doesn't refill its request budget. Its plans go: a stop pair picked on
    # a dashboard shouldn't outlive the integration in memory.
    planner = domain_data.get(ADHOC_PLANNER_KEY)
    if isinstance(planner, AdhocPlanner):
        planner.async_clear_cache()


async def _rollback_setup_failure(
    hass: HomeAssistant,
    coordinator: WienerLinienAustriaCoordinator | WienerLinienRouteCoordinator,
) -> None:
    """Decrement counter + tear down domain state on a partial-setup failure.

    Called when `async_forward_entry_setups` raises after the bookkeeping
    above already counted the entry. Shares the cleanup body with
    `async_unload_entry` via `_teardown_domain_state` because HA core
    won't call that path for a setup that never reached the loaded
    state.
    """
    await coordinator.async_shutdown()
    domain_data = hass.data.get(DOMAIN)
    if not domain_data:
        return
    remaining = max(0, domain_data.get(ENTRY_COUNT_KEY, 1) - 1)
    domain_data[ENTRY_COUNT_KEY] = remaining
    if remaining == 0:
        _teardown_domain_state(domain_data)


async def _async_reload_entry(
    hass: HomeAssistant, entry: WienerLinienConfigEntry
) -> None:
    """Reload the config entry when its options or data change.

    Fires for options-flow updates AND for reconfigure-flow data changes,
    making this the single reload owner of a loaded entry. An entry whose
    setup failed has no listener; the config flow reloads that one itself
    (``_save_and_reload``).
    """
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(
    hass: HomeAssistant, entry: WienerLinienConfigEntry
) -> bool:
    """Unload a config entry.

    When the *last* entry is removed, also tear down the domain-wide
    refresh timers and drop the in-memory caches so HA isn't left
    polling Wiener Linien for an integration that no longer exists.
    """
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if not unloaded:
        return False

    # Bail if the domain dict is gone — entry was never fully set up
    # (rare but possible after a setup-error rollback) and there's
    # nothing to tear down. Using `.get` instead of `.setdefault` so we
    # don't recreate an empty dict purely to put a 0 in it.
    domain_data = hass.data.get(DOMAIN)
    if not domain_data:
        return True
    remaining = max(0, domain_data.get(ENTRY_COUNT_KEY, 1) - 1)
    domain_data[ENTRY_COUNT_KEY] = remaining
    if remaining == 0:
        _teardown_domain_state(domain_data)
    return True


async def async_remove_entry(
    hass: HomeAssistant, entry: WienerLinienConfigEntry
) -> None:
    """Drop the Lovelace resources when the LAST config entry is removed.

    All four card resources are registered once globally per integration,
    so reloading or removing a single entry must not remove them. Only when
    no other entries of this domain remain do we unregister.
    """
    # Always clear this entry's per-entry Repairs issue. If the user is
    # removing a rate-limited entry, leaving the issue behind would keep
    # warning the user about a config entry that no longer exists.
    ir.async_delete_issue(hass, DOMAIN, f"rate_limited_{entry.entry_id}")
    remaining = [
        e
        for e in hass.config_entries.async_entries(DOMAIN)
        if e.entry_id != entry.entry_id
    ]
    if remaining:
        # The removed stop's run-time samples have no reader left.
        await async_get_run_times(hass).async_prune()
        return
    # Nothing is left to report an outage for.
    async_clear_outage(hass)
    await _async_remove_stores(hass)
    registration = JSModuleRegistration(hass)
    await registration.async_unregister()


async def _async_remove_stores(hass: HomeAssistant) -> None:
    """Delete the three `.storage` files once no entry is left to read them.

    The stop catalogue, the S-Bahn network and the run-time samples are
    caches of public timetable data, about 3 MB together. They are kept
    across unloads and restarts on purpose, but the catalogue is read back
    at any age, so they go with the last entry.
    """
    for version, key in (
        (static.STORE_VERSION, static.STORE_KEY),
        (s_bahn_network.STORE_VERSION, s_bahn_network.STORE_KEY),
        (run_times.STORE_VERSION, run_times.STORE_KEY),
    ):
        try:
            await Store[dict[str, Any]](hass, version, key).async_remove()
        except OSError as err:
            _LOGGER.warning("Could not remove the stored %s (%s)", key, err)


async def async_migrate_entry(
    hass: HomeAssistant, entry: WienerLinienConfigEntry
) -> bool:
    """Migrate legacy entry data to the current schema.

    v1 → v2: collapse `CONF_LINES` triples (`line|direction|towards`) to
    `(line|direction)` pairs. The `line.towards` segment is unstable
    across /monitor polls on branching termini (e.g. U1/R alternates
    between Oberlaa and Alaudagasse), so it must not participate in the
    saved selection key — it survived only as a now-meaningless label.

    v2.1 → v2.2: a board saved under a stop the open data gets wrong takes the
    corrected name and platforms or moves to the stop it meant (new DIVA and
    unique_id), and a route takes the corrected names (stop_corrections.py).
    """
    if entry.version > 2:
        return False
    if entry.version < 2:
        config = {**entry.data, **entry.options}
        raw = config.get(CONF_LINES)
        if isinstance(raw, list):
            # dict.fromkeys preserves first-seen order while deduping.
            collapsed = list(
                dict.fromkeys(
                    "|".join(item.split("|", 2)[:2])
                    for item in raw
                    if isinstance(item, str) and item
                )
            )
            new_data = {**entry.data}
            new_options = {**entry.options}
            # CONF_LINES belongs in data; a copy in options is collapsed
            # too, since readers merge the two.
            if CONF_LINES in entry.options:
                new_options[CONF_LINES] = collapsed
            if CONF_LINES in entry.data:
                new_data[CONF_LINES] = collapsed
            hass.config_entries.async_update_entry(
                entry, data=new_data, options=new_options, version=2
            )
        else:
            hass.config_entries.async_update_entry(entry, version=2)
    if entry.minor_version < 2:
        hass.config_entries.async_update_entry(
            entry, minor_version=2, **entry_corrections(hass, entry)
        )
    return True
