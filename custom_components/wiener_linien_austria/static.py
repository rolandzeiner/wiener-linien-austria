"""Static OGD data: stop catalogue, DIVA → RBL mapping, and line trip patterns.

Wiener Linien publishes a handful of CSVs at the same base URL as the realtime
API. We use five of them:

- `haltestellen.csv`     — one row per station (DIVA, name, coordinates).
- `haltepunkte.csv`      — one row per physical platform (RBL = StopID, parent
  DIVA, coordinates). Bridges stop names to the RBL list the monitor endpoint
  needs. Both files are corrected by `stop_corrections` as they load.
- `linien.csv`           — line catalogue (LineID → "U1", MeansOfTransport).
  Resolves the live `/monitor` line label to the numeric LineID used in the
  trip-pattern CSV, and exposes the canonical vehicle type per line.
- `fahrwegverlaeufe.csv` — ordered RBL sequence per (LineID, PatternID,
  Direction). Powers the per-departure "stops ahead" enrichment.
- `gtfs/routes.txt`      — GTFS route table: `route_color` / `route_text_color`
  per line label. Drives the cards' per-line palette; the only one of the five
  published under `doku/ogd/gtfs/`.

The catalogue is stable for days/weeks at a time so we fetch it once, cache it
on disk via `homeassistant.helpers.storage.Store`, and refresh weekly.

The refresh takes the domain-wide cooldown once for the whole five-file burst
(see `_fetch_and_build`), so a weekly background refresh cannot land on top of
a `/monitor` tick. It does not take the cooldown per file — that would trade a
one-off 15 s wait for a 75 s serialised drain, which is worse for both us and
the upstream.
"""

from __future__ import annotations

import asyncio
import csv
import io
import json
import logging
import re
from collections.abc import Collection, Iterable, Mapping, Sequence
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from itertools import pairwise
from typing import Any, Final, NamedTuple

import aiohttp
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .api import STATIC_FILES, WienerLinienApiError, get_text
from .const import (
    DOMAIN,
    ENTRY_COUNT_KEY,
    GTFS_LINE_LABEL_ALIASES,
    LEGACY_LINE_LABELS,
    LINE_TYPE_BUS_DAY,
    LINE_TYPE_BUS_NIGHT,
    LINE_TYPE_METRO,
    LINE_TYPE_TRAM,
    MAX_STOPS_AHEAD,
    OPERATOR_STOP_NAMES,
    REALTIME_LINE_LABELS,
    S_BAHN_COLORS,
    S_BAHN_DEFAULT_COLOR,
    S_BAHN_TEXT_COLOR,
    STATIC_CACHE_REFRESH_HOURS,
    USER_AGENT,
)
from .rate_limit import async_enforce_domain_cooldown
from .s_bahn_network import merge_transfer_lines
from .stop_corrections import STOP_NAME_FIXES, STOP_POSITION_FIXES, STOP_SPLITS

_LOGGER = logging.getLogger(__name__)

STATIC_TIMEOUT_SECONDS: Final = 30

# Natural-numeric sort for line labels, applied to lines_at_diva. The
# user-visible order should be ascending (so "2" < "10" < "13A" < "71"
# < "D" < "U1" < "U6") with nightlines (N + digit) pushed to the end —
# regardless of nightline service hours, the daytime view should not
# interleave N-lines with regular ones, and the +N reveal at hub stops
# reads more naturally when N66 sits after the trams.
_LINE_LEADING_DIGITS_RE = re.compile(r"^(\d+)?(.*)$")
_LINE_BUS_DAY_RE = re.compile(r"^\d+[A-Z]+$")
_LINE_SORT_LETTER_TIE = 10**9  # sentinel: letter-only labels rank after numerics

# Mode-of-transport sort tiers — applied first so the lines_at_diva
# changeover chips group by colour-coded mode (Metro → Tram → Badner Bahn
# → Bus → Nightline) rather than interleaving every mode by number alone.
# Matches the GTFS palette tiers the cards render.
#
# linien.csv tags the Badner Bahn (LineID 399) "ptTramWLB", not "ptTram".
# Without its own tier it took the unknown sentinel and sorted after the
# nightlines on the stops-ahead chips.
_MOT_SORT_RANK: dict[str, int] = {
    LINE_TYPE_METRO: 0,
    LINE_TYPE_TRAM: 1,
    "ptTramWLB": 2,
    LINE_TYPE_BUS_DAY: 3,
    LINE_TYPE_BUS_NIGHT: 4,
}
# Sentinel for unknown MoT values — derived from the table size so it
# always ranks AFTER every defined tier, even if Wiener Linien adds a
# fifth (tourist trains have been mentioned in past releases) and the
# table grows. Hard-coded `99` would collide if we expanded past it.
_MOT_SORT_UNKNOWN = len(_MOT_SORT_RANK)


def _heuristic_mot(label: str) -> str | None:
    """Best-effort MoT inference from label format alone.

    Used when no MoT lookup table is available (e.g. legacy cache entries
    that round-tripped through `_trip_patterns_from_store` before the
    table was built). Wiener Linien label conventions:
      - `U` + digit → Metro
      - `N` + digit → Nightline bus
      - digits + letter suffix (`7A`, `13A`) → city bus
      - everything else (digits-only, single letter, the Badner Bahn's `WLB`) → tram

    Wiener Linien data is always uppercase, but the heuristic normalises
    via `.upper()` so every branch uses the same case-folding rule —
    keeps the rule applicable to user input or future schema surprises
    without one branch silently disagreeing with the others.

    Returns None only on empty input.
    """
    if not label:
        return None
    upper = label.upper()
    head = upper[0]
    if len(upper) >= 2 and head == "U" and upper[1].isdigit():
        return LINE_TYPE_METRO
    if len(upper) >= 2 and head == "N" and upper[1].isdigit():
        return LINE_TYPE_BUS_NIGHT
    if _LINE_BUS_DAY_RE.match(upper):
        return LINE_TYPE_BUS_DAY
    return LINE_TYPE_TRAM


def _line_sort_key(label: str, mot: str | None = None) -> tuple[int, int, str]:
    """Return a sort key for a Wiener Linien line label.

    mot_rank — mode of transport (Metro → Tram → BusCity → BusNight →
    unknown), so the per-stop changeover chips group by colour-coded mode.
    Falls back to `_heuristic_mot` when no authoritative lookup is given.
    numeric  — leading-digit integer (so "2" < "10" < "13A"); letter-only
    labels take the sentinel and sort alphabetically among themselves.
    rest     — full remaining label so "13A" < "13B".
    """
    resolved_mot = mot or _heuristic_mot(label)
    mot_rank = (
        _MOT_SORT_RANK.get(resolved_mot, _MOT_SORT_UNKNOWN)
        if resolved_mot
        else _MOT_SORT_UNKNOWN
    )
    # Strip the mode-letter prefix from the body so within-mode sort is
    # purely numeric: "U1" / "U6" sort by 1 / 6, not as letter-only.
    body = (
        label[1:] if resolved_mot in (LINE_TYPE_METRO, LINE_TYPE_BUS_NIGHT) else label
    )
    match = _LINE_LEADING_DIGITS_RE.match(body)
    if match is None:  # never happens — re matches empty string too
        return (mot_rank, _LINE_SORT_LETTER_TIE, body)
    digits, rest = match.group(1), match.group(2)
    numeric = int(digits) if digits else _LINE_SORT_LETTER_TIE
    return (mot_rank, numeric, rest)


def _sort_line_labels(
    labels: Iterable[str],
    mot_by_label: dict[str, str] | None = None,
) -> tuple[str, ...]:
    """Return labels grouped by mode of transport, then numerically.

    When `mot_by_label` is supplied, uses the authoritative MoT for each
    label; otherwise falls back to a label-format heuristic that handles
    the four standard Wiener Linien conventions (U-Bahn, tram, city bus,
    nightline). Both paths produce the same final ordering for the
    standard label formats.
    """
    if mot_by_label:
        return tuple(
            sorted(
                labels,
                key=lambda label: _line_sort_key(label, mot_by_label.get(label)),
            )
        )
    return tuple(sorted(labels, key=_line_sort_key))


STORE_VERSION = 1
STORE_KEY = f"{DOMAIN}_static"

# hass.data key for the shared catalogue (or in-flight load task). A
# multi-entry user pays the static-fetch cost once per HA session.
# Exported so coordinator / sensor / diagnostics agree on the name —
# a typo in any caller would silently break catalogue lookup on that
# one path only.
CATALOGUE_KEY = "static_catalogue"
# hass.data key for the background catalogue-refresh task spawned when an
# older cache predates trip-patterns / colours / etc. Stored so the last-
# entry unload cleanup can cancel an in-flight task — without that, the
# task could complete after teardown and re-poison hass.data[DOMAIN] via
# `async_set_cached_catalogue`.
BACKGROUND_REFRESH_TASK_KEY = "static_bg_refresh_task"


@dataclass(slots=True)
class Station:
    """One Wiener Linien station (DIVA) with its RBL platforms."""

    diva: int
    name: str
    municipality: str
    longitude: float
    latitude: float
    rbls: list[int] = field(default_factory=list)


@dataclass(slots=True, frozen=True)
class TripPattern:
    """One ordered route variant: line + direction + RBL sequence.

    `stops` is a tuple of RBLs in the order the vehicle visits them. Direction
    is the numeric value Wiener Linien uses in the OGD CSVs (1 or 2) — we keep
    it as-is for diagnostics; matching itself uses RBL containment + terminus
    string, not the direction code, which sidesteps any ambiguity around how
    `/monitor`'s "H"/"R" maps to the CSV's 1/2.
    """

    line_id: int
    pattern_id: int
    direction: int
    stops: tuple[int, ...]


@dataclass(slots=True)
class TripPatternIndex:
    """Compact index over `fahrwegverlaeufe` + `linien` + GTFS `routes.txt`.

    `patterns_by_line` keys patterns by LineID; the inner list holds every
    PatternID variant (both directions, branching termini, short turns).
    `lines_by_label` resolves the live `/monitor` `line.name` ("U1") to its
    LineID. `means_by_line` carries the authoritative MeansOfTransport per
    line for diagnostics consumers.
    `lines_at_diva` powers the per-stop changeover badges: for every
    DIVA, the sorted set of line labels (e.g. "U1", "13A", "71") of every
    line whose schedule passes through that station. Built at parse time
    by walking every pattern's RBLs, resolving each to its corrected stop
    (`_correct_stops`; redone on a cache load for stops whose platforms
    moved), and aggregating the line labels.
    `colors_by_line` / `text_colors_by_line` map a line label ("U1") to its
    Wiener-Linien-published `route_color` / `route_text_color` as 6-digit
    uppercase hex (no `#`). Sourced from GTFS `routes.txt`. Empty when the
    routes file hasn't been fetched yet (cache predates the feature, or
    fetch failed) — the card falls through to its built-in fallbacks.
    """

    patterns_by_line: dict[int, list[TripPattern]] = field(default_factory=dict)
    lines_by_label: dict[str, int] = field(default_factory=dict)
    means_by_line: dict[int, str] = field(default_factory=dict)
    lines_at_diva: dict[int, tuple[str, ...]] = field(default_factory=dict)
    colors_by_line: dict[str, str] = field(default_factory=dict)
    text_colors_by_line: dict[str, str] = field(default_factory=dict)
    # Reverse of `lines_by_label`. Built lazily in `__post_init__` —
    # callers that need to resolve a LineID back to a label (the
    # stops_ahead matcher does this once per departure row) get O(1)
    # instead of an O(N) iteration over `lines_by_label.items()`.
    label_for_line: dict[int, str] = field(default_factory=dict, repr=False)
    # RBL → labels of every line whose schedule calls at that platform, plus
    # the label → MoT map used to sort them. Built lazily by `lines_at_rbls`:
    # most loads never need them (notices, the line picker and a cache that
    # still needs corrections do), so building on every construction would tax
    # each store load for nothing. Not persisted — both derive from the fields
    # above.
    _labels_by_rbl: dict[int, frozenset[str]] | None = field(
        default=None, repr=False, compare=False
    )
    _label_mot: dict[str, str] = field(default_factory=dict, repr=False, compare=False)

    def __post_init__(self) -> None:
        """Build the LineID→label reverse index at construction.

        Rebuilt unconditionally — the cost is microseconds even on the
        full Wiener Linien catalogue, and rebuilding always means the
        index can't drift away from `lines_by_label` if a future caller
        constructs an instance with a stale or empty reverse map.
        """
        self.label_for_line = {v: k for k, v in self.lines_by_label.items()}

    @property
    def line_count(self) -> int:
        """Number of distinct LineIDs in the index."""
        return len(self.lines_by_label)

    @property
    def pattern_count(self) -> int:
        """Total number of TripPattern variants across all lines."""
        return sum(len(v) for v in self.patterns_by_line.values())

    def lines_at_rbls(self, rbls: Iterable[int]) -> tuple[str, ...] | None:
        """Labels of every line whose schedule calls at any of `rbls`.

        The platform-level counterpart to `lines_at_diva`. A hub DIVA holds
        U-Bahn, tram and bus platforms alike, and a stop-display notice names
        platforms, not lines — Westbahnhof's RBL 464 is a Gürtel tram
        platform no U3 train ever calls at. Sorted like `lines_at_diva`.

        Returns None when none of `rbls` appears in any pattern: "the
        schedule doesn't know this platform" is not "no line calls here".
        """
        by_rbl = self._ensure_labels_by_rbl()
        known = False
        labels: set[str] = set()
        for rbl in rbls:
            hit = by_rbl.get(rbl)
            if hit is not None:
                known = True
                labels.update(hit)
        if not known:
            return None
        return _sort_line_labels(labels, self._label_mot)

    def _ensure_labels_by_rbl(self) -> dict[int, frozenset[str]]:
        """Build the RBL → labels index on first use."""
        if self._labels_by_rbl is not None:
            return self._labels_by_rbl
        by_rbl: dict[int, set[str]] = {}
        for line_id, patterns in self.patterns_by_line.items():
            label = self.label_for_line.get(line_id)
            if not label:
                continue
            for pattern in patterns:
                for rbl in pattern.stops:
                    by_rbl.setdefault(rbl, set()).add(label)
        built = {rbl: frozenset(labels) for rbl, labels in by_rbl.items()}
        self._label_mot = _mot_by_label(self.lines_by_label, self.means_by_line)
        self._labels_by_rbl = built
        return built


@dataclass(slots=True)
class StaticCatalogue:
    """In-memory catalogue of Wiener Linien stops and (optionally) trip patterns.

    `stations_by_diva` maps DIVA → Station (with its rbls populated).
    `last_fetched` is the UTC timestamp of the successful fetch that built it.
    `trip_patterns` is None on caches written before v1.4 (the field was
    introduced additively); the next refresh fills it in.

    Old Store payloads may carry a `validators` key; it is ignored on read.
    """

    stations_by_diva: dict[int, Station]
    last_fetched: str  # ISO 8601 UTC
    trip_patterns: TripPatternIndex | None = None
    # Reverse index: RBL → (DIVA, stop label, see `stop_label`). Built eagerly in
    # `__post_init__` so concurrent first-access from two coroutines
    # can't both trigger a rebuild (lazy initialisation was a benign
    # but wasteful race). Survives every poll and only rebuilds when a
    # new catalogue is fetched (which replaces the whole instance).
    # Tens of thousands of `_diva_for_rbl` / `_trail_name_for_rbl`
    # calls per coordinator tick collapse to dict lookups.
    _rbl_index: dict[int, tuple[int, str]] = field(
        default_factory=dict, repr=False, compare=False
    )
    _labels: dict[int, str] = field(default_factory=dict, repr=False, compare=False)

    def __post_init__(self) -> None:
        """Build the stop labels and the RBL→(DIVA, label) index once."""
        if not self._labels:
            self._labels = _stop_labels(self.stations_by_diva)
        if not self._rbl_index:
            self._rbl_index = {
                rbl: (diva, self._labels[diva])
                for diva, station in self.stations_by_diva.items()
                for rbl in station.rbls
            }

    def stop_label(self, diva: int) -> str | None:
        """A stop's name as trails, travel times and notices print it.

        The station name, with its town in front where stops outside
        Vienna share a name: the Badner Bahn passes four stations called
        just "Lokalbahn" in the open data (Neu-Guntramsdorf, Guntramsdorf,
        Möllersdorf, Traiskirchen) and two called "Bahnhof", and the
        timetable names them "Traiskirchen Lokalbahn" and "Wiener
        Neudorf". The stop picker and entity names keep `Station.name`.
        """
        label = self._labels.get(diva)
        if label is None and (station := self.stations_by_diva.get(diva)):
            return station.name
        return label

    def search(self, query: str, limit: int = 20) -> list[Station]:
        """Return trackable stations whose name contains the query.

        Case-insensitive. A stop without platforms is never offered: it has
        nothing to track, and a merged stop stays in the list without any,
        often under the name of the stop it joined.
        """
        needle = query.strip().casefold()
        if not needle:
            return []
        results = [
            s
            for s in self.stations_by_diva.values()
            if s.rbls and needle in s.name.casefold()
        ]
        # Prefer name-starts-with matches, then lexicographic.
        results.sort(key=lambda s: (not s.name.casefold().startswith(needle), s.name))
        return results[:limit]

    def index_by_rbl(self) -> dict[int, tuple[int, str]]:
        """Return the eager RBL → (DIVA, stop label) reverse index."""
        return self._rbl_index


def trail_name(
    catalogue: StaticCatalogue, line_id: int | None, diva: int
) -> str | None:
    """A stop's name on a trail of the line `line_id`.

    The operator's own where it isn't Wiener Linien (`OPERATOR_STOP_NAMES`:
    the Badner Bahn's "Schedifkaplatz", "Tribuswinkel Josefsthal"), else
    the stop label. Trails, travel times and skipped stations all name a
    stop through this, so the card can join them by name.
    """
    if line_id is not None:
        own = OPERATOR_STOP_NAMES.get(line_id, {}).get(diva)
        if own is not None:
            return own
    return catalogue.stop_label(diva)


def _trail_name_for_rbl(
    catalogue: StaticCatalogue, line_id: int | None, rbl: int
) -> str | None:
    diva = _diva_for_rbl(catalogue, rbl)
    return trail_name(catalogue, line_id, diva) if diva is not None else None


def _stop_labels(stations: Mapping[int, Station]) -> dict[int, str]:
    """DIVA → `StaticCatalogue.stop_label`."""
    uses: dict[str, int] = {}
    for station in stations.values():
        uses[station.name] = uses.get(station.name, 0) + 1
    labels: dict[int, str] = {}
    for diva, station in stations.items():
        town = station.municipality
        shared = uses[station.name] > 1
        if (
            shared
            and town
            and town != "Wien"
            and town.casefold() not in station.name.casefold()
        ):
            labels[diva] = f"{town} {station.name}"
        else:
            labels[diva] = station.name
    return labels


# What `async_get_catalogue` can raise when neither the cache nor the network
# can produce a catalogue: a download timeout or transport error, a malformed
# CSV (KeyError / TypeError / ValueError), or the RuntimeError the loader
# raises when both sources are out. Coordinators that treat the catalogue as
# optional catch exactly this set, so a new failure mode is added here once.
CATALOGUE_LOAD_ERRORS: tuple[type[Exception], ...] = (
    WienerLinienApiError,
    KeyError,
    TypeError,
    ValueError,
    RuntimeError,
)


async def async_get_catalogue(hass: HomeAssistant) -> StaticCatalogue:
    """Return a process-wide memoized catalogue, sharing across all callers.

    The first caller triggers the actual `async_load_catalogue` and stores
    the in-flight Task in `hass.data[DOMAIN]`. Concurrent callers (the
    config flow, every coordinator's `async_setup`, the periodic refresh)
    await the same Task and pay zero additional download cost. Once the
    Task resolves, the StaticCatalogue replaces it in domain_data so
    subsequent calls are O(1).

    This is the entry point coordinators / config-flow should use; the
    underlying `async_load_catalogue` stays public for the periodic
    refresher and tests that exercise the load path directly.
    """
    domain_data = hass.data.setdefault(DOMAIN, {})
    cached = domain_data.get(CATALOGUE_KEY)
    if isinstance(cached, StaticCatalogue):
        return cached
    if isinstance(cached, asyncio.Task):
        # already loading — await the in-flight task
        result: StaticCatalogue = await cached
        return result

    # `hass.async_create_background_task` over raw `asyncio.create_task`
    # so HA's task tracker sees this as a domain task — auto-cancelled
    # on HA shutdown, surfaced in the developer-tools task list under
    # the supplied name. The task is awaited inline (concurrent callers
    # find it via `domain_data[CATALOGUE_KEY]` and await the same one),
    # so the "background" label is about lifecycle ownership, not
    # fire-and-forget semantics.
    task: asyncio.Task[StaticCatalogue] = hass.async_create_background_task(
        async_load_catalogue(hass),
        name=f"{DOMAIN}_load_catalogue",
    )
    domain_data[CATALOGUE_KEY] = task
    try:
        catalogue = await task
    except BaseException:
        # Drop the failed task so the next caller retries from scratch.
        domain_data.pop(CATALOGUE_KEY, None)
        raise
    domain_data[CATALOGUE_KEY] = catalogue
    return catalogue


def async_set_cached_catalogue(hass: HomeAssistant, catalogue: StaticCatalogue) -> None:
    """Replace the shared catalogue ref (called by the periodic refresher).

    Every reader looks the ref up on use (coordinators, sensors, live.py,
    the config flow), so the refreshed data is picked up without a reload.
    The exception is a stop's coordinates, which its coordinator captures
    at setup.

    No-op when the integration has been torn down (no entries left). A
    background refresh task spawned earlier may otherwise complete
    after `async_unload_entry` ran and re-poison `hass.data[DOMAIN]`
    with a catalogue we just deliberately dropped; see `domain_is_live`.
    """
    if not domain_is_live(hass):
        return
    hass.data[DOMAIN][CATALOGUE_KEY] = catalogue


@callback
def domain_is_live(hass: HomeAssistant) -> bool:
    """True while at least one config entry of this integration is loaded.

    The guard for background work that finishes after an unload: a task
    must not write into `hass.data[DOMAIN]` once the last entry is gone, or
    it re-creates state the teardown just dropped. Checks the *value* of
    `ENTRY_COUNT_KEY`, not just its presence — last-unload sets it to 0
    (rather than popping it) so a presence-only check would silently let
    the race through.
    """
    domain_data = hass.data.get(DOMAIN)
    return bool(domain_data and domain_data.get(ENTRY_COUNT_KEY))


@callback
def current_catalogue(hass: HomeAssistant) -> StaticCatalogue | None:
    """The loaded stop catalogue, or None while it's still loading.

    The slot may hold a resolved `StaticCatalogue`, an `asyncio.Task` (still
    loading on a fresh start), or nothing (no load triggered yet). Only the
    resolved form is useful to readers; the others come back as None, and
    each caller degrades on its own terms (the parser skips stops_ahead, the
    sensor falls back to live-derived lines).
    """
    catalogue = hass.data.get(DOMAIN, {}).get(CATALOGUE_KEY)
    return catalogue if isinstance(catalogue, StaticCatalogue) else None


def catalogue_is_stale(catalogue: StaticCatalogue | None, now: datetime) -> bool:
    """Whether the catalogue is due for its weekly refetch.

    Judged by `last_fetched`, so the week runs from the last download and a
    restart doesn't reset it. No catalogue at all (the load at startup
    failed, or isn't through yet) is due, and so is one whose `last_fetched`
    can't be read.
    """
    if catalogue is None:
        return True
    fetched = dt_util.parse_datetime(catalogue.last_fetched)
    if fetched is None:
        return True
    if fetched.tzinfo is None:
        fetched = fetched.replace(tzinfo=UTC)
    return now - fetched >= timedelta(hours=STATIC_CACHE_REFRESH_HOURS)


def canonical_line_label(label: str) -> str:
    """Map a line label onto the spelling the realtime feed uses.

    `linien.csv` and `/monitor` disagree on a couple of lines (the Badner
    Bahn is "LB" in the catalogue and "WLB" on every departure). The
    catalogue itself is normalised at parse time, so this exists for the
    values that were written down *before* that happened — saved
    `CONF_LINES` selections, and everything derived from them. Anything
    already canonical, or not in the table, passes through unchanged.
    """
    return LEGACY_LINE_LABELS.get(label, label)


def canonical_line_key(key: str) -> str:
    """`canonical_line_label` applied to a `{line}|{direction}` key.

    Keys with no pipe are returned as-is — they are malformed and would
    never match a live row anyway, so this is not the place to reject them.
    """
    label, sep, rest = key.partition("|")
    canonical = LEGACY_LINE_LABELS.get(label)
    return key if canonical is None else f"{canonical}{sep}{rest}"


def _has_stale_line_labels(index: TripPatternIndex) -> bool:
    """True when a cached index still spells a line the way linien.csv does.

    Compares the cache's own label for each aliased `LineID` against
    `REALTIME_LINE_LABELS`. A cache written before the table existed keeps
    "LB" for LineID 399 and answers True; one written after keeps "WLB"
    and answers False. Lines the cache doesn't know are ignored — an
    absent LineID is not a stale label.
    """
    return any(
        index.label_for_line.get(line_id) == legacy
        for line_id, (legacy, _live) in REALTIME_LINE_LABELS.items()
    )


async def async_load_catalogue(hass: HomeAssistant) -> StaticCatalogue:
    """Return the current static catalogue, loading from cache or network.

    If both cache and network are unavailable, raises RuntimeError.

    When the cache predates the additive `trip_patterns` field,
    schedules a *background* refetch and returns the stale cache
    immediately so coordinator setup never blocks on the multi-MB
    fahrwegverlaeufe.csv download. The background task updates the
    shared catalogue ref via `async_set_cached_catalogue` when it
    completes; running coordinators that read the ref live (rather than
    capturing it once at setup) pick up the refreshed data without a
    restart.
    """
    store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, STORE_KEY)
    # Store.async_load is normally exception-safe (returns None on missing
    # file), but partial / truncated / disk-error states can surface
    # OSError or JSONDecodeError. Treat any read failure as "no cache"
    # and fall through to the fresh fetch below — the in-memory catalogue
    # is fine without persistence.
    try:
        cached = await store.async_load()
    except (OSError, json.JSONDecodeError) as err:
        _LOGGER.warning(
            "Failed to read static cache (%s); refetching from upstream",
            err,
        )
        cached = None
    if cached:
        try:
            catalogue = _catalogue_from_store(cached)
        except (KeyError, ValueError, TypeError) as err:
            _LOGGER.warning(
                "Ignoring corrupt static cache (%s); refetching from upstream",
                err,
            )
        else:
            # First-match tells. Each tuple is (predicate, reason); the
            # first predicate that returns True wins. Adding a new
            # migration trigger means appending one tuple — no risk of
            # forgetting to update the elif chain.
            tp = catalogue.trip_patterns
            migration_tells: tuple[tuple[bool, str], ...] = (
                (tp is None, "predates trip_patterns"),
                # Older cache wrote trip_patterns without the
                # lines_at_diva index.
                (
                    tp is not None and not tp.lines_at_diva,
                    "missing lines_at_diva index",
                ),
                # Cache predates GTFS routes.txt — refresh so the card
                # isn't stuck on the fallback palette until the next
                # weekly tick.
                (tp is not None and not tp.colors_by_line, "missing route colours"),
                # Cache predates `REALTIME_LINE_LABELS` (or the table has
                # grown since it was written), so it still carries the
                # linien.csv spelling for a line the realtime feed names
                # differently. Left alone, the picker keeps offering "LB"
                # while every departure says "WLB".
                (
                    tp is not None and _has_stale_line_labels(tp),
                    "line labels predate the realtime alias table",
                ),
            )
            needs_refresh_reason = next(
                (reason for cond, reason in migration_tells if cond),
                None,
            )
            if needs_refresh_reason is not None:
                domain_data = hass.data.setdefault(DOMAIN, {})
                existing = domain_data.get(BACKGROUND_REFRESH_TASK_KEY)
                if isinstance(existing, asyncio.Task) and not existing.done():
                    # A migration is already in flight — don't queue a
                    # second one. The first will finish and update the
                    # shared catalogue ref.
                    return catalogue
                _LOGGER.warning(
                    "Static cache %s; scheduling background refresh",
                    needs_refresh_reason,
                )
                task = hass.async_create_background_task(
                    _async_background_refresh(hass, prior=catalogue, store=store),
                    name=f"{DOMAIN}_trip_patterns_migration",
                )
                domain_data[BACKGROUND_REFRESH_TASK_KEY] = task
                # Self-clear the slot when the task finishes so a future
                # refresh can be scheduled. Cancellation also fires this
                # callback (asyncio guarantees done-callbacks on cancel),
                # which keeps the slot tidy after unload.
                bound_domain_data = domain_data

                def _clear_bg_task_slot(
                    _t: asyncio.Future[None],
                    dd: dict[str, Any] = bound_domain_data,
                ) -> None:
                    dd.pop(BACKGROUND_REFRESH_TASK_KEY, None)

                task.add_done_callback(_clear_bg_task_slot)
            return catalogue

    catalogue = await _fetch_and_build(hass, prior=None)
    # Best-effort persistence — a disk-full / read-only-FS error must
    # not crash the integration setup; the in-memory catalogue is fine
    # without a Store write, and the next refresh will retry.
    try:
        await store.async_save(_catalogue_to_store(catalogue))
    except OSError as err:
        _LOGGER.warning(
            "Failed to persist static cache (%s); catalogue is in-memory only",
            err,
        )
    return catalogue


async def _async_background_refresh(
    hass: HomeAssistant,
    prior: StaticCatalogue,
    store: Store[dict[str, Any]],
) -> None:
    """Background-task helper: refresh + persist + publish the catalogue.

    Catches every refresh failure mode (network, timeout, parse) and logs
    at WARNING; cancellation propagates untouched, so an HA shutdown
    landing mid-fetch is honoured. On success, writes the new payload to
    Store and swaps the shared catalogue ref so coordinators that read it
    live see the refreshed data on their next parse. See the lost-update
    guard below for what it declines to publish.
    """
    try:
        refreshed = await _fetch_and_build(hass, prior=prior)
    except asyncio.CancelledError:
        # HA stopping or task explicitly cancelled — don't log noisily.
        raise
    except Exception as err:  # noqa: BLE001 — background task safety net
        # Network, parse, schema-surprise — none should crash the
        # integration. Log + retry on the next weekly tick.
        _LOGGER.warning(
            "Background refresh failed (%s: %s); will retry on the next weekly tick",
            type(err).__name__,
            err,
        )
        return
    # Lost-update guard: this background fetch started from `prior`, but
    # the weekly `async_refresh_catalogue` may have fetched and published
    # a newer catalogue while we were downloading. Publishing `refreshed`
    # (built from the older `prior`) would clobber that fresher data, so
    # skip the write if a catalogue newer than `prior` is already current.
    # `last_fetched` is a fixed-width ISO 8601 UTC string, so a lexical
    # comparison is a chronological one.
    domain_data = hass.data.get(DOMAIN)
    current = domain_data.get(CATALOGUE_KEY) if domain_data else None
    if (
        isinstance(current, StaticCatalogue)
        and current.last_fetched > prior.last_fetched
    ):
        _LOGGER.warning(
            "Background refresh superseded by a newer catalogue "
            "(current %s newer than spawn-time %s); discarding result",
            current.last_fetched,
            prior.last_fetched,
        )
        return
    try:
        await store.async_save(_catalogue_to_store(refreshed))
    except OSError as err:
        _LOGGER.warning(
            "Failed to persist refreshed static cache (%s); in-memory only",
            err,
        )
    async_set_cached_catalogue(hass, refreshed)
    if refreshed.trip_patterns is not None:
        _LOGGER.warning(
            "Trip-pattern refresh complete: %d lines, %d patterns",
            refreshed.trip_patterns.line_count,
            refreshed.trip_patterns.pattern_count,
        )


async def async_refresh_catalogue(hass: HomeAssistant) -> StaticCatalogue | None:
    """Best-effort refresh: on network failure, keep the existing cache.

    Returns the new catalogue on success, None on failure.
    """
    store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, STORE_KEY)
    try:
        cached_payload = await store.async_load()
    except (OSError, json.JSONDecodeError) as err:
        _LOGGER.warning(
            "Failed to read static cache for refresh (%s); starting from scratch",
            err,
        )
        cached_payload = None
    prior: StaticCatalogue | None = None
    if cached_payload:
        try:
            prior = _catalogue_from_store(cached_payload)
        except (KeyError, ValueError, TypeError):
            prior = None

    try:
        catalogue = await _fetch_and_build(hass, prior=prior)
    except (WienerLinienApiError, ValueError) as err:
        _LOGGER.warning("Static catalogue refresh failed, keeping cache: %s", err)
        return None

    # Every refresh now rewrites the Store. There is no unchanged fast path
    # to skip it: the upstream never answers 304, so `_fetch_and_build`
    # always returns a freshly parsed catalogue. The write is one file per
    # week, so buying a skip with a content hash isn't worth the branch.
    try:
        await store.async_save(_catalogue_to_store(catalogue))
    except OSError as err:
        _LOGGER.warning(
            "Failed to persist refreshed static cache (%s); in-memory only",
            err,
        )
    return catalogue


async def _fetch_and_build(
    hass: HomeAssistant, prior: StaticCatalogue | None
) -> StaticCatalogue:
    """Download the five OGD static files, merge into a StaticCatalogue.

    The trip-pattern CSV pair (linien + fahrwegverlaeufe) and the GTFS colour
    table are fail-soft: if a download throws, the corresponding index from
    `prior` is preserved and stations/RBLs still refresh.

    Every refresh downloads full bodies. There is no conditional-GET path:
    the upstream never answers 304, and its `Last-Modified` is synthetic and
    rounded to the hour, so it could not gate a weekly refresh even if the
    validators were honoured. `api.py` records the measurements.

    Weekly cost, measured 2026-09-07: fahrwegverlaeufe 1,498,715 B +
    haltepunkte 337,502 + haltestellen 127,010 + routes.txt 10,207 on the
    wire (73,622 raw — the only one of the five the origin gzips) + linien
    4,990, so ~1.89 MB. For scale that is ~7% of one week of `/monitor`
    polling at the default 60 s cadence, which is why this refresh is not
    where the bytes are. (That ratio predates route leases, which add stops
    to the `/monitor` request, so today's share is if anything smaller.)
    """
    session = async_get_clientsession(hass)
    timeout = STATIC_TIMEOUT_SECONDS

    # One cooldown slot for the whole burst, not one per file. The five
    # downloads then run concurrently inside it: taking the lock per file
    # would serialise them into 5 x DOMAIN_COOLDOWN_SECONDS of held lock
    # once a week, stalling every `/monitor` tick behind a background
    # refresh that is explicitly allowed to fail soft. Taking it once keeps
    # the burst from landing on top of a monitor tick, which is the part
    # that actually matters to the upstream.
    await async_enforce_domain_cooldown(hass)

    (
        halte_text,
        punkte_text,
        linien_result,
        fahr_result,
        routes_result,
    ) = await asyncio.gather(
        _download_text(session, STATIC_FILES["haltestellen"], timeout),
        _download_text(session, STATIC_FILES["haltepunkte"], timeout),
        _download_or_fail_soft(session, STATIC_FILES["linien"], timeout),
        _download_or_fail_soft(session, STATIC_FILES["fahrwegverlaeufe"], timeout),
        _download_or_fail_soft(session, STATIC_FILES["routes"], timeout),
    )

    linien_text, linien_failed = linien_result
    fahr_text, fahr_failed = fahr_result
    routes_text, routes_failed = routes_result

    # One executor hop for the whole parse block, not one per parser.
    # Measured against live upstream data on Apple silicon: haltestellen
    # 3.9 ms + haltepunkte 7.5 ms + trip patterns 123.9 ms + route colours
    # 1.6 ms = ~137 ms, which projects to roughly 0.5-0.9 s on a Pi 4 —
    # well past the point HA starts complaining about a blocked event loop,
    # on first setup (where the user is watching a config-flow spinner) and
    # again on every weekly refresh. The cost is almost entirely
    # fahrwegverlaeufe.csv at ~87,000 rows.
    #
    # Why one hop: `_merge_haltepunkte` mutates the `stations` dict in
    # place and `_parse_trip_patterns` reads it, so splitting the block
    # into three hops would push that mutation across a thread boundary
    # twice for no benefit. `_parse_all` is pure — it touches neither
    # `hass` nor `_LOGGER` — so every warning below stays on the loop.
    parsed = await hass.async_add_executor_job(
        _parse_all, halte_text, punkte_text, linien_text, fahr_text, routes_text
    )
    stations = parsed.stations

    # Trip-pattern index: rebuild only when both source CSVs downloaded and
    # parsed. On any failure, carry the prior index forward unchanged. Carrying prior is the
    # important fail-soft guarantee — a temporary fetch hiccup must not
    # wipe the stops_ahead feature for the next 7 days.
    trip_patterns = prior.trip_patterns if prior is not None else None
    pattern_status = "preserved"
    if linien_text is not None and fahr_text is not None:
        if parsed.trip_pattern_error is not None:
            _LOGGER.warning(
                "Trip-pattern CSV parse failed, keeping prior index: %s",
                parsed.trip_pattern_error,
            )
        else:
            trip_patterns = parsed.trip_patterns
            pattern_status = "fresh"
    else:
        pattern_status = "fetch-failed"

    # Route colours (GTFS routes.txt). Independent of the trip-pattern
    # rebuild — the colour map only depends on routes.txt, so a fresh
    # routes payload can refresh colours even when linien/fahr failed.
    # Attached onto whichever TripPatternIndex we end up returning so
    # the card has a single per-line catalogue to read.
    color_status = "preserved"
    if trip_patterns is not None:
        if routes_text is not None:
            if parsed.route_color_error is not None:
                _LOGGER.warning(
                    "Route-colour CSV parse failed, keeping prior colours: %s",
                    parsed.route_color_error,
                )
            elif parsed.route_colors is not None:
                bg, fg = parsed.route_colors
                trip_patterns = TripPatternIndex(
                    patterns_by_line=trip_patterns.patterns_by_line,
                    lines_by_label=trip_patterns.lines_by_label,
                    means_by_line=trip_patterns.means_by_line,
                    lines_at_diva=trip_patterns.lines_at_diva,
                    colors_by_line=bg,
                    text_colors_by_line=fg,
                )
                color_status = "fresh"
        else:
            color_status = "fetch-failed"

    _LOGGER.info(
        "Loaded Wiener Linien static catalogue: %d stations, %d platforms"
        " (linien=%s, fahrwegverlaeufe=%s, routes=%s,"
        " trip_patterns=%s, colors=%s)",
        len(stations),
        sum(len(s.rbls) for s in stations.values()),
        "failed" if linien_failed else "fresh",
        "failed" if fahr_failed else "fresh",
        "failed" if routes_failed else "fresh",
        pattern_status,
        color_status,
    )
    return StaticCatalogue(
        stations_by_diva=stations,
        last_fetched=dt_util.utcnow().isoformat(),
        trip_patterns=trip_patterns,
    )


async def _download_text(
    session: aiohttp.ClientSession,
    url: str,
    timeout_seconds: float,
) -> str:
    """GET a CSV URL and return its body. Raises WienerLinienApiError."""
    return await get_text(
        session, url, user_agent=USER_AGENT, timeout_seconds=timeout_seconds
    )


async def _download_or_fail_soft(
    session: aiohttp.ClientSession,
    url: str,
    timeout_seconds: float,
) -> tuple[str | None, bool]:
    """Like `_download_text` but never raises.

    Returns (body_text, failed). On any error, body is None and `failed` is
    True so the caller can carry the prior index forward instead.
    """
    try:
        return (await _download_text(session, url, timeout_seconds), False)
    except WienerLinienApiError as err:
        _LOGGER.warning("Optional static CSV fetch failed (%s): %s", url, err)
        return (None, True)


class _ParseResult(NamedTuple):
    """Everything `_parse_all` produces in one executor hop.

    Errors travel back as values rather than being logged in the worker
    thread, so `_fetch_and_build` keeps every `_LOGGER` call — and the
    fail-soft decisions that depend on them — on the event loop.
    """

    stations: dict[int, Station]
    trip_patterns: TripPatternIndex | None
    trip_pattern_error: Exception | None
    route_colors: tuple[dict[str, str], dict[str, str]] | None
    route_color_error: Exception | None


def _parse_all(
    halte_text: str,
    punkte_text: str,
    linien_text: str | None,
    fahr_text: str | None,
    routes_text: str | None,
) -> _ParseResult:
    """Run every CSV parse for one refresh. Pure: no `hass`, no logging.

    Called through `hass.async_add_executor_job`, so it must stay free of
    anything that assumes the event loop. Each optional parse fails soft
    into its `*_error` field; `_fetch_and_build` decides what that means
    (carry the prior index, mark the status, emit the warning).

    Route colours are parsed whenever `routes_text` is present, even in the
    case where the caller will discard them because no trip-pattern index
    survived. That costs ~1.6 ms inside the executor and keeps this
    function's branching independent of the caller's fail-soft policy.
    """
    stations = _parse_haltestellen(halte_text)
    _merge_haltepunkte(stations, punkte_text)
    # Before the trip patterns, which list each stop's lines by its platforms.
    _correct_stops(stations)

    trip_patterns: TripPatternIndex | None = None
    trip_pattern_error: Exception | None = None
    if linien_text is not None and fahr_text is not None:
        try:
            trip_patterns = _parse_trip_patterns(linien_text, fahr_text, stations)
        except (KeyError, ValueError) as err:
            trip_pattern_error = err

    route_colors: tuple[dict[str, str], dict[str, str]] | None = None
    route_color_error: Exception | None = None
    if routes_text is not None:
        try:
            route_colors = _parse_route_colors(routes_text)
        except (KeyError, ValueError) as err:
            route_color_error = err

    return _ParseResult(
        stations=stations,
        trip_patterns=trip_patterns,
        trip_pattern_error=trip_pattern_error,
        route_colors=route_colors,
        route_color_error=route_color_error,
    )


def _parse_haltestellen(csv_text: str) -> dict[int, Station]:
    """Parse the haltestellen.csv into {diva: Station}.

    Columns: DIVA;PlatformText;Municipality;MunicipalityID;Longitude;Latitude
    Wiener Linien call the station name column `PlatformText` for historical
    reasons — in practice it's the human-readable stop name.
    """
    stations: dict[int, Station] = {}
    reader = csv.DictReader(io.StringIO(csv_text), delimiter=";")
    for row in reader:
        try:
            diva = int(row["DIVA"])
            lon = float(row["Longitude"])
            lat = float(row["Latitude"])
        except (KeyError, ValueError, TypeError):
            continue
        stations[diva] = Station(
            diva=diva,
            name=row.get("PlatformText", "").strip(),
            municipality=row.get("Municipality", "").strip(),
            longitude=lon,
            latitude=lat,
        )
    return stations


def _merge_haltepunkte(stations: dict[int, Station], csv_text: str) -> None:
    """Populate station.rbls from haltepunkte.csv.

    Columns: StopID;DIVA;StopText;Municipality;MunicipalityID;Longitude;Latitude
    StopID is the RBL number.
    """
    reader = csv.DictReader(io.StringIO(csv_text), delimiter=";")
    for row in reader:
        try:
            rbl = int(row["StopID"])
            diva = int(row["DIVA"])
        except (KeyError, ValueError, TypeError):
            continue
        station = stations.get(diva)
        if station is not None:
            station.rbls.append(rbl)


def _correct_stops(stations: dict[int, Station]) -> set[int]:
    """Apply `stop_corrections` in place; returns the stops whose platforms moved."""
    for diva, (listed, own) in STOP_NAME_FIXES.items():
        if (station := stations.get(diva)) is not None and station.name == listed:
            station.name = own
    for diva, (wrong, right) in STOP_POSITION_FIXES.items():
        station = stations.get(diva)
        if station is not None and (station.longitude, station.latitude) == wrong:
            station.longitude, station.latitude = right
    moved: set[int] = set()
    for split in STOP_SPLITS:
        source = stations.get(split.listed_under)
        if source is None:
            continue
        rbls = [rbl for rbl in source.rbls if rbl in split.rbls]
        if not rbls:
            continue
        source.rbls = [rbl for rbl in source.rbls if rbl not in split.rbls]
        target = stations.setdefault(
            split.diva,
            Station(
                diva=split.diva,
                name=split.name,
                municipality=source.municipality,
                longitude=split.longitude,
                latitude=split.latitude,
            ),
        )
        target.rbls.extend(rbls)
        moved |= {source.diva, target.diva}
    return moved


def _parse_trip_patterns(
    linien_text: str,
    fahr_text: str,
    stations: dict[int, Station] | None = None,
) -> TripPatternIndex:
    """Build a TripPatternIndex from linien.csv + fahrwegverlaeufe.csv.

    `linien.csv` columns: LineID;LineText;SortingHelp;Realtime;MeansOfTransport
    `fahrwegverlaeufe.csv` columns: LineID;PatternID;StopSeqCount;StopID;Direction

    Patterns are grouped by (LineID, PatternID), sorted by StopSeqCount, and
    materialised as immutable RBL tuples. Real-world data has gaps in
    StopSeqCount (e.g. 0,1,3,4) — we sort by the value, the gaps don't
    affect the resulting order.

    When `stations` is provided, also builds the `lines_at_diva` index that
    powers the per-stop changeover-line badges on the card. Without it the
    feature is silently disabled (an empty dict).
    """
    lines_by_label: dict[str, int] = {}
    means_by_line: dict[int, str] = {}
    line_reader = csv.DictReader(io.StringIO(linien_text), delimiter=";")
    for row in line_reader:
        try:
            line_id = int(row["LineID"])
        except (KeyError, ValueError, TypeError):
            continue
        # `REALTIME_LINE_LABELS` overrides `LineText` for the handful of
        # lines the realtime feed spells differently (LineID 399 is "LB"
        # here and "WLB" on every departure). Rewriting it at the single
        # point the label enters the catalogue means the picker, the
        # changeover chips, the stops-ahead matcher and the saved
        # selection keys all inherit the feed's spelling — see
        # `REALTIME_LINE_LABELS` for why LineID is the right key.
        label = (row.get("LineText") or "").strip()
        alias = REALTIME_LINE_LABELS.get(line_id)
        if alias is not None and alias[0] == label:
            label = alias[1]
        if label:
            lines_by_label[label] = line_id
        means = (row.get("MeansOfTransport") or "").strip()
        if means:
            means_by_line[line_id] = means

    label_for_line: dict[int, str] = {v: k for k, v in lines_by_label.items()}

    # RBL → parent DIVA, derived once from the stations index. Skipped
    # when stations is None — the feature degrades to no transfer chips.
    rbl_to_diva: dict[int, int] = {}
    if stations is not None:
        for diva, station in stations.items():
            for rbl in station.rbls:
                rbl_to_diva[rbl] = diva

    # Group fahrwegverlaeufe rows by (line_id, pattern_id) and collect
    # (sequence, rbl, direction) tuples. We sort by sequence at the end.
    # Concurrently aggregate `lines_at_diva`: per DIVA, the set of line
    # labels of every line whose pattern visits that station.
    grouped: dict[tuple[int, int], list[tuple[int, int, int]]] = {}
    lines_per_diva: dict[int, set[str]] = {}
    fahr_reader = csv.DictReader(io.StringIO(fahr_text), delimiter=";")
    for row in fahr_reader:
        try:
            line_id = int(row["LineID"])
            pattern_id = int(row["PatternID"])
            seq = int(row["StopSeqCount"])
            rbl = int(row["StopID"])
            direction = int(row["Direction"])
        except (KeyError, ValueError, TypeError):
            continue
        grouped.setdefault((line_id, pattern_id), []).append((seq, rbl, direction))
        if rbl_to_diva:
            label = label_for_line.get(line_id)
            stop_diva = rbl_to_diva.get(rbl)
            if label and stop_diva is not None:
                lines_per_diva.setdefault(stop_diva, set()).add(label)

    patterns_by_line: dict[int, list[TripPattern]] = {}
    for (line_id, pattern_id), entries in grouped.items():
        entries.sort(key=lambda t: t[0])
        # All rows for one PatternID share a Direction; take the first.
        direction = entries[0][2]
        stops = tuple(rbl for _seq, rbl, _dir in entries)
        if not stops:
            continue
        patterns_by_line.setdefault(line_id, []).append(
            TripPattern(
                line_id=line_id,
                pattern_id=pattern_id,
                direction=direction,
                stops=stops,
            )
        )

    # Build label → MoT for the per-stop chip sort: groups Metro / Tram /
    # Bus / Nightline together so the colour-coded chips on the card line
    # up by mode rather than interleaving every mode by number.
    mot_by_label = _mot_by_label(lines_by_label, means_by_line)

    lines_at_diva: dict[int, tuple[str, ...]] = {
        diva: _sort_line_labels(labels, mot_by_label)
        for diva, labels in lines_per_diva.items()
    }
    return TripPatternIndex(
        patterns_by_line=patterns_by_line,
        lines_by_label=lines_by_label,
        means_by_line=means_by_line,
        lines_at_diva=lines_at_diva,
    )


# Wiener Linien GTFS publishes two agencies in routes.txt: `04` is Wiener
# Linien proper, `03` is Wiener Lokalbahnen (WLB / Badener Bahn). On a
# label collision we prefer `04` so the "11" tram colour, not the WLB
# "BB" navy, wins for the Wiener Linien customers this integration
# primarily serves.
_AGENCY_WIENER_LINIEN = "04"
# 6-char uppercase hex gate for `route_color` / `route_text_color` before
# the value reaches the card as `#HHHHHH`. Not `len() == 6`: that accepts
# garbage like "ZZZZZZ", which renders as the CSS-invalid `#ZZZZZZ` and is
# silently ignored by the browser. Applied on both the parse path and the
# store-reload path.
_HEX6_RE = re.compile(r"^[0-9A-F]{6}$")


def _parse_route_colors(routes_text: str) -> tuple[dict[str, str], dict[str, str]]:
    """Parse GTFS routes.txt → (colors_by_line, text_colors_by_line).

    Columns (utf-8 BOM may prefix the first header):
        route_id,agency_id,route_short_name,route_long_name,
        route_type,route_color,route_text_color

    The relevant fields are `route_short_name` (line label as the user
    sees it: "U1", "13A", "N66") and the two colour columns. We keep
    only rows with a non-empty `route_color` — SEV (Schienenersatzverkehr)
    and other temporary entries leave it blank, and falling through to
    the card's fallback is the right behaviour for those. Colours are
    normalised to 6-digit uppercase hex without the `#` prefix so the
    JSON payload stays compact.

    On label conflict between agency 04 (Wiener Linien) and 03 (WLB),
    Wiener Linien wins — see `_AGENCY_WIENER_LINIEN` above.
    """
    bg: dict[str, str] = {}
    fg: dict[str, str] = {}
    bg_agency: dict[str, str] = {}
    reader = csv.DictReader(io.StringIO(routes_text), delimiter=",")
    for row in reader:
        raw_label = (row.get("route_short_name") or "").strip()
        # routes.txt is a third vocabulary — the Badner Bahn is "BB" here,
        # "WLB" on the realtime feed and "LB" in linien.csv. Fold it onto
        # the feed's spelling so the palette lands on the label the cards
        # actually render (see GTFS_LINE_LABEL_ALIASES).
        label = GTFS_LINE_LABEL_ALIASES.get(raw_label, raw_label)
        color = (row.get("route_color") or "").strip().upper()
        # `_HEX6_RE`, not `len() == 6` — see the constant. A malformed row
        # falls through to the card's fallback palette, which is correct.
        if not label or not _HEX6_RE.match(color):
            continue
        agency = (row.get("agency_id") or "").strip()
        prior_agency = bg_agency.get(label)
        # Skip if a Wiener Linien row already claimed this label and the
        # current row is a different agency — we don't want WLB overwriting U1.
        if prior_agency == _AGENCY_WIENER_LINIEN and agency != _AGENCY_WIENER_LINIEN:
            continue
        bg[label] = color
        bg_agency[label] = agency
        text_color = (row.get("route_text_color") or "").strip().upper()
        if _HEX6_RE.match(text_color):
            fg[label] = text_color
    return bg, fg


def stops_ahead_for_match(
    catalogue: StaticCatalogue,
    line_label: str,
    entry_rbls: Iterable[int],
    towards: str,
    live_direction: str | None = None,
    line_id: int | None = None,
    s_bahn_lines_at_diva: Mapping[int, Sequence[str]] | None = None,
    served: Collection[int] | None = None,
) -> list[dict[str, Any]] | None:
    """Resolve the next-stops list for a live monitor row.

    `served` is the stops (DIVAs) the timetable has this line calling at
    from here, where a run-time sample is held: the route that agrees with
    it wins over the static data's own guess (`_shared_route`).

    `s_bahn_lines_at_diva` (s_bahn_network.py) adds the S-Bahn lines at each
    stop to its transfer lines, after the U-Bahn.

    `line_id` is the `/monitor` row's `line.lineId`, the same identifier
    `linien.csv` publishes as `LineID`. When given it resolves the line
    directly, so a row whose `line.name` the catalogue spells differently
    (the Badner Bahn is "WLB" live, "LB" in the CSV) still finds its
    patterns — including from a cache written before `REALTIME_LINE_LABELS`
    existed. Falls back to the label lookup when absent or unknown, which
    is what the fixtures and older payloads exercise.

    `live_direction` is the `/monitor` row's "H" / "R" string; when given,
    we filter candidate patterns to the matching numeric Direction (Wiener
    Linien convention: H=1, R=2) BEFORE the RBL-containment match. Without
    this filter, an entry that tracks both platforms at one DIVA (e.g.
    Taubstummengasse RBLs [4107 north, 4122 south]) would match patterns
    in both directions and the route picked among them (`_shared_route`)
    could be the wrong one for branching termini.

    Returns None when no pattern matched (unknown line, replacement service,
    short-turn variant not in the schedule), an empty list when the matched
    pattern places `entry_rbls` at the terminus (no further stops), or an
    ordered list of `{name, is_terminus?, lines?}` dicts: `name` is the
    station name, `is_terminus` is True only on the final entry, and
    `lines` (when present) lists the other lines passing through that stop.
    The `diva` key is intentionally omitted to keep the per-stop dict small.
    The list is hard-capped at MAX_STOPS_AHEAD entries to bound the live
    payload — it rides inside the unrecorded `departures` attribute, so the
    cost is the push to the frontend and WebSocket subscribers on every
    state write, not recorder storage.

    The only tail truncation is short-turn based: when the live `towards`
    matches a stop on the pattern before its natural terminus, the tail is
    cut there (e.g. an Alaudagasse-bound U1 on the Oberlaa pattern). There
    is no head/ellipsis truncation — long routes are simply capped.
    """
    if catalogue.trip_patterns is None:
        return None
    resolved_line_id = line_id
    if resolved_line_id not in catalogue.trip_patterns.patterns_by_line:
        resolved_line_id = catalogue.trip_patterns.lines_by_label.get(line_label)
    if resolved_line_id is None:
        return None

    candidates = catalogue.trip_patterns.patterns_by_line.get(resolved_line_id)
    if not candidates:
        return None

    # Direction filter: H="hin" maps to CSV Direction 1, R="retour" to 2.
    # Fall back to the unfiltered candidate list if the filter empties it
    # (lines that buck the convention still match by terminus below).
    if live_direction in ("H", "R"):
        target_dir = 1 if live_direction == "H" else 2
        dir_filtered = [p for p in candidates if p.direction == target_dir]
        if dir_filtered:
            candidates = dir_filtered

    rbl_set = {int(r) for r in entry_rbls}
    # First-pass filter: patterns that contain one of our RBLs.
    matching = [p for p in candidates if rbl_set.intersection(p.stops)]
    if not matching:
        return None

    # Prefer the patterns whose terminus station name matches `towards`
    # (case-insensitive substring, both directions); among them, or among
    # all when none matches, the route most of the line's patterns share
    # (`_shared_route`).
    needle = (towards or "").strip().casefold()
    by_terminus: list[TripPattern] = []
    if needle:
        # An exact match first: "Döblinger Friedhof/Felix-Dahn-Straße" is
        # the 40A's terminus "Döblinger Friedhof, Felix-Dahn-Str.", and the
        # substring test alone would settle for "Döblinger Friedhof", a stop
        # 200 m away where only a few runs end.
        wanted = _terminus_key(needle)
        partial: list[TripPattern] = []
        for pattern in matching:
            terminus_name = _trail_name_for_rbl(
                catalogue, resolved_line_id, pattern.stops[-1]
            )
            if not terminus_name:
                continue
            terminus = _terminus_key(terminus_name)
            if terminus == wanted:
                by_terminus.append(pattern)
            elif wanted in terminus or terminus in wanted:
                partial.append(pattern)
        by_terminus = by_terminus or partial
    # `towards` empty (replacement-service row, malformed monitor payload)
    # with patterns in both directions matching the RBL set: any pick would
    # be an arbitrary direction, and surfacing arbitrary "next stops" as
    # truth is worse than no panel. With a name that just matches no
    # terminus (typo, a branch name no pattern ends at), a best effort is
    # fine.
    if not needle and len({p.direction for p in matching}) > 1:
        return None
    best = _shared_route(catalogue, by_terminus or matching, matching, rbl_set, served)

    start_idx = _first_index_in_pattern(best, rbl_set)
    if start_idx < 0:
        return None
    tail = best.stops[start_idx + 1 :]
    if not tail:
        return []  # We're at the terminus on this pattern.

    # Short-turn truncation. When the live `towards` matches a stop on
    # the pattern *before* its natural terminus, truncate the tail
    # there. Handles cases like an Alaudagasse-bound U1 (Oberlaa pattern
    # truncated at Alaudagasse) or a Michelbeuern–AKH-bound U6
    # (Floridsdorf pattern truncated at Michelbeuern).
    #
    # Match uses the live `towards`'s primary segment — Wiener Linien
    # often appends a sub-stop descriptor with " - " or " (" (e.g.
    # "Michelbeuern - AKH", "Wien Mitte (Landstr.)"). Stripping to the
    # first segment lets it substring-match the catalogue's canonical
    # station name. Match is one-directional (primary substring of
    # stop name): bidirectional would catch "Stop3" inside "Stop35"
    # and truncate too eagerly.
    if needle:
        primary = needle
        for sep in (" - ", " (", ", "):
            head, _, _ = primary.partition(sep)
            if head:
                primary = head
        primary = primary.strip()
        if primary:
            for i, rbl in enumerate(tail):
                name = _trail_name_for_rbl(catalogue, best.line_id, rbl) or ""
                if not name:
                    continue
                if primary in name.casefold():
                    if i < len(tail) - 1:
                        tail = tail[: i + 1]
                    break

    # Build the full ordered list. Each stop carries its name, an optional
    # `is_terminus` flag on the last entry, and an optional `lines` list
    # of OTHER lines (excluding the one we're on) that pass through that
    # stop — sourced from the trip-pattern index's `lines_at_diva`. The
    # `diva` key is dropped from the attribute on purpose: every byte here
    # is multiplied by MAX_STOPS_AHEAD and again by the departure list on
    # every state write to the frontend.
    current_label = catalogue.trip_patterns.label_for_line.get(best.line_id)
    lines_at_diva = catalogue.trip_patterns.lines_at_diva

    full: list[dict[str, Any]] = []
    last_idx = len(tail) - 1
    for i, rbl in enumerate(tail):
        name = _trail_name_for_rbl(catalogue, best.line_id, rbl) or ""
        diva = _diva_for_rbl(catalogue, rbl)
        if diva is None or not name:
            # An unknown RBL would render as an empty bullet; skip it
            # rather than poison the list.
            continue
        entry: dict[str, Any] = {"name": name}
        if i == last_idx:
            entry["is_terminus"] = True
        # Transfer chips: every line at this DIVA except the one we're
        # already on. Skipped silently when the index is empty (e.g. a
        # cache built without stations passed through).
        transfers = lines_at_diva.get(diva, ())
        trains = s_bahn_lines_at_diva.get(diva, ()) if s_bahn_lines_at_diva else ()
        if transfers or trains:
            other = merge_transfer_lines(transfers, trains, exclude=current_label)
            if other:
                entry["lines"] = other
        full.append(entry)
        if len(full) >= MAX_STOPS_AHEAD:
            break

    return full


_TERMINUS_SEPARATORS: Final = re.compile(r"\s*[/,]\s*|\s+")


def _terminus_key(name: str) -> str:
    """A stop name as two spellings of the same terminus compare.

    The live feed and the station list write the same stop differently:
    "/" or ", " between its parts, "Straße" or "Str.".
    """
    # casefold() has already turned "ß" into "ss" by the time this compares.
    key = name.casefold().replace("strasse", "str").replace("str.", "str")
    return _TERMINUS_SEPARATORS.sub(" ", key).strip()


def vehicle_reaches(
    catalogue: StaticCatalogue,
    line_label: str,
    board_rbl: int,
    towards: str,
    live_direction: str | None,
    alight_diva: int,
) -> bool:
    """Whether a live vehicle leaving `board_rbl` for `towards` calls at `alight_diva`.

    live.py moves a missed connection onto a later vehicle by this, so a
    wrong yes is the costly answer: it would send someone onto a
    short-working that turns before their stop (half the U1 trains at
    Reumannplatz end at Alaudagasse). Unlike `stops_ahead_for_match`, which
    has to show some trail and so settles for the likeliest route, this
    asks every route of the line that leaves the platform that way, cut
    where `towards` names a stop on it, and says yes only when all of them
    reach `alight_diva`. A `towards` no route has a stop for is a no.

    `fahrwegverlaeufe` keeps every variant a line has run, diversions
    included (three of tram 11's routes to Otto-Probst-Platz skip
    Reumannplatz), so for many tram and bus lines this says no. That is
    the safe answer: the caller then keeps to vehicles going where the
    planned one goes. On the U-Bahn, where the variants are the
    short-workings themselves, it says yes where it should (checked
    against the 2026-11-10 data: U1 to Alaudagasse and to Oberlaa both
    reach Alaudagasse from Reumannplatz).
    """
    patterns = catalogue.trip_patterns
    wanted = _terminus_key(towards or "")
    if patterns is None or not wanted:
        return False
    line_id = patterns.lines_by_label.get(line_label)
    if line_id is None:
        return False
    candidates = [
        pattern
        for pattern in patterns.patterns_by_line.get(line_id, ())
        if board_rbl in pattern.stops[:-1]
    ]
    # H="hin" is CSV Direction 1, R="retour" 2; lines that buck the
    # convention fall back to every route through the platform.
    if live_direction in ("H", "R"):
        target = 1 if live_direction == "H" else 2
        candidates = [p for p in candidates if p.direction == target] or candidates
    runs: list[list[int | None]] = []
    for pattern in candidates:
        tail = pattern.stops[pattern.stops.index(board_rbl) + 1 :]
        divas = [_diva_for_rbl(catalogue, rbl) for rbl in tail]
        names = [
            _terminus_key(_trail_name_for_rbl(catalogue, line_id, rbl) or "")
            for rbl in tail
        ]
        # Where a vehicle for `towards` ends on this route: the stop named
        # like it, spelled the same before one that only contains it.
        end = next((i for i, name in enumerate(names) if name == wanted), None)
        if end is None:
            end = next(
                (
                    i
                    for i, name in enumerate(names)
                    if name and (wanted in name or name in wanted)
                ),
                None,
            )
        if end is not None:
            runs.append(divas[: end + 1])
    return bool(runs) and all(alight_diva in run for run in runs)


def direction_at_platform(
    catalogue: StaticCatalogue,
    line_label: str,
    rbl: int,
    line_id: int | None = None,
) -> str | None:
    """The one direction ("H" or "R") a line's routes leave a platform in.

    None when its routes pass the platform both ways (a terminus loop, a
    single-track section) or none passes it. A live row's direction code
    can contradict it: the Badner Bahn's live rows carry H on the
    platform its Oper-bound trains use and R on the Baden-bound one, the
    reverse of its route data and timetable (1,237 live rows at 173
    platforms on 2026-11-10: every contradiction was one of those). The
    platform is where the train is, so the trail goes by it.
    """
    patterns = catalogue.trip_patterns
    if patterns is None:
        return None
    resolved = line_id if line_id in patterns.patterns_by_line else None
    if resolved is None:
        resolved = patterns.lines_by_label.get(line_label)
    if resolved is None:
        return None
    directions = {
        pattern.direction
        for pattern in patterns.patterns_by_line.get(resolved, ())
        if rbl in pattern.stops[:-1]
    }
    if directions == {1}:
        return "H"
    if directions == {2}:
        return "R"
    return None


def _shared_route(
    catalogue: StaticCatalogue,
    candidates: Sequence[TripPattern],
    matching: Sequence[TripPattern],
    rbl_set: set[int],
    served: Collection[int] | None = None,
) -> TripPattern:
    """The candidate pattern that runs where most of the line's patterns do.

    `fahrwegverlaeufe` lists every variant a line has run: diversions,
    depot runs, loops. Several end at the same terminus, and the longest
    of them, which this used to pick, is often a rare one: tram 6 from
    Eichenstraße to Geiereckstraße came out via Hauptbahnhof and Quartier
    Belvedere (pattern 132) instead of Knöllgasse and Quellenplatz, where
    the trams run; 30 to Stammersdorf via Am Spitz and Nordbrücke. The
    trail then named stations the vehicle never serves, without a time.

    Each step from a station to the next counts the `matching` patterns
    (this line, this way, through the board) that take it, by station, not
    platform. A candidate scores the mean over the steps after the board,
    so the regular route outscores a detour of any length. Ties go to the
    longer tail (a branch that is a prefix of another), then to the lower
    pattern id. Checked on 2026-11-10 against 1,114 runs in the timetable
    at 16 stops: every trail stop served on 94% of them, against 81% for
    the longest tail.

    Where the static data keeps more variants of a diversion than of the
    regular route (49 from Volkstheater via Westbahnhof, 40 from
    Schottentor via Michelbeuern), only the timetable knows better. With
    `served`, the stops a run-time sample has the line calling at, a
    candidate first scores its stops served less those not, and the shared
    route only breaks ties.
    """
    tails = {
        id(pattern): [
            _diva_for_rbl(catalogue, rbl)
            for rbl in pattern.stops[_first_index_in_pattern(pattern, rbl_set) + 1 :]
        ]
        for pattern in matching
    }
    steps: dict[tuple[int | None, int | None], int] = {}
    for tail in tails.values():
        for step in set(pairwise(tail)):
            steps[step] = steps.get(step, 0) + 1

    def rank(pattern: TripPattern) -> tuple[int, float, int, int]:
        tail = tails.get(id(pattern), [])
        agrees = (
            sum(1 if diva in served else -1 for diva in tail if diva is not None)
            if served
            else 0
        )
        taken = list(pairwise(tail))
        shared = (
            sum(steps.get(step, 0) for step in taken) / len(taken) if taken else 0.0
        )
        return agrees, shared, len(tail), -pattern.pattern_id

    return max(candidates, key=rank)


def _first_index_in_pattern(pattern: TripPattern, rbl_set: set[int]) -> int:
    """Index of the first matching RBL in `pattern.stops`, or -1."""
    return next(
        (i for i, rbl in enumerate(pattern.stops) if rbl in rbl_set),
        -1,
    )


def _mot_by_label(
    lines_by_label: dict[str, int], means_by_line: dict[int, str]
) -> dict[str, str]:
    """Label → MoT lookup; drops labels with no MoT.

    Used at both the parse path and the load-from-store path so the
    chip sort key stays identical regardless of which one populated the
    in-memory state.
    """
    return {
        label: mot
        for label, line_id in lines_by_label.items()
        if (mot := means_by_line.get(line_id))
    }


def _diva_for_rbl(catalogue: StaticCatalogue, rbl: int) -> int | None:
    """Parent DIVA for an RBL, or None. O(1) via the catalogue's index."""
    entry = catalogue.index_by_rbl().get(rbl)
    return entry[0] if entry is not None else None


def _catalogue_to_store(catalogue: StaticCatalogue) -> dict[str, Any]:
    """Serialise a StaticCatalogue for Store-backed persistence."""
    # No `version` key of its own: one was written from v0.1.0 on and never
    # read (the Store envelope carries the version). An older file still has
    # it; `_catalogue_from_store` ignores it.
    payload: dict[str, Any] = {
        "last_fetched": catalogue.last_fetched,
        "stations": [
            {
                "diva": s.diva,
                "name": s.name,
                "municipality": s.municipality,
                "longitude": s.longitude,
                "latitude": s.latitude,
                "rbls": list(s.rbls),
            }
            for s in catalogue.stations_by_diva.values()
        ],
    }
    if catalogue.trip_patterns is not None:
        payload["trip_patterns"] = _trip_patterns_to_store(catalogue.trip_patterns)
    return payload


def _trip_patterns_to_store(index: TripPatternIndex) -> dict[str, Any]:
    """Serialise a TripPatternIndex into a Store-friendly dict."""
    return {
        "lines_by_label": dict(index.lines_by_label),
        "means_by_line": {str(k): v for k, v in index.means_by_line.items()},
        "lines_at_diva": {
            str(diva): list(labels) for diva, labels in index.lines_at_diva.items()
        },
        "colors_by_line": dict(index.colors_by_line),
        "text_colors_by_line": dict(index.text_colors_by_line),
        "patterns": [
            {
                "line_id": p.line_id,
                "pattern_id": p.pattern_id,
                "direction": p.direction,
                "stops": list(p.stops),
            }
            for plist in index.patterns_by_line.values()
            for p in plist
        ],
    }


def _trip_patterns_from_store(
    raw: dict[str, Any] | None,
) -> TripPatternIndex | None:
    """Rebuild a TripPatternIndex from a Store payload (None on missing)."""
    if not raw:
        return None
    try:
        lines_by_label = {
            str(k): int(v) for k, v in (raw.get("lines_by_label") or {}).items()
        }
        means_by_line = {
            int(k): str(v) for k, v in (raw.get("means_by_line") or {}).items()
        }
        # Build label → MoT for the per-stop sort tier — same as the
        # parse path. Re-sorted on read so a cache written under an older
        # sort order still comes out MoT-grouped without a network refresh.
        mot_by_label_load = _mot_by_label(lines_by_label, means_by_line)
        lines_at_diva = {
            int(k): _sort_line_labels(
                [str(label) for label in (v or [])], mot_by_label_load
            )
            for k, v in (raw.get("lines_at_diva") or {}).items()
        }
        # Same `_HEX6_RE` gate as `_parse_route_colors`, so the store-reload
        # path can't admit colours the parse path would reject.
        colors_by_line = {
            str(k): str(v).upper()
            for k, v in (raw.get("colors_by_line") or {}).items()
            if isinstance(v, str) and _HEX6_RE.match(v.upper())
        }
        text_colors_by_line = {
            str(k): str(v).upper()
            for k, v in (raw.get("text_colors_by_line") or {}).items()
            if isinstance(v, str) and _HEX6_RE.match(v.upper())
        }
        patterns_by_line: dict[int, list[TripPattern]] = {}
        for entry in raw.get("patterns") or []:
            line_id = int(entry["line_id"])
            pattern = TripPattern(
                line_id=line_id,
                pattern_id=int(entry["pattern_id"]),
                direction=int(entry["direction"]),
                stops=tuple(int(r) for r in entry.get("stops") or []),
            )
            if not pattern.stops:
                continue
            patterns_by_line.setdefault(line_id, []).append(pattern)
    except (KeyError, ValueError, TypeError) as err:
        _LOGGER.warning(
            "Ignoring corrupt trip-pattern cache (%s); will refetch next refresh",
            err,
        )
        return None
    return TripPatternIndex(
        patterns_by_line=patterns_by_line,
        lines_by_label=lines_by_label,
        means_by_line=means_by_line,
        lines_at_diva=lines_at_diva,
        colors_by_line=colors_by_line,
        text_colors_by_line=text_colors_by_line,
    )


def _catalogue_from_store(data: dict[str, Any]) -> StaticCatalogue:
    """Rebuild a StaticCatalogue from a Store payload.

    Older payloads may lack the `trip_patterns` key — default to None
    and let the next refresh fill it in. A leftover `validators` key is
    ignored.
    """
    stations: dict[int, Station] = {}
    for row in data["stations"]:
        diva = int(row["diva"])
        stations[diva] = Station(
            diva=diva,
            name=row["name"],
            municipality=row["municipality"],
            longitude=float(row["longitude"]),
            latitude=float(row["latitude"]),
            rbls=[int(r) for r in row.get("rbls", [])],
        )
    trip_patterns = _trip_patterns_from_store(data.get("trip_patterns"))
    # A cache written before a correction gets it here, without a download.
    moved = _correct_stops(stations)
    if trip_patterns is not None:
        for diva in moved:
            if lines := trip_patterns.lines_at_rbls(stations[diva].rbls):
                trip_patterns.lines_at_diva[diva] = lines
            else:
                trip_patterns.lines_at_diva.pop(diva, None)
    return StaticCatalogue(
        stations_by_diva=stations,
        last_fetched=data["last_fetched"],
        trip_patterns=trip_patterns,
    )


_S_BAHN_LABEL = re.compile(r"^S\d+$", re.IGNORECASE)


def is_s_bahn_label(label: str) -> bool:
    """Whether a line label is an S-Bahn line ("S" + number)."""
    return _S_BAHN_LABEL.match(label) is not None


def line_colors_for(hass: HomeAssistant, labels: set[str]) -> dict[str, dict[str, str]]:
    """Return the GTFS palette for `labels`, as `{label: {bg, fg}}`.

    Reads the shared catalogue ref live rather than capturing it at
    setup, so a background trip-pattern refresh (which also refreshes
    route colours) is picked up without a restart.

    A label with no GTFS entry is omitted rather than published with an
    empty colour, and so is any label the catalogue doesn't know. Returns
    only the S-Bahn entries when the catalogue isn't loaded yet or the
    routes payload hasn't landed — the cards have their own fallbacks
    (nightline rule + neutral default), which is also what an omitted label
    gets. S-Bahn lines ("S" + number) come from `S_BAHN_COLORS`, since the
    GTFS feed only covers Wiener Linien's own lines.
    """
    out: dict[str, dict[str, str]] = {}
    # S-Bahn first: not in Wiener Linien's GTFS, so it needs no catalogue.
    for label in labels:
        if _S_BAHN_LABEL.match(label):
            out[label] = {
                "bg": S_BAHN_COLORS.get(label.upper(), S_BAHN_DEFAULT_COLOR),
                "fg": S_BAHN_TEXT_COLOR,
            }
    catalogue = current_catalogue(hass)
    if catalogue is None:
        return out
    index = catalogue.trip_patterns
    if index is None or not index.colors_by_line:
        return out
    for label in labels:
        if label in out:
            continue
        bg = index.colors_by_line.get(label)
        if not bg:
            continue
        entry = {"bg": bg}
        fg = index.text_colors_by_line.get(label)
        if fg:
            entry["fg"] = fg
        out[label] = entry
    return out
