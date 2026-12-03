"""Shared monitor batch fetcher — one /monitor request per interval group.

Every config entry configured with the same scan interval shares a single
``MonitorBatchGroup``. On each tick the group issues ONE ``/monitor`` request
carrying the deduped union of all member RBLs as repeated ``stopId`` params,
then fans the response out to each member coordinator, which parses its own
slice (its RBLs, its line/direction filters, its ``stops_ahead`` enrichment).

Why a shared timer rather than per-entry coordinators coalescing their own
requests: per-entry ``DataUpdateCoordinator`` timers are phase-shifted (each
entry starts at a different instant), so overlapping in-flight requests can't
be coalesced reliably. A single group timer fetches for the whole group at
once — collapsing N requests to one and eliminating the ~N x 15 s serialised
drain the domain cooldown otherwise imposed (see rate_limit.py).

Startup is one request as well. Entries set up while Home Assistant starts
don't fetch on their own: the group answers all of them with one fetch once
it has started (`defer_first_fetch`), so the boot doesn't wait for a request
per entry, queued 15 s apart.

The upstream API omits unknown/decommissioned ``stopId``s from an otherwise
``messageCode: 1`` response rather than erroring (verified empirically), so a
single stale RBL never fails the batch — the affected member simply parses
zero departures for that stop.

There is no cap on how many ``stopId`` params one request may carry: measured
2026-09-07, 200 real RBLs returned ``messageCode: 1`` with 168 stops populated,
the last requested id present and the absentees scattered rather than truncated
at a prefix. The only ceiling is URL length, enforced by the edge before the
application sees it — a 4,799-character query still answered ``200``, 7,199
answered ``403`` and 8,319 answered ``414 Request-URI Too Large``. At roughly
12 characters per four-digit ``stopId=NNNN&`` that is ~400 stops in one
request, which no realistic install approaches, so we do not chunk.
"""

from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from datetime import timedelta
from typing import TYPE_CHECKING, Any, Final

from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.update_coordinator import UpdateFailed
from homeassistant.util import dt as dt_util

from .api import (
    ApiConnectionError,
    ApiHttpError,
    ApiPayloadError,
    ApiResponseShapeError,
    ApiTimeoutError,
    WienerLinienApiError,
    fetch_monitor,
)
from .const import (
    BATCH_REGISTRY_KEY,
    DOMAIN,
    ERR_RATE_LIMIT,
    RATE_LIMIT_TRANSLATION_KEY,
    UPSTREAM_ERROR_KEYS,
    USER_AGENT,
)
from .live import async_get_live_board
from .outage import async_note_monitor_failure, async_note_monitor_success
from .parsing import as_int
from .rate_limit import async_enforce_domain_cooldown, backoff_delay

if TYPE_CHECKING:
    from .coordinator import WienerLinienAustriaCoordinator

_LOGGER = logging.getLogger(__name__)

MONITOR_TIMEOUT_SECONDS: Final = 30


@dataclass(slots=True)
class BatchResult:
    """Outcome of one combined /monitor fetch, shared by all group members.

    ``body`` is the validated raw JSON (``messageCode == 1``); members parse
    their own slice from it.
    """

    body: dict[str, Any]
    server_time: str | None


class MonitorBatchGroup:
    """One combined /monitor poller shared by all entries at a given interval."""

    def __init__(self, hass: HomeAssistant, interval_seconds: int) -> None:
        """Initialise a batch group for the given scan-interval cadence."""
        self.hass = hass
        self._interval_seconds = interval_seconds
        self._normal_interval = timedelta(seconds=interval_seconds)
        self._current_interval = self._normal_interval
        self._members: dict[str, WienerLinienAustriaCoordinator] = {}
        self._session = async_get_clientsession(hass)
        # Single-flight: serialise the group's own fetches so a manual
        # refresh and a timer tick can't both fire the request at once.
        self._fetch_lock = asyncio.Lock()
        self._unsub: CALLBACK_TYPE | None = None
        self._consecutive_failures = 0
        # The first fetch for members that joined while Home Assistant was
        # starting (`defer_first_fetch`): held until it has started, then
        # made once for all of them.
        self._holding = False
        self._preparing: set[asyncio.Task[None]] = set()
        self._startup_unsub: CALLBACK_TYPE | None = None
        self._startup_task: asyncio.Task[None] | None = None

    # ------------------------------------------------------------------
    # Membership
    # ------------------------------------------------------------------

    def add_member(self, coordinator: WienerLinienAustriaCoordinator) -> None:
        """Register a coordinator into this group."""
        self._members[coordinator.entry_id] = coordinator

    def remove_member(self, entry_id: str) -> bool:
        """Deregister a coordinator; return True if the group is now empty."""
        self._members.pop(entry_id, None)
        return not self._members

    @property
    def has_members(self) -> bool:
        """Whether this group is polling for anyone."""
        return bool(self._members)

    @property
    def interval_seconds(self) -> int:
        """The configured cadence this group was created for."""
        return self._interval_seconds

    def union_rbls(self) -> list[int]:
        """Deduplicated, sorted union of every member's RBLs.

        The fastest group also carries the stops that routes and on-demand
        plans need live times for (live.py), so those ride in a request made
        anyway instead of one of their own. Members only parse their own
        RBLs, so the extra monitors in the answer don't reach their boards.
        """
        seen: set[int] = set()
        for coordinator in self._members.values():
            seen.update(coordinator.rbls)
        if seen and self._is_fastest():
            seen.update(async_get_live_board(self.hass).leased_rbls())
        return sorted(seen)

    def _is_fastest(self) -> bool:
        registry = self.hass.data.get(DOMAIN, {}).get(BATCH_REGISTRY_KEY)
        if not isinstance(registry, dict):
            return True
        running = [group for group in registry.values() if group.has_members]
        if not running:
            return True
        fastest = min(running, key=lambda group: group.interval_seconds)
        return fastest is self

    # ------------------------------------------------------------------
    # Timer lifecycle
    # ------------------------------------------------------------------

    def start(self) -> None:
        """Begin periodic polling at the group's configured cadence."""
        if self._unsub is not None:
            return
        self._unsub = async_track_time_interval(
            self.hass, self._async_timer_tick, self._current_interval
        )

    def stop(self) -> None:
        """Cancel the group timer, and the startup fetch if it is still due."""
        if self._unsub is not None:
            self._unsub()
            self._unsub = None
        if self._startup_unsub is not None:
            self._startup_unsub()
            self._startup_unsub = None
        if self._startup_task is not None and not self._startup_task.done():
            self._startup_task.cancel()
        self._startup_task = None
        self._holding = False
        self._preparing.clear()

    def _reschedule(self, interval: timedelta) -> None:
        """Swap the timer to a new cadence (used by backoff)."""
        if interval == self._current_interval:
            return
        self._current_interval = interval
        self._restart_timer()

    def _restart_timer(self) -> None:
        """Start the running timer's interval over from now."""
        if self._unsub is None:
            return
        self._unsub()
        self._unsub = async_track_time_interval(
            self.hass, self._async_timer_tick, self._current_interval
        )

    # ------------------------------------------------------------------
    # Startup: one fetch for every member that joined while HA started
    # ------------------------------------------------------------------

    def defer_first_fetch(self, prepared: asyncio.Task[None]) -> None:
        """Answer a member joining during startup with the group's first fetch.

        Home Assistant sets up every entry of the domain at once and waits for
        all of them. A first refresh per entry costs one request each, queued
        15 s apart behind the domain cooldown, and the boot waits for the
        whole queue. Instead every member that joins while Home Assistant
        starts is answered by one fetch once it has started
        (`_async_startup_fetch`). That fetch waits for the members' setup
        hooks, `prepared` among them, so its answer already has their
        coordinates and trails. Timer ticks are held until then.
        """
        self._holding = True
        self._preparing.add(prepared)
        prepared.add_done_callback(self._preparing.discard)
        if self._startup_unsub is not None or self._startup_task is not None:
            return
        unsub = async_at_started(self.hass, self._on_started)
        # Already started, the callback has run and the startup fetch is
        # under way; there is no listener left to cancel.
        if self._startup_task is None:
            self._startup_unsub = unsub

    @property
    def first_fetch_pending(self) -> bool:
        """Whether members that joined during startup still wait for a fetch.

        live.py reads it: until that fetch has answered, neither a route nor an
        on-demand plan asks for live times of its own, because the fetch
        carries their stops.
        """
        return self._holding or (
            self._startup_task is not None and not self._startup_task.done()
        )

    @callback
    def _on_started(self, _hass: HomeAssistant) -> None:
        self._startup_unsub = None
        # A background task, so nothing that waits on Home Assistant's plain
        # tasks waits for the cooldown and the request.
        self._startup_task = self.hass.async_create_background_task(
            self._async_startup_fetch(), name=f"{DOMAIN}_startup_monitor_fetch"
        )

    async def _async_startup_fetch(self) -> None:
        """Fetch once for every member that joined while Home Assistant started.

        A failure is an ordinary failed tick: the members' sensors go
        unavailable and the backoff starts, as on any other tick.
        """
        while self._preparing:
            await asyncio.wait(set(self._preparing))
        self._holding = False
        # The timer has run since the first member joined; one due a moment
        # from now would be a second request straight after this one.
        self._restart_timer()
        await self._async_timer_tick(dt_util.utcnow())

    async def _async_timer_tick(self, _now: Any) -> None:
        """Fetch once for the whole group and fan the result out to members.

        Every step is guarded, for the same reason `__init__.py` guards its two
        periodic callbacks: an exception escaping an
        `async_track_time_interval` callback is logged by HA core under its
        generic listener namespace rather than this integration's, and it skips
        the backoff bookkeeping below — so an unguarded raise would leave the
        group hammering the API at full cadence while looking silent.

        The fan-out loops are guarded per member, not around the loop, so one
        member whose slice fails to parse cannot starve the members after it.
        """
        if self._holding:
            # Members that joined during startup wait for one fetch once Home
            # Assistant has started; this tick would be a request before it.
            return
        # Snapshot members up front — the fetch awaits, and a concurrent
        # unload could mutate the dict mid-iteration otherwise.
        members = list(self._members.values())
        if not members:
            return
        try:
            result = await self.async_fetch()
        except UpdateFailed as err:
            self._note_failure(
                rate_limited=err.translation_key == RATE_LIMIT_TRANSLATION_KEY
            )
            self._fan_out_error(members, err)
            return
        except Exception as err:  # noqa: BLE001 — periodic callback safety net
            # `async_fetch` raises `UpdateFailed` for everything it anticipates;
            # anything else (a Repairs-registry write, a member side effect)
            # still has to count as a failure so backoff engages.
            _LOGGER.warning("Combined monitor fetch failed: %s", err)
            self._note_failure()
            self._fan_out_error(members, _unexpected_failure(err))
            return
        self._note_success()
        for coordinator in members:
            try:
                coordinator.batch_apply(result)
            except Exception as err:  # noqa: BLE001 — one member must not starve the rest
                _LOGGER.warning(
                    "Applying the combined /monitor response failed for entry %s: %s",
                    coordinator.entry_id,
                    err,
                )
                self._set_member_error(coordinator, _unexpected_failure(err))

    def _fan_out_error(
        self,
        members: list[WienerLinienAustriaCoordinator],
        err: UpdateFailed,
    ) -> None:
        """Mark every member's update as failed, one member at a time."""
        for coordinator in members:
            self._set_member_error(coordinator, err)

    def _set_member_error(
        self,
        coordinator: WienerLinienAustriaCoordinator,
        err: UpdateFailed,
    ) -> None:
        """Push a failure onto one member, swallowing a listener-side raise."""
        try:
            coordinator.batch_set_error(err)
        except Exception as exc:  # noqa: BLE001 — periodic callback safety net
            _LOGGER.warning(
                "Recording the batch failure for entry %s failed: %s",
                coordinator.entry_id,
                exc,
            )

    # ------------------------------------------------------------------
    # Fetch
    # ------------------------------------------------------------------

    async def async_fetch(self) -> BatchResult:
        """Perform one combined /monitor request for the union of member RBLs.

        Raises ``UpdateFailed`` on any transport/upstream error. Applies
        per-member side effects (server-time / error-code meta, rate-limit
        Repairs issue) and feeds the domain-wide outage tracker, so both the
        timer path and a member's ``async_config_entry_first_refresh`` observe
        identical behaviour.
        """
        async with self._fetch_lock:
            try:
                result = await self._async_fetch_locked()
            except UpdateFailed as err:
                async_note_monitor_failure(self.hass, err)
                raise
        async_note_monitor_success(self.hass)
        return result

    async def _async_fetch_locked(self) -> BatchResult:
        await async_enforce_domain_cooldown(self.hass)

        rbls = self.union_rbls()

        try:
            body = await fetch_monitor(
                self._session,
                rbls,
                user_agent=USER_AGENT,
                timeout_seconds=MONITOR_TIMEOUT_SECONDS,
            )
        except WienerLinienApiError as err:
            raise _transport_failure(err) from err

        message = body.get("message") or {}
        code = as_int(message.get("messageCode"))
        server_time = message.get("serverTime")
        # Propagate the latest server-time / error-code to every member
        # before any raise, so diagnostics reflect the last observed
        # upstream state even on an error tick.
        for coordinator in self._members.values():
            coordinator.apply_upstream_meta(server_time, code)

        if code == ERR_RATE_LIMIT:
            for coordinator in self._members.values():
                coordinator.note_rate_limited()
            raise UpdateFailed(
                translation_domain=DOMAIN,
                translation_key=RATE_LIMIT_TRANSLATION_KEY,
            )

        if code is None:
            # Every real answer carries the code, an empty board included.
            # Read as data, a body without it would empty every board, reset
            # the backoff and end an outage in progress.
            raise UpdateFailed(
                translation_domain=DOMAIN,
                translation_key="api_invalid_response",
                translation_placeholders={
                    "status": "2xx",
                    "error": "no messageCode in the answer",
                },
            )

        if code != 1:
            # Named message where the code is documented, raw code
            # and value otherwise. Both shapes carry `code` and
            # `value` so an unrecognised code still says something
            # useful rather than swallowing the upstream text.
            raise UpdateFailed(
                translation_domain=DOMAIN,
                translation_key=UPSTREAM_ERROR_KEYS.get(code, "api_upstream_error"),
                translation_placeholders={
                    "code": str(code),
                    "value": str(message.get("value") or ""),
                },
            )

        for coordinator in self._members.values():
            coordinator.note_not_rate_limited()

        try:
            async_get_live_board(self.hass).ingest(body, rbls)
        except Exception as err:  # noqa: BLE001 — live times must never fail a board
            _LOGGER.warning("Recording live times for routes failed: %s", err)
        return BatchResult(body=body, server_time=server_time)

    # ------------------------------------------------------------------
    # Backoff (group-wide — a combined request fails or succeeds as a whole)
    # ------------------------------------------------------------------

    def _note_success(self) -> None:
        """Reset the failure counter and restore the normal cadence."""
        if self._consecutive_failures == 0:
            return
        self._consecutive_failures = 0
        self._reschedule(self._normal_interval)

    def _note_failure(self, *, rate_limited: bool = False) -> None:
        """Bump the failure counter and widen the cadence with jittered backoff.

        First failure holds the configured cadence (transient hiccups
        shouldn't slow the loop). From the second onward the interval doubles,
        capped at ``BACKOFF_CAP_SECONDS``. Jitter (+/-10%) avoids a
        thundering-herd retry when the API recovers. Reset on the next success.

        ``rate_limited`` is the one exception. Error 316 is not a hiccup to
        ride out — it is upstream saying in as many words that we are polling
        too fast, so holding cadence for one more interval just to confirm it
        spends another request proving what the API already told us. Widen on
        the first one instead.
        """
        self._consecutive_failures += 1
        if self._consecutive_failures < 2 and not rate_limited:
            return
        # A 316 on the very first failure has nothing to double yet; count
        # it as the second so it still halves the request rate rather than
        # rescheduling to the cadence it already has.
        self._reschedule(
            backoff_delay(
                self._normal_interval,
                max(self._consecutive_failures, 2),
                jitter=True,
            )
        )


def _transport_failure(err: WienerLinienApiError) -> UpdateFailed:
    """Translate a failed `/monitor` request into the UpdateFailed members see.

    The keys and placeholders are what `outage.classify` and strings.json
    read, so they stay as they were when the request was made here.
    """
    key: str
    placeholders: dict[str, str]
    match err:
        case ApiTimeoutError():
            key, placeholders = "api_timeout", {"seconds": f"{err.seconds:g}"}
        case ApiHttpError():
            key = "api_http_error"
            placeholders = {"status": str(err.status), "reason": err.reason}
        case ApiResponseShapeError():
            key = "api_invalid_response"
            placeholders = {
                "status": str(err.status),
                "error": f"expected object, got {err.got}",
            }
        case ApiPayloadError():
            key = "api_invalid_response"
            placeholders = {"status": str(err.status), "error": err.error}
        case ApiConnectionError():
            key = "api_connection_error"
            placeholders = {"error_type": err.error_type, "error": err.error}
        case _:
            return _unexpected_failure(err)
    return UpdateFailed(
        translation_domain=DOMAIN,
        translation_key=key,
        translation_placeholders=placeholders,
    )


def _unexpected_failure(err: Exception) -> UpdateFailed:
    """Wrap an unanticipated exception as a translated ``UpdateFailed``.

    The guarded callback paths still have to hand members a failure that
    carries `translation_domain` / `translation_key`, never a bare string.
    """
    return UpdateFailed(
        translation_domain=DOMAIN,
        translation_key="api_invalid_response",
        translation_placeholders={
            "status": "0",
            "error": f"{type(err).__name__}: {err}",
        },
    )
