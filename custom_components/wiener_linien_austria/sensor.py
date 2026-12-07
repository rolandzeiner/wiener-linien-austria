"""Sensor platform for Wiener Linien Austria."""

from __future__ import annotations

import logging
from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity
from homeassistant.util import dt as dt_util

from .alerts import get_alerts_for, get_escalators_for, line_names_from_keys
from .const import (
    ALERTS_SEQ_KEY,
    ATTRIBUTION,
    CONF_DIVA,
    CONF_LINES,
    CONF_RBLS,
    CONF_STOP_NAME,
    DOMAIN,
    MAX_DEPARTURES_IN_ATTRS,
)
from .coordinator import (
    MonitorData,
    WienerLinienAustriaCoordinator,
    WienerLinienConfigEntry,
)
from .route_coordinator import (
    WienerLinienRouteConfigEntry,
    WienerLinienRouteCoordinator,
    route_device_info,
    route_trip_attributes,
)
from .static import (
    canonical_line_key,
    current_catalogue,
    line_colors_for,
)

_LOGGER = logging.getLogger(__name__)

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WienerLinienConfigEntry | WienerLinienRouteConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Set up the stop sensor, or the route sensor for a route entry."""
    coordinator = entry.runtime_data
    if isinstance(coordinator, WienerLinienRouteCoordinator):
        async_add_entities([WienerLinienRouteSensor(coordinator, entry)])
        return
    async_add_entities([WienerLinienStopSensor(coordinator, entry)])


class WienerLinienStopSensor(
    CoordinatorEntity[WienerLinienAustriaCoordinator], SensorEntity
):
    """One sensor per stop. State = countdown of the next overall departure.

    Attributes carry the full departure board, grouped views (per line), and
    the CC-BY attribution string.
    """

    _attr_has_entity_name = True
    _attr_translation_key = "stop"
    _attr_attribution = ATTRIBUTION
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES

    # Excluded from the recorder: combined size at busy stops (~26 KB) trips
    # the 16 KB attribute cap, so the recorder was already refusing to store
    # them. Frontend (card, templates, /api/states) still receives them in
    # real time — only history is skipped. Mirrors the pattern used by
    # weather.forecast and other high-frequency-attribute entities.
    _unrecorded_attributes = frozenset(
        {
            "departures",
            "line_colors",
            "traffic_info",
            "elevator_info",
            "escalator_info",
            "next_by_line",
            # Static structural metadata — useful to the card live, but
            # never useful in history. On hub stops these are 30+ items
            # each and would write to the recorder on every state tick.
            "lines_at_stop",
            "tracked_lines",
            "tracked_line_keys",
            # Changes on every poll. Recorded, it made each state row carry
            # a unique attributes row (~1,400 a day per stop, 2026-11-11);
            # excluded, the rows share one. The card reads it live.
            "server_time",
            # The stop this entry is set up for. The same on every row, and
            # nothing reads it back from history. What stays recorded is
            # what happened: the state, `stale_departures`, `stale_since`
            # and `connection_lost_since`.
            "diva",
            "stop_name",
            "latitude",
            "longitude",
        }
    )
    # Measured on the live box, 2026-11-15 (five stops, 60 s polls): 1,431
    # rows a day per stop, 19 % of all state rows written there, and since
    # `server_time` left the recorder (2026-11-11) one shared attributes row
    # per stop. Between 6 % and 37 % of a stop's rows repeat the minute
    # before: `server_time` and the board moved, the countdown did not. No
    # setting here avoids those rows; a row is written whenever a live
    # attribute changes, recorded or not.

    def __init__(
        self,
        coordinator: WienerLinienAustriaCoordinator,
        entry: ConfigEntry,
    ) -> None:
        """Initialise the sensor — unique_id format is frozen."""
        super().__init__(coordinator)
        self._entry = entry
        self._attr_unique_id = f"{entry.entry_id}_stop"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            manufacturer="Wiener Linien",
            model="Abfahrtsmonitor",
            configuration_url="https://www.wienerlinien.at/",
        )

    @property
    def native_value(self) -> int | None:
        """Return the countdown of the next overall departure, or None."""
        data = self.coordinator.data
        if data is None or not data.departures:
            return None
        return data.departures[0].countdown

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """Return the departure board + grouped views + matched alerts."""
        # HA calls this property on every state read AND every attribute
        # read — a busy dashboard easily hits double-digit Hz. The cache
        # below collapses repeat builds to one per coordinator tick OR
        # alerts refresh; see WienerLinienAustriaCoordinator._attrs_cache
        # for invalidation rules.
        hass = self.hass if self.hass is not None else self.coordinator.hass
        domain_data = hass.data.get(DOMAIN, {})
        current_alerts_seq = int(domain_data.get(ALERTS_SEQ_KEY, 0))
        cached = self.coordinator.cached_attrs(current_alerts_seq)
        if cached is not None:
            return cached

        config = {**self._entry.data, **self._entry.options}
        diva = int(config[CONF_DIVA])
        stop_name = str(config.get(CONF_STOP_NAME, self._entry.title))

        data: MonitorData | None = self.coordinator.data
        departures = data.departures if data is not None else []

        # next_by_line is a tiny per-line → int map for cheap template access.
        # We deliberately don't publish a full `departures_by_line` grouping
        # because it would duplicate every departure dict under `departures`,
        # doubling attribute size and tripping the recorder's 16 KB limit at
        # busy stops. Consumers that need a grouped view can reduce over
        # `departures` themselves.
        next_by_line: dict[str, int] = {}
        for dep in departures:
            next_by_line.setdefault(dep.line, dep.countdown)

        # Match domain-wide alert caches against this entry's lines + RBLs.
        # Lines derived from CONF_LINES ("U1|H") — the user's own
        # selection, stable even when no departures are flowing right now.
        # Fall back to live departures for the "all lines" case.
        selected_line_keys = config.get(CONF_LINES) or []
        line_names = line_names_from_keys(selected_line_keys)
        if not line_names:
            line_names = {d.line for d in departures if d.line}
        rbls = {int(r) for r in config.get(CONF_RBLS) or []}

        traffic, elevator = get_alerts_for(hass, line_names, rbls)
        escalator = get_escalators_for(hass, line_names, rbls)

        # Cap the list at MAX_DEPARTURES_IN_ATTRS so busy multi-line stops
        # (e.g. Stephansplatz tracking U1/U3/U4 ≈ ~40 entries) don't pay to
        # publish rows nothing renders. NOT a recorder budget — `departures`
        # is in `_unrecorded_attributes` above; see MAX_DEPARTURES_IN_ATTRS in
        # const.py for what the cap actually bounds. The card respects its own
        # max_departures setting (≤ 20) so nothing the UI shows is lost.
        capped = [d.to_dict() for d in departures[:MAX_DEPARTURES_IN_ATTRS]]

        # Static-catalogue line list for THIS stop — every line that
        # serves the DIVA per the Wiener Linien schedule, regardless of
        # whether it has a departure inside the live `/monitor` window
        # right now. Falls back to the live-derived list when the
        # catalogue/trip-pattern index isn't loaded yet.
        lines_at_stop = self._lines_at_stop(diva)

        # GTFS-derived per-line palette, scoped to the lines this entity
        # can actually be asked to colour.
        #
        # Not the whole Wiener Linien catalogue. Measured 2026-09-09 against
        # the live feed: that is 7,242 bytes for 179 lines with bg+fg —
        # ~26% of a 27.4 KB payload at a hub stop, and byte-identical on
        # every entry, so a five-stop install pushed ~36 KB of the same
        # palette on every state write.
        #
        # The union below is the contract, and every term is load-bearing
        # — a label the cards render but this set omits gets the neutral
        # fallback instead of its GTFS colour, which is silent and looks
        # like a design choice:
        #   * lines_at_stop  — departure chips, and the editor's colour
        #                      picker (collectLinesInSelection reads it)
        #   * live departures — belt-and-braces; normally a subset of the
        #                      above, but the live feed is not bound by
        #                      the weekly catalogue
        #   * stops_ahead lines — transfer chips for lines at OTHER stops
        #   * traffic/elevator related_lines — notice badges, which name
        #                      lines that need not serve this stop at all
        #                      (plus a short notice's inferred_lines, the
        #                      badges it gets when it names none itself)
        #
        # Cross-entity reuse is the other half. The flap board and the
        # modern card's notice badges render lines from EVERY configured
        # stop off one palette, merged across entities
        # (`mergeLineColorsMaps`). Don't narrow this set without checking
        # that helper's callers.
        needed_labels: set[str] = set(lines_at_stop)
        needed_labels.update(d.line for d in departures if d.line)
        for row in capped:
            for stop in row.get("stops_ahead") or []:
                needed_labels.update(stop.get("lines") or ())
        for traffic_alert in traffic:
            needed_labels.update(traffic_alert.related_lines)
            needed_labels.update(traffic_alert.inferred_lines)
        for elevator_alert in elevator:
            needed_labels.update(elevator_alert.related_lines)
        line_colors = self._line_colors(needed_labels)

        # User-tracked subset of `lines_at_stop` — the lines selected in
        # the integration's config flow (`CONF_LINES` is a list of
        # `{line}|{direction}` keys). The three departure-board card editors prefer this
        # filtered list so the per-stop pickers don't surface lines the
        # user has explicitly opted out of, while still including ones
        # that aren't currently driving (nightlines during the day,
        # day-only lines after midnight). Empty when nothing's tracked,
        # in which case the editors fall through to `lines_at_stop`.
        # Canonicalised on the way out: a selection saved as "LB|H" is
        # published as "WLB|H", the spelling the live departures carry.
        # The cards filter `departure.line` against this list, so a legacy
        # key published verbatim silently empties the board (issue #110).
        # Stored entry data is deliberately left alone — every reader
        # canonicalises, so there is nothing to migrate and nothing to
        # break if a user downgrades.
        tracked_keys = [
            canonical_line_key(k)
            for k in (selected_line_keys or [])
            if isinstance(k, str) and k
        ]
        tracked_lines = sorted({k.split("|", 1)[0] for k in tracked_keys})

        # `attribution` lives on the entity class via `_attr_attribution`
        # (HA core renders it in the same dict) — don't duplicate here, that
        # would just add bytes to every recorder write at busy stops.
        attrs: dict[str, Any] = {
            "diva": diva,
            "stop_name": stop_name,
            "latitude": self.coordinator.latitude,
            "longitude": self.coordinator.longitude,
            "server_time": data.server_time if data is not None else None,
            # Upstream plausibility signal. `stale_departures` counts the
            # records this poll dropped because the feed stopped advancing
            # them; `stale_since` is the newest planned time among those,
            # i.e. roughly when it froze. The cards read both to explain an
            # empty board instead of mislabelling it "Betriebsschluss".
            "stale_departures": data.stale_dropped if data is not None else 0,
            "stale_since": data.stale_since if data is not None else None,
            # Our own polling has been failing, so the board below is the
            # last one that arrived. Set from the second failed poll in a
            # row; the cards say the times aren't current instead of
            # counting down a frozen board.
            "connection_lost_since": (
                lost.isoformat()
                if (lost := self.coordinator.connection_lost_since)
                else None
            ),
            "departures": capped,
            "next_by_line": next_by_line,
            "lines_at_stop": lines_at_stop,
            "tracked_lines": tracked_lines,
            "tracked_line_keys": tracked_keys,
            "line_colors": line_colors,
            "traffic_info": [t.to_dict() for t in traffic],
            "elevator_info": [e.to_dict() for e in elevator],
            "escalator_info": [e.to_dict() for e in escalator],
        }
        self.coordinator.store_attrs(attrs, current_alerts_seq)
        return attrs

    def _lines_at_stop(self, diva: int) -> list[str]:
        """Static-catalogue line list for this DIVA.

        Returns `[]` when the catalogue or trip-pattern index isn't
        loaded yet — callers (the card editor) fall through to the
        live-derived list in that case so behaviour degrades gracefully.
        """
        catalogue = current_catalogue(self.coordinator.hass)
        if catalogue is None:
            return []
        index = catalogue.trip_patterns
        if index is None:
            return []
        labels = index.lines_at_diva.get(diva)
        return list(labels) if labels else []

    def _line_colors(self, labels: set[str]) -> dict[str, dict[str, str]]:
        """Return the GTFS palette for `labels`; see `line_colors_for`.

        Refreshed colours land on the next coordinator tick, not the next
        sensor read: this runs inside `extra_state_attributes`, whose
        result is memoised on the coordinator, and
        `static.async_set_cached_catalogue` publishes a new catalogue
        without invalidating that cache. Bounded by the entry's scan
        interval — harmless for data that changes on a weeks-to-months
        cadence. See the call site for which labels have to be in
        `labels` and why.
        """
        return line_colors_for(self.coordinator.hass, labels)

    @property
    def available(self) -> bool:
        """Stay available while we have any cached data.

        HA's default `CoordinatorEntity.available` follows
        `last_update_success`, which flips to False on any single fetch
        failure. That would blank the card between polls for transient
        hiccups (one-off timeouts, brief 5xx's, momentary rate-limits).
        We relax it: as long as the coordinator has prior data from any
        past successful fetch, keep serving it. Templates can still
        detect staleness via the `server_time` attribute if they care.
        If we've never had a successful fetch and the last one failed,
        the coordinator's `data` is None and we stay unavailable — nothing
        to show.

        Before the first fetch has happened at all (after a restart the
        batch group makes it once Home Assistant has started) the sensor is
        available with no state and no `server_time`. The cards read that
        as loading, where `unavailable` would tell them the connection is
        down.

        ⚠ Trade-off — this DELIBERATELY violates HA's documented
        `available` contract: HA defines `available=False` as "this
        entity has no current valid data; templates and automations
        should treat it as unknown." With this override, templates
        using `is_state(..., 'unavailable')`, `availability_template:`,
        and automation conditions that gate on `unavailable` will
        NEVER fire on a transient outage — the entity stays
        `available=True` and the state keeps reporting the cached
        last-known value.

        Mitigation, shipped in v2.0.0: `binary_sensor.<stop>_stale`
        (device_class `problem`) carries the signal this override
        suppresses — it goes on when `last_update_success` flips False
        or when `server_time` ages past three polling intervals. Gate
        outage automations on that entity, not on this one's
        availability. `server_time` remains on this entity for
        templates that want to judge freshness themselves.

        Don't lift this override to a sibling integration without
        taking the binary_sensor with it. On its own it is a silent
        removal of the availability contract; the pair is the design.
        """
        return self.coordinator.data is not None or self.coordinator.last_update_success


class WienerLinienRouteSensor(
    CoordinatorEntity[WienerLinienRouteCoordinator], SensorEntity
):
    """One sensor per route. State = departure of the best connection ahead.

    A timestamp rather than a countdown: Home Assistant renders it as
    "in 4 minutes" on its own, automations can compare it directly, and
    the state only changes when the plan does instead of every minute.
    Uses the stock `available` contract — unlike the stop sensor there is
    no cached board worth keeping on screen through an outage, because a
    stale connection plan is actively misleading.
    """

    _attr_has_entity_name = True
    _attr_translation_key = "route"
    _attr_attribution = ATTRIBUTION
    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _unrecorded_attributes = frozenset(
        {
            "trips",
            "line_colors",
            "traffic_info",
            "elevator_info",
            "escalator_info",
            "last_connection",
            # Changes on every refresh even when the connection does not, so
            # recorded it gave each row its own attributes row (~10k in 30
            # days on the live box, 2026-11-11). Nothing reads it from history.
            "fetched_at",
            # Different for every connection, like the state it belongs to:
            # 1,114 values in 1,120 attributes rows over three days, so the
            # rows still didn't share (10,489 rows, 4.3 MB in 30 days; live
            # box, 2026-11-15). Without it they repeat per combination of
            # `active`, `duration_minutes`, `interchanges` and `risk`.
            "arrival",
            # The route as set up, the same on every row. The time window is
            # the one part of it the entity's name doesn't already give
            # away, and a history export has no use for it.
            "origin",
            "destination",
            "active_window",
            "min_transfer_minutes",
            "step_free",
        }
    )

    def __init__(
        self,
        coordinator: WienerLinienRouteCoordinator,
        entry: ConfigEntry,
    ) -> None:
        """Initialise the sensor — unique_id format is frozen."""
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry.entry_id}_route"
        self._attr_device_info = route_device_info(entry)

    @property
    def native_value(self) -> datetime | None:
        """Departure of the best connection still ahead, or None without one."""
        data = self.coordinator.data
        best = data.next_trip(dt_util.utcnow()) if data is not None else None
        return best.departure if best is not None else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        """The ranked connections, their line colours and matching alerts."""
        coordinator = self.coordinator
        data = coordinator.data
        trips = data.trips if data is not None else []
        best = data.next_trip(dt_util.utcnow()) if data is not None else None
        return {
            "origin": coordinator.origin_name,
            "destination": coordinator.destination_name,
            # True until the first refresh says otherwise. With `fetched_at`
            # still None the route card reads it as loading; a bool either
            # way, since that is how the cards recognise a route sensor.
            "active": data.active if data is not None else True,
            "active_window": coordinator.active_window,
            "fetched_at": (
                data.fetched_at.isoformat()
                if data is not None and data.fetched_at is not None
                else None
            ),
            "arrival": best.arrival.isoformat() if best and best.arrival else None,
            "duration_minutes": best.duration_minutes if best else None,
            "interchanges": best.interchanges if best else None,
            "risk": best.risk if best else None,
            "min_transfer_minutes": coordinator.options.min_transfer_minutes,
            "step_free": coordinator.options.step_free,
            "last_connection": (
                data.last_connection.to_dict()
                if data is not None and data.last_connection is not None
                else None
            ),
            **route_trip_attributes(coordinator.hass, trips),
        }
