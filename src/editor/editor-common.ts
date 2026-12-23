// Logic shared by the card editors. All four use `editorLabel` and
// `editorHelper`; the stop and header-strip helpers serve the three
// departure-board editors, each taking the ones its config shape needs.
//
// v2 extracted the shared widgets but left the shared logic in each editor,
// where the copies drifted: the modern and flap entity handlers disagreed on
// whether to re-normalise, and three `computeLabel`s produced three words for
// one control.
//
// These stay plain functions, while the element plumbing the three board
// editors share (state, shouldUpdate, the tab shell, `_commit` / `_patch`)
// lives in the base class in board-editor.ts. The split follows what each
// piece needs: the plumbing owns Lit state, which only a class can hold,
// whereas these read two or three values each, differ by config shape (retro
// is flat and single-stop, modern and flap carry an `entities` array), and
// the label and helper resolvers also serve the route editor, which is not a
// board editor.

import type { StopBlockCallbacks } from "./stop-block.js";
import type { EditorTranslators } from "./editor-i18n.js";
import type { HomeAssistant, RetroHeaderSide } from "../types.js";

/** The per-stop shape the multi-stop editors mutate. `NormalisedModernStop`
 *  and `NormalisedFlapStop` both satisfy it; only the modern one can carry
 *  `max_departures`.
 *
 *  Bare `?:` form, matching both normalisers — the callbacks below produce
 *  absence via `delete`, never an explicit `undefined`. See utils/config.ts. */
export interface MutableStop {
  entity: string;
  lines?: string[];
  direction?: "H" | "R";
  line_directions?: Record<string, "H" | "R">;
  walk_times?: Record<string, number>;
  max_departures?: number;
}

/**
 * The stop-block callbacks for a multi-stop editor.
 *
 * `commit` receives the whole rebuilt entities array and is responsible for
 * assigning `_config` BEFORE dispatching `config-changed`. That ordering is
 * the load-bearing invariant of every editor here: custom editors get no
 * re-`setConfig()` after `config-changed`, so a fireEvent-only path leaves
 * `_config` stale and the next render reverts the form.
 *
 * Every mutation tidies to absence rather than an empty container, so saved
 * YAML never accumulates `lines: []` or `walk_times: {}`.
 */
export function multiStopCallbacks<S extends MutableStop>(
  getStops: () => ReadonlyArray<S> | undefined,
  commit: (next: S[]) => void,
): StopBlockCallbacks {
  const update = (eid: string, mutator: (s: S) => S): void => {
    const stops = getStops();
    if (!stops) return;
    commit(stops.map((s) => (s.entity === eid ? mutator({ ...s }) : s)));
  };

  return {
    toggleLine: (eid, line) =>
      update(eid, (s) => {
        const cur = new Set(s.lines ?? []);
        if (cur.has(line)) cur.delete(line);
        else cur.add(line);
        if (cur.size) s.lines = [...cur];
        else delete s.lines;
        return s;
      }),
    // One atomic write for both direction levels — the block hands over the
    // whole desired state, so the editor never has to reason about inheritance.
    setDirections: (eid, next) =>
      update(eid, (s) => {
        if (next.direction === null) delete s.direction;
        else s.direction = next.direction;
        if (Object.keys(next.lineDirections).length) {
          s.line_directions = next.lineDirections;
        } else {
          delete s.line_directions;
        }
        return s;
      }),
    setWalkTime: (eid, key, minutes) =>
      update(eid, (s) => {
        const cur = { ...s.walk_times };
        if (minutes === null) delete cur[key];
        else cur[key] = minutes;
        if (Object.keys(cur).length) s.walk_times = cur;
        else delete s.walk_times;
        return s;
      }),
    setMaxDepartures: (eid, count) =>
      update(eid, (s) => {
        if (count === null) delete s.max_departures;
        else s.max_departures = count;
        return s;
      }),
    remove: (eid) => {
      const stops = getStops();
      if (!stops) return;
      commit(stops.filter((s) => s.entity !== eid));
    },
  };
}

/**
 * Rebuild the entities array from the entity selector's flat `string[]`,
 * preserving each surviving stop's saved overrides.
 *
 * Without this every add/remove cycle would silently wipe every stop's lines,
 * direction and walk times — ha-form's entity selector knows nothing about the
 * per-stop config hanging off each id. Order follows the selector so the
 * user-visible order tracks what they dragged; a newly added entity gets a bare
 * placeholder for the normaliser to fill in.
 */
export function rebuildStops<S extends MutableStop>(current: ReadonlyArray<S>, raw: unknown): S[] {
  const ids = Array.isArray(raw)
    ? raw.filter((s): s is string => typeof s === "string" && s.length > 0)
    : [];
  const byEntity = new Map(current.map((s) => [s.entity, s]));
  return ids.map((eid) => byEntity.get(eid) ?? ({ entity: eid } as S));
}

/**
 * Merge one field into one side of the header strip.
 *
 * An `undefined` write removes the key outright so the saved YAML never carries
 * `text: undefined`.
 */
export function patchHeaderSide(
  current: RetroHeaderSide | undefined,
  field: keyof RetroHeaderSide,
  value: unknown,
): RetroHeaderSide {
  const next: RetroHeaderSide = { ...current, [field]: value };
  if (value === undefined) delete next[field];
  return next;
}

/**
 * Resolve an `ha-form` field label.
 *
 * The card's own catalogue wins, and HA core's generic labels are the fallback.
 * That order is deliberate and was previously inverted: HA core defines
 * `entity` / `entities` but none of this integration's own field names, so
 * core-first meant the one control all three editors share was the only one
 * core could answer for — and it answered "Entität" while the flap editor,
 * which bypassed this resolver entirely, said "Haltestellen". Card-first gives
 * the whole editor surface one vocabulary and keeps core as the safety net for
 * anything the catalogue has not named.
 */
export function editorLabel(
  hass: HomeAssistant | undefined,
  i18n: EditorTranslators,
  name: string,
): string {
  const own = i18n.et(name);
  if (own !== name) return own;
  return hass?.localize?.(`ui.panel.lovelace.editor.card.generic.${name}`) || name;
}

/**
 * Resolve an `ha-form` field helper from the `<field>_helper` convention,
 * returning undefined when the catalogue has no entry (which is how `et`
 * signals a miss — it echoes the key back).
 *
 * Dependency reasons ("needs X switched on") are passed in by the caller as
 * `overrides`, because which field gates which is per-card. Putting the reason
 * on the field it gates rather than in a loose note is what lets a disabled row
 * teach its own rule.
 */
export function editorHelper(
  i18n: EditorTranslators,
  name: string,
  overrides?: Record<string, string | undefined>,
): string | undefined {
  const override = overrides?.[name];
  if (override !== undefined) return override;
  const key = `${name}_helper`;
  const value = i18n.et(key);
  return value === key ? undefined : value;
}
