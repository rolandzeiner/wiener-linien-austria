import type { HomeAssistant } from "../types.js";

import type { WienerLinienAttrs } from "../types.js";
import { sorted } from "../utils.js";

// Discover WL stop sensors by attribute fingerprint. Entity-id prefix is not
// stable (the sensor slug is built from the stop name, e.g.
// `sensor.westbahnhof_abfahrten`), so we fingerprint on the structural
// attributes the integration always emits:
//   diva (int)  +  departures (array)  +  next_by_line (record)
// All three together don't appear on any non-WL sensor — the previous
// substring match on `attribution.includes("wiener linien")` could
// false-positive on any third-party integration whose attribution
// happened to mention Wiener Linien (e.g. a custom dashboard widget,
// a derived template sensor). The structural keys come from the stop
// sensor's `extra_state_attributes` property (sensor.py) and are unique
// to our sensor shape.
export function findWienerLinienEntities(hass: HomeAssistant | undefined): string[] {
  return findSensors<WienerLinienAttrs>(
    hass,
    (attrs) =>
      typeof attrs.diva === "number" &&
      Array.isArray(attrs.departures) &&
      !!attrs.next_by_line &&
      typeof attrs.next_by_line === "object",
  );
}

/** Whether an entity is a stop sensor, the only kind a departure board can
 *  show: the integration also owns the route sensors. By the registry, so a
 *  stop that is unavailable right now, and has no attributes, still counts. */
export function isStopSensor(hass: HomeAssistant | undefined, eid: string): boolean {
  const entry = hass?.entities?.[eid];
  return (
    eid.startsWith("sensor.") &&
    entry?.platform === "wiener_linien_austria" &&
    entry.translation_key === "stop"
  );
}

/** The stop a new board starts with. `unused` is what the card picker passes:
 *  the entities no card on this dashboard shows yet, so a second board gets
 *  the second stop. Among those, one with departures, so that the preview has
 *  something to show. */
export function stubStop(
  hass: HomeAssistant | undefined,
  unused: readonly string[] = [],
): string | undefined {
  const stops = findWienerLinienEntities(hass);
  const fresh = stops.filter((eid) => unused.includes(eid));
  const pool = fresh.length > 0 ? fresh : stops;
  const busy = (eid: string): boolean => {
    const attrs = hass?.states[eid]?.attributes as WienerLinienAttrs | undefined;
    return (attrs?.departures?.length ?? 0) > 0;
  };
  return pool.find(busy) ?? pool[0];
}

/** The entity ids a departure-board editor's picker offers: every stop
 *  sensor, plus whatever the card already has configured.
 *
 *  `include_entities` rather than an integration filter, for the mirror of
 *  the reason in route-editor.ts: the integration also owns the route
 *  sensors, and picking one of those gives a board with nothing to show.
 *  Configured ids are kept even when they no longer fingerprint as a stop —
 *  an unavailable sensor publishes no attributes, and dropping it from its
 *  own picker would make the entry look unset. */
export function departureBoardOptions(
  hass: HomeAssistant | undefined,
  selected: readonly string[] = [],
): string[] {
  const options = new Set(findWienerLinienEntities(hass));
  for (const id of selected) {
    if (id) options.add(id);
  }
  return sorted(options);
}

/** Whether a stop sensor has lost its connection to Wiener Linien. Two
 *  shapes: `unavailable`, when no poll has succeeded since Home Assistant
 *  started (the sensor serves a cached board otherwise, so this is the only
 *  way it goes unavailable), and `connection_lost_since`, when polling has
 *  failed twice in a row and the board on screen is the last that arrived.
 *  Either way an empty board means "no connection", not "no departures".
 *  False for an id with no state at all: a deleted sensor is a different
 *  problem. */
export function isDisconnected(hass: HomeAssistant | undefined, eid: string): boolean {
  const state = hass?.states?.[eid];
  if (!state) return false;
  if (state.state === "unavailable") return true;
  return Boolean((state.attributes as WienerLinienAttrs | undefined)?.connection_lost_since);
}

/** `isDisconnected` for every listed stop; false for an empty list. */
export function allDisconnected(hass: HomeAssistant | undefined, eids: readonly string[]): boolean {
  return eids.length > 0 && eids.every((eid) => isDisconnected(hass, eid));
}

/** Entity ids from `stops` that have no state in Home Assistant, in the
 *  order given. Empty before `hass` arrives: nothing has been looked up yet, so nothing
 *  counts as missing. */
export function missingStopIds(
  hass: HomeAssistant | undefined,
  stops: ReadonlyArray<{ entity: string }>,
): string[] {
  if (!hass) return [];
  return stops.map((s) => s.entity).filter((eid) => !hass.states?.[eid]);
}

/** Sensor entity ids whose attributes pass `matches`, sorted. The walk the
 *  stop and route cards share; each supplies its own fingerprint, which is
 *  the part that must keep the two from picking up each other's sensors. */
export function findSensors<Attrs>(
  hass: HomeAssistant | undefined,
  matches: (attrs: Partial<Attrs>) => boolean,
): string[] {
  if (!hass) return [];
  const found: string[] = [];
  for (const [eid, state] of Object.entries(hass.states ?? {})) {
    if (!eid.startsWith("sensor.")) continue;
    if (matches((state?.attributes ?? {}) as Partial<Attrs>)) found.push(eid);
  }
  found.sort();
  return found;
}

// `line_colors` map for a single entity; empty `{}` when missing or
// the catalogue hasn't loaded yet. Card helpers (`chipPalette`,
// `colorForLine`) treat empty as "fall through to the nightline rule
// or the neutral fallback".
export function lineColorsFor(
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
): NonNullable<WienerLinienAttrs["line_colors"]> {
  if (!hass || !entityId) return {};
  const attrs = hass.states?.[entityId]?.attributes as WienerLinienAttrs | undefined;
  return attrs?.line_colors ?? {};
}

// Union of the `line_colors` maps across the supplied entities, for the
// render paths that aren't scoped to a single stop: the flap board's
// card-wide palette, traffic/elevator notice badges aggregated over
// every configured stop, and the editor's colour picker.
//
// This used to be `firstLineColorsMap` — first non-empty map wins —
// which was correct only while every sensor published the identical
// full GTFS catalogue (179 lines, ~7 KB, byte-for-byte the same on
// every entity). As of v2.0.0 each sensor publishes only the lines it
// can actually be asked to colour, so two stops legitimately carry
// different maps and taking one of them would paint the other's lines
// with the neutral fallback. Merging is also what the old code MEANT:
// it assumed one map covered every stop on the card.
//
// Earlier entities win on key collision, which is arbitrary and safe —
// the values come from the same GTFS `routes.txt` for every stop, so a
// collision is the same colour twice.
export function mergeLineColorsMaps(
  hass: HomeAssistant | undefined,
  entityIds: ReadonlyArray<string>,
): NonNullable<WienerLinienAttrs["line_colors"]> {
  if (!hass) return {};
  const merged: Record<string, { bg: string; fg?: string }> = {};
  for (const eid of entityIds) {
    for (const [label, palette] of Object.entries(lineColorsFor(hass, eid))) {
      if (!(label in merged)) merged[label] = palette;
    }
  }
  return merged;
}
