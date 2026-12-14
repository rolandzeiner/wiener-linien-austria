import { NIGHTLINE_BG, NIGHTLINE_FG } from "../const.js";
import { TRANSFER_MODES, type TransferMode } from "./mot.js";
import { accentTextColor } from "./color.js";
import { CARD_DEFAULTS } from "./card-vocabulary.js";
import { canonicalLineLabel } from "./line-labels.js";
import { RETRO_HEADER_MDI_EXIT_KEYS } from "./retro-station-icons.js";
import type {
  LineColorsMap,
  RetroHeaderExit,
  RetroHeaderSide,
  RetroPlatformSide,
  RetroDirection,
  RetroSize,
  RetroStationBg,
  RetroStyle,
  WalkTimes,
  WienerLinienRetroCardConfig,
} from "../types.js";

/** Coerce an unknown config value to a boolean. `true` / `false` pass
 *  through; anything else (undefined, null, a YAML typo, a number)
 *  falls back to `fallback`. Lets the modern normaliser take a raw,
 *  untyped config record without trusting its field types. */
function asBool(v: unknown, fallback: boolean): boolean {
  return typeof v === "boolean" ? v : fallback;
}

/** `v` when `allowed` holds it, otherwise `fallback`. */
function oneOf<T extends string>(allowed: ReadonlySet<T>, v: unknown, fallback: T): T {
  return allowed.has(v as T) ? (v as T) : fallback;
}

const RETRO_SIZES: ReadonlySet<RetroSize> = new Set(["small", "medium", "regular"] as const);
const RETRO_STATION_BG: ReadonlySet<RetroStationBg> = new Set([
  "default",
  "white",
  "black",
] as const);
const RETRO_STYLES: ReadonlySet<RetroStyle> = new Set(["classic", "warm", "pixel"] as const);
const RETRO_PLATFORM_SIDES: ReadonlySet<RetroPlatformSide> = new Set([
  "auto",
  "left",
  "right",
] as const);
// Curated valid values for the header strip's exit corner. Combines
// the three fixed variants ("none" / "regular" / "accessible") with
// the curated MDI set from `retro-station-icons` so the normaliser
// has one place to consult — adding a new MDI option there
// auto-flows here without a second registration.
const RETRO_HEADER_EXIT: ReadonlySet<RetroHeaderExit> = new Set<RetroHeaderExit>([
  "none",
  "regular",
  "accessible",
  ...RETRO_HEADER_MDI_EXIT_KEYS,
]);

/** Trim and bound a free-text config string. Returns undefined for a
 *  non-string or an empty result, so callers branch on a single
 *  `!== undefined` test. `trim: false` preserves deliberate padding —
 *  a date format like " d.m " uses spaces as separators. */
function boundedText(raw: unknown, max: number, trim: boolean): string | undefined {
  if (typeof raw !== "string") return undefined;
  const out = trim ? raw.trim().slice(0, max) : raw.slice(0, max);
  return out.length > 0 ? out : undefined;
}

/** Clean a user-authored string array: drop non-strings, trim, optionally
 *  truncate each entry, drop empties and anything `accept` rejects, then
 *  cap the count. Returns undefined for an empty result so the caller can
 *  omit the key. Tolerant by design — one bad entry in hand-written YAML
 *  shouldn't fail the whole side. */
function cleanStringList(
  raw: unknown,
  opts: {
    maxCount: number;
    /** Truncate each entry to this length. Omit to leave length alone. */
    truncateTo?: number;
    /** Drop entries failing this test (shape and/or length). */
    accept?: (v: string) => boolean;
  },
): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const { maxCount, truncateTo, accept } = opts;
  const cleaned = raw
    .filter((v): v is string => typeof v === "string")
    .map((v) => (truncateTo === undefined ? v.trim() : v.trim().slice(0, truncateTo)))
    .filter((v) => v.length > 0 && (accept === undefined || accept(v)))
    .slice(0, maxCount);
  return cleaned.length > 0 ? cleaned : undefined;
}

/** Any registered icon set, not just mdi:. The card renders these through
 *  <ha-icon>, which resolves whatever sets the instance has installed, so
 *  a user with a custom-icons integration can pick `hue:adore-mirror` and
 *  it will display. The old mdi:-only rule dated from v1's free-text
 *  input, where it guarded against garbage; v2 picks through
 *  ha-icon-picker, which only emits icons that actually resolve, so the
 *  shape check is all that is needed — and the narrow rule was silently
 *  discarding valid picks on save. */
const ICON_KEY_RE = /^[a-z0-9_-]+:[a-z0-9_-]+$/i;

/** Header-strip capacity and length limits.
 *
 *  Single source of truth, imported by the editor's header strip. These used to
 *  exist twice — as `MAX_HEADER_*` constants in the editor and as bare literals
 *  here — so raising a cap in the editor let the user add a chip that this
 *  normaliser then silently truncated away on save. Whatever the editor offers
 *  and whatever the normaliser keeps are now the same numbers by construction. */
export const HEADER_MAX_CHIPS = 6;
export const HEADER_MAX_ICONS = 3;
export const HEADER_MAX_CHIP_LEN = 16;
export const HEADER_MAX_TEXT_LEN = 64;
export const HEADER_MAX_DATE_FORMAT_LEN = 32;
/** Not exported: the editor picks icons through `ha-icon-picker`, which only
 *  emits keys that already resolve, so this bound is a normaliser-side sanity
 *  check on hand-written YAML rather than a cap the editor has to mirror. */
const HEADER_MAX_ICON_KEY_LEN = 64;

/** Header-side normaliser. Returns `undefined` when every field is
 *  unset / falsy / `"none"`, so the card's "is this side configured
 *  at all?" check collapses to a single truthy test. Hard bounds on
 *  `text` length defensively guard against a runaway YAML config
 *  blowing out the strip width.
 *
 *  Exported so the flap card's config normaliser can reuse the same
 *  header-side validation: the two cards share the `RetroHeaderSide`
 *  shape, and the chip / exit / amenity grammar is identical even
 *  though each card paints the strip with its own palette. */
export function normaliseRetroHeaderSide(raw: unknown): RetroHeaderSide | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const out: RetroHeaderSide = {};

  const exit = oneOf(RETRO_HEADER_EXIT, r.exit, "none");
  if (exit !== "none") out.exit = exit;

  const text = boundedText(r.text, HEADER_MAX_TEXT_LEN, true);
  if (text !== undefined) out.text = text;

  if (r.show_wc === true) out.show_wc = true;
  if (r.show_escalator === true) out.show_escalator = true;
  if (r.show_elevator === true) out.show_elevator = true;
  if (r.show_clock === true) out.show_clock = true;
  if (r.show_date === true) out.show_date = true;

  // Chips truncate to fit the strip; icon keys are rejected rather than
  // cut, because half a key resolves to nothing.
  const chips = cleanStringList(r.chips, {
    truncateTo: HEADER_MAX_CHIP_LEN,
    maxCount: HEADER_MAX_CHIPS,
  });
  if (chips !== undefined) out.chips = chips;

  const extraIcons = cleanStringList(r.extra_icons, {
    maxCount: HEADER_MAX_ICONS,
    accept: (v) => ICON_KEY_RE.test(v) && v.length <= HEADER_MAX_ICON_KEY_LEN,
  });
  if (extraIcons !== undefined) out.extra_icons = extraIcons;

  // Every field unset / falsy / "none" collapses the whole side, so the
  // card's "is this side configured at all?" check stays a single truthy
  // test. `date_format` is deliberately NOT part of this decision — it
  // only modifies how `show_date` renders, and a side carrying nothing
  // else would paint an empty strip.
  if (Object.keys(out).length === 0) return undefined;

  const dateFormat = boundedText(r.date_format, HEADER_MAX_DATE_FORMAT_LEN, false);
  if (dateFormat !== undefined) out.date_format = dateFormat;

  return out;
}

/** Returns the subset of `raw` whose keys are NOT in `validated` —
 *  the HA-injected dashboard layout fields (grid_options, view_layout,
 *  visibility) that must survive a normalise round-trip unchanged.
 *  Filtering by an allowlist of validated keys also prevents the raw
 *  pre-normalisation value of a validated key from leaking through. */
export function filterPassthrough(
  raw: unknown,
  validated: ReadonlySet<string>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!validated.has(k)) out[k] = v;
  }
  return out;
}

export function normaliseWalkTimes(raw: unknown): WalkTimes | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const out: WalkTimes = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
    if (!Number.isFinite(n) || n < 0 || n > 120) {
      console.warn(
        `[wiener-linien-austria] walk_times["${k}"] = ${JSON.stringify(v)} is not a finite number in 0..120 — dropping`,
      );
      continue;
    }
    // Legacy keys carry the line-towards triple ("U1|R|Oberlaa"); the current
    // shape is a pair ("U1|R") — see lineDirKey. Collapse survivors to pairs
    // and, on collision, keep the larger value (conservative for the user).
    const parts = k.split("|");
    const key = parts.length >= 3 ? `${parts[0]}|${parts[1]}` : k;
    const rounded = Math.round(n);
    const prev = out[key];
    out[key] = prev === undefined ? rounded : Math.max(prev, rounded);
  }
  return Object.keys(out).length ? out : undefined;
}

export interface NormalisedModernStop {
  entity: string;
  lines?: string[];
  direction?: "H" | "R";
  line_directions?: Record<string, "H" | "R">;
  walk_times?: WalkTimes;
  /** Modern card only: this stop's own row cap. Absent = the card-wide
   *  `max_departures`. The flap normaliser never sets it. */
  max_departures?: number;
}

/** Row cap bounds, shared by the card-wide value and the per-stop override.
 *  0 is hero-only (no list); 20 matches the sensor's attribute cap
 *  (MAX_DEPARTURES_IN_ATTRS), so a higher number could never fill. */
export const MAX_DEPARTURES_MIN = 0;
export const MAX_DEPARTURES_MAX = 20;

const clampDepartures = (n: number): number =>
  Math.max(MAX_DEPARTURES_MIN, Math.min(MAX_DEPARTURES_MAX, Math.round(n)));

/** A departure count, clamped, or undefined when the value isn't one. Serves
 *  the card-wide `max_departures` (undefined → the default) and a stop's own
 *  (undefined → the card value). Only a number or a numeric YAML string
 *  counts: `Number(null)` and `Number("")` are 0, and reading a blank as
 *  "hero only" would hide a list nobody meant to touch. */
function parseDepartureCount(raw: unknown): number | undefined {
  if (typeof raw === "string" && raw.trim() === "") return undefined;
  if (typeof raw !== "number" && typeof raw !== "string") return undefined;
  const n = Number(raw);
  return Number.isFinite(n) ? clampDepartures(n) : undefined;
}

function normaliseLineDirections(raw: unknown): Record<string, "H" | "R"> | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const out: Record<string, "H" | "R"> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof k !== "string" || !k.length) continue;
    // Case-fold the line key so a YAML user typing `u1` doesn't
    // silently fail to override `U1`. The departure feed uses
    // upper-case line codes throughout.
    const lineKey = k.toUpperCase();
    if (v === "H" || v === "R") {
      out[lineKey] = v;
      continue;
    }
    // "Both" / "" / undefined are documented "no override" — encoded
    // as the absence of the key. Anything else is a typo we surface
    // so the user can fix it rather than wondering why their override
    // is ignored.
    if (v !== undefined && v !== "" && v !== "Both") {
      console.warn(
        `[wiener-linien-austria] line_directions["${k}"] = ${JSON.stringify(v)} is not "H" / "R" / "Both" — dropping`,
      );
    }
  }
  return Object.keys(out).length ? out : undefined;
}

function normaliseStopEntry(raw: unknown): NormalisedModernStop | null {
  if (typeof raw === "string") {
    if (raw.startsWith("sensor.")) return { entity: raw };
    console.warn(
      `[wiener-linien-austria] entities[] entry ${JSON.stringify(raw)} is not a sensor.* entity — dropping`,
    );
    return null;
  }
  if (!raw || typeof raw !== "object") {
    console.warn(
      `[wiener-linien-austria] entities[] entry ${JSON.stringify(raw)} is not a string or object — dropping`,
    );
    return null;
  }
  const r = raw as Record<string, unknown>;
  const entity = typeof r.entity === "string" ? r.entity : null;
  if (!entity?.startsWith("sensor.")) {
    console.warn(
      `[wiener-linien-austria] entities[] entry has missing or non-sensor.* entity field`,
      raw,
    );
    return null;
  }
  const stop = normaliseStopFields(entity, r);
  const cap = parseDepartureCount(r.max_departures);
  if (cap !== undefined) stop.max_departures = cap;
  return stop;
}

/** The per-stop filters of an `entities[]` entry whose `entity` has already
 *  been validated. Shared by the modern and flap normalisers, which differ
 *  only in how loudly they reject a malformed entry. */
export function normaliseStopFields(
  entity: string,
  r: Record<string, unknown>,
): NormalisedModernStop {
  const stop: NormalisedModernStop = { entity };
  if (Array.isArray(r.lines)) {
    // Canonicalised here rather than at each use so the filter, the chip
    // row, the direction controls and the walk-time rows all compare the
    // same spelling a live departure carries — a config saved as "LB"
    // otherwise matches no Badner Bahn departure at all (issue #110).
    const lines = r.lines
      .filter((l): l is string => typeof l === "string" && l.length > 0)
      .map(canonicalLineLabel);
    if (lines.length) stop.lines = lines;
  }
  if (r.direction === "H" || r.direction === "R") stop.direction = r.direction;
  const lineDirs = normaliseLineDirections(r.line_directions);
  if (lineDirs) stop.line_directions = lineDirs;
  const walk = normaliseWalkTimes(r.walk_times);
  if (walk) stop.walk_times = walk;
  return stop;
}

interface NormalisedModernConfigValidated {
  // HA's Lovelace editor wrapper re-validates every `config-changed` payload
  // against `type` — omit it and HA flags the card with "Kein Typ angegeben"
  // / "No type specified" and refuses to render. Preserve whatever the raw
  // config carried (including the `custom:` prefix) instead of hardcoding it
  // here so stripped/yaml-registered installs still round-trip cleanly.
  type: string;
  entities: NormalisedModernStop[];
  max_departures: number;
  line_colors: Record<string, string>;
  show_accessibility: boolean;
  accessibility_only: boolean;
  show_cooling: boolean;
  show_traffic_info: boolean;
  show_elevator_info: boolean;
  show_escalator_info: boolean;
  show_delay: boolean;
  show_delay_colors: boolean;
  show_type_icon: boolean;
  show_platform: boolean;
  show_hero_metric: boolean;
  show_departures: boolean;
  show_departure_time: boolean;
  show_stops_ahead: boolean;
  show_stop_times: boolean;
  /** Which vehicle categories get a transfer chip in the stops-ahead trail.
   *  Order is irrelevant; membership is the whole meaning. An EMPTY array is
   *  a real state ("chip nothing"), distinct from the key being absent
   *  ("chip everything") — see the normaliser. */
  stops_ahead_modes: TransferMode[];
  show_qr_button: boolean;
  hide_header: boolean;
  hide_attribution: boolean;
  layout: "stacked" | "tabs";
}

// Passthrough fields HA injects on the card config itself — section-view
// grid sizing, legacy view layout, conditional visibility. The editor
// must round-trip these unchanged on every config-changed payload, else
// HA writes back the stripped config and the user's column choice resets.
// Kept as a separate type so `Omit<NormalisedModernConfigValidated, ...>`
// for MODERN_DEFAULTS doesn't get collapsed to `unknown` by the index
// signature (Omit + index signature loses explicit property types).
export type NormalisedModernConfig = NormalisedModernConfigValidated & {
  [key: string]: unknown;
};

// Keys this normaliser actively handles — used to filter the raw
// passthrough so a future schema addition can't accidentally surface
// pre-normalisation through the spread. Includes both validated keys
// AND the v0.1.x flat back-compat keys (`entity` / `lines` / `direction`
// / `walk_times`) which are promoted into `entities[0]` and must NOT
// leak through unchanged.
const MODERN_VALIDATED_KEYS: ReadonlySet<string> = new Set([
  "type",
  "entities",
  "entity",
  "lines",
  "direction",
  "walk_times",
  "max_departures",
  "line_colors",
  "show_accessibility",
  "accessibility_only",
  "show_cooling",
  "show_traffic_info",
  "show_elevator_info",
  "show_escalator_info",
  "show_delay",
  "show_delay_colors",
  "show_type_icon",
  "show_platform",
  "show_hero_metric",
  "show_departures",
  "show_departure_time",
  "show_stops_ahead",
  "show_stop_times",
  "stops_ahead_modes",
  "show_qr_button",
  "hide_header",
  "hide_attribution",
  "layout",
]);

const MODERN_DEFAULTS: Omit<
  NormalisedModernConfigValidated,
  "entities" | "line_colors" | "type" | "stops_ahead_modes"
> = {
  max_departures: 6,
  show_accessibility: false,
  accessibility_only: false,
  show_cooling: false,
  show_traffic_info: true,
  show_elevator_info: true,
  show_escalator_info: false,
  show_delay: true,
  show_delay_colors: true,
  show_type_icon: false,
  show_platform: true,
  show_hero_metric: true,
  show_departures: true,
  show_departure_time: false,
  show_stops_ahead: true,
  show_stop_times: false,
  show_qr_button: true,
  hide_header: false,
  hide_attribution: false,
  layout: "stacked",
};

// Absence and emptiness mean different things here, which is why this is not
// `cleanStringList`. A config written before the feature existed has no key at
// all and must keep chipping every mode; a user who switched every chip off
// saves `[]` and must get exactly that. Anything that is not an array — a null,
// a YAML string, a number — reads as "not configured" and takes the default.
function normaliseTransferModes(raw: unknown): TransferMode[] {
  if (!Array.isArray(raw)) return [...TRANSFER_MODES];
  const valid = new Set<string>(TRANSFER_MODES);
  const seen = new Set<TransferMode>();
  for (const v of raw) {
    if (typeof v === "string" && valid.has(v)) seen.add(v as TransferMode);
  }
  // Re-derived from TRANSFER_MODES rather than from insertion order, so the
  // saved YAML reads in signage order however the user clicked the chips.
  return TRANSFER_MODES.filter((m) => seen.has(m));
}

// Accepts a raw, untyped config record: callers pass either a fresh
// `WienerLinienCardConfig` (card `setConfig`) or an already-normalised
// config merged with ha-form's `Record<string, unknown>` output (the
// editor). Both satisfy `Record<string, unknown>`; every field is
// re-validated below, so no caller needs an `as` cast.
export function normaliseModernConfig(raw: Record<string, unknown>): NormalisedModernConfig {
  // Back-compat: flat single-entity shape gets promoted to entities[0].
  let rawEntities: unknown[] = [];
  if (Array.isArray(raw.entities)) {
    rawEntities = raw.entities;
  } else if (typeof raw.entity === "string") {
    rawEntities = [
      {
        entity: raw.entity,
        lines: raw.lines,
        direction: raw.direction,
        walk_times: raw.walk_times,
      },
    ];
  }

  const entities: NormalisedModernStop[] = [];
  const seen = new Set<string>();
  for (const r of rawEntities) {
    const stop = normaliseStopEntry(r);
    if (!stop) continue;
    if (seen.has(stop.entity)) continue;
    seen.add(stop.entity);
    entities.push(stop);
  }

  // Lower bound 0 enables hero-only mode: user sees the upcoming
  // departure(s) in the hero block and no row list. Useful for tight
  // dashboards where the next bus/tram is the only thing the user
  // cares about. Upper bound 20 stays — pragmatic limit before the
  // row list becomes a wall of text.
  const maxClamped = parseDepartureCount(raw.max_departures) ?? MODERN_DEFAULTS.max_departures;

  const lineColors: Record<string, string> = {};
  if (raw.line_colors && typeof raw.line_colors === "object") {
    // Only the four valid CSS hex shapes — #RGB, #RGBA, #RRGGBB,
    // #RRGGBBAA. The prior /^#[0-9A-Fa-f]{3,8}$/ accepted #abcde and
    // #abcdefg, which CSS silently falls back to inherited colour on,
    // so a typo'd swatch broke without a visible cue.
    const HEX_RE = /^#(?:[0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
    for (const [k, v] of Object.entries(raw.line_colors)) {
      if (typeof v === "string" && HEX_RE.test(v.trim())) {
        lineColors[k.toUpperCase()] = v.trim();
      }
    }
  }

  // Filter raw to ONLY the keys this normaliser doesn't handle —
  // passes through dashboard layout fields (grid_options, view_layout,
  // visibility, layout_options) without smuggling pre-normalisation
  // versions of validated keys into the result.
  const passthrough = filterPassthrough(raw, MODERN_VALIDATED_KEYS);

  // An option that needs another one is off whenever that one is off. It is
  // decided here, the one place the card and the editor both read, because
  // deciding it in only one of them is how a switch ended up greyed out in
  // the editor while still on, and still acted on by the card: step-free-only
  // kept hiding departures with the step-free icon switched off, and the
  // delay colours kept painting with delays switched off. Switching the
  // needed option back on does not bring the dependent one back.
  const showAccessibility = asBool(raw.show_accessibility, MODERN_DEFAULTS.show_accessibility);
  const showDelay = asBool(raw.show_delay, MODERN_DEFAULTS.show_delay);
  const showStopsAhead = asBool(raw.show_stops_ahead, MODERN_DEFAULTS.show_stops_ahead);

  return {
    ...passthrough,
    type: typeof raw.type === "string" && raw.type ? raw.type : "custom:wiener-linien-austria-card",
    entities,
    max_departures: maxClamped,
    line_colors: lineColors,
    show_accessibility: showAccessibility,
    accessibility_only:
      showAccessibility && asBool(raw.accessibility_only, MODERN_DEFAULTS.accessibility_only),
    show_cooling: asBool(raw.show_cooling, MODERN_DEFAULTS.show_cooling),
    show_traffic_info: asBool(raw.show_traffic_info, MODERN_DEFAULTS.show_traffic_info),
    show_elevator_info: asBool(raw.show_elevator_info, MODERN_DEFAULTS.show_elevator_info),
    show_escalator_info: asBool(raw.show_escalator_info, MODERN_DEFAULTS.show_escalator_info),
    show_delay: showDelay,
    show_delay_colors:
      showDelay && asBool(raw.show_delay_colors, MODERN_DEFAULTS.show_delay_colors),
    show_type_icon: asBool(raw.show_type_icon, MODERN_DEFAULTS.show_type_icon),
    show_platform: asBool(raw.show_platform, MODERN_DEFAULTS.show_platform),
    show_hero_metric: asBool(raw.show_hero_metric, MODERN_DEFAULTS.show_hero_metric),
    show_departures: asBool(raw.show_departures, MODERN_DEFAULTS.show_departures),
    show_departure_time: asBool(raw.show_departure_time, MODERN_DEFAULTS.show_departure_time),
    show_stops_ahead: showStopsAhead,
    show_stop_times: showStopsAhead && asBool(raw.show_stop_times, MODERN_DEFAULTS.show_stop_times),
    stops_ahead_modes: normaliseTransferModes(raw.stops_ahead_modes),
    show_qr_button: asBool(raw.show_qr_button, MODERN_DEFAULTS.show_qr_button),
    hide_header: asBool(raw.hide_header, MODERN_DEFAULTS.hide_header),
    hide_attribution: asBool(raw.hide_attribution, MODERN_DEFAULTS.hide_attribution),
    layout: raw.layout === "tabs" ? "tabs" : "stacked",
  };
}

interface NormalisedRetroConfigValidated {
  // See NormalisedModernConfig.type — HA requires `type` on every config
  // in the `config-changed` payload or it flags "Kein Typ angegeben".
  type: string;
  // OPTIONALITY CONVENTION for the whole codebase; other declarations point
  // here rather than restating it.
  //   `?: T | undefined` — the DUAL form. Lets callers either omit the key
  //     (`delete next.line`) or assign `undefined` explicitly, which the bare
  //     form rejects under `exactOptionalPropertyTypes`. Used by every RAW
  //     config interface, because user-authored YAML can carry either shape.
  //   `?: T` — the bare form. Used by every NORMALISED interface: the
  //     normalisers only ever produce absence, and absence is what the
  //     renderers branch on. This interface is the exception:
  //     `normaliseRetroConfig` assigns `undefined` explicitly for keys it
  //     didn't get, so the retro shape takes the dual form.
  entity?: string | undefined;
  direction: RetroDirection;
  line?: string | undefined;
  lines?: string[] | undefined;
  line_directions?: Record<string, "H" | "R"> | undefined;
  show_platform: boolean;
  platform_side: RetroPlatformSide;
  show_station_name: boolean;
  station_bg: RetroStationBg;
  size: RetroSize;
  style: RetroStyle;
  flicker: boolean;
  bloom: boolean;
  wheelchair_race: boolean;
  accessibility_only: boolean;
  message_ticker: boolean;
  message_text?: string | undefined;
  walk_times?: WalkTimes | undefined;
  show_header: boolean;
  header_left?: RetroHeaderSide | undefined;
  header_right?: RetroHeaderSide | undefined;
  /** v2.0.0 rename of `line_pill`; same polarity, only the name changed.
   *  See utils/card-vocabulary.ts and the migration in `normaliseRetroConfig`. */
  show_line_pill: boolean;
  line_stripe: boolean;
  housing: boolean;
  show_unit: boolean;
}

// See NormalisedModernConfig — same passthrough rule for dashboard
// layout fields injected onto the card config.
export type NormalisedRetroConfig = NormalisedRetroConfigValidated & {
  [key: string]: unknown;
};

// See MODERN_VALIDATED_KEYS — retro card's mirror set.
const RETRO_VALIDATED_KEYS: ReadonlySet<string> = new Set([
  "type",
  "entity",
  "direction",
  "line",
  "lines",
  "line_directions",
  "show_platform",
  "platform_side",
  "show_station_name",
  "station_bg",
  "size",
  "style",
  "flicker",
  "bloom",
  "wheelchair_race",
  "accessibility_only",
  "message_ticker",
  "message_text",
  "walk_times",
  "show_header",
  "header_left",
  "header_right",
  "show_line_pill",
  // Legacy alias for show_line_pill — read by the normaliser for
  // back-compat, so it must NOT leak into the passthrough and get
  // written back into the user's saved config.
  "line_pill",
  "line_stripe",
  "housing",
  "show_unit",
]);

/** What `filterDepartures` wants for a retro config's direction. The filter
 *  expresses "every direction" as absence; the config spells it "both", so
 *  that a saved card can tell a deliberate choice apart from an omission.
 *  One helper so the card and the view can't answer this differently. */
export function retroDirectionFilter(direction: RetroDirection): "H" | "R" | undefined {
  return direction === "both" ? undefined : direction;
}

/** The retro line filter. `lines` is the filter; `line` is its pre-multi-line
 *  spelling, accepted on the way in and re-emitted as lines[0] on the way out. */
function retroLines(raw: WienerLinienRetroCardConfig): string[] | undefined {
  if (Array.isArray(raw.lines)) {
    return raw.lines.filter((line): line is string => typeof line === "string" && line.length > 0);
  }
  return typeof raw.line === "string" && raw.line ? [raw.line] : undefined;
}

export function normaliseRetroConfig(raw: WienerLinienRetroCardConfig): NormalisedRetroConfig {
  // Anything that isn't an explicit "R" or "both" lands on H — the default
  // this card has always had. Absence therefore keeps meaning H, and a user
  // who wants every direction says so with "both".
  const direction: RetroDirection =
    raw.direction === "R" || raw.direction === "both" ? raw.direction : "H";
  const lines = retroLines(raw);
  const lineDirections = normaliseLineDirections(raw.line_directions);
  const passthrough = filterPassthrough(raw, RETRO_VALIDATED_KEYS);

  return {
    ...passthrough,
    type: raw.type || "custom:wiener-linien-austria-retro-card",
    entity:
      typeof raw.entity === "string" && raw.entity.startsWith("sensor.") ? raw.entity : undefined,
    direction,
    line: lines?.[0],
    lines: lines?.length ? lines : undefined,
    line_directions: lineDirections,
    // asBool, not `?? true` — YAML is untyped, and `?? ` passes a
    // non-boolean straight through (`show_platform: 0` yielded `0`,
    // hiding the column, where modern and flap both yield `true`).
    show_platform: asBool(raw.show_platform, CARD_DEFAULTS.show_platform.retro),
    platform_side: oneOf(RETRO_PLATFORM_SIDES, raw.platform_side, "auto"),
    show_station_name: asBool(raw.show_station_name, CARD_DEFAULTS.show_station_name.retro),
    station_bg: oneOf(RETRO_STATION_BG, raw.station_bg, CARD_DEFAULTS.station_bg.retro),
    size: oneOf(RETRO_SIZES, raw.size, CARD_DEFAULTS.size.retro),
    style: oneOf(RETRO_STYLES, raw.style, "classic"),
    flicker: raw.flicker === true,
    bloom: raw.bloom === true,
    wheelchair_race: raw.wheelchair_race === true,
    accessibility_only: raw.accessibility_only === true,
    message_ticker: raw.message_ticker === true,
    // Cap the marquee text at 160 chars (bounds a runaway config) but
    // do NOT trim it: this normaliser runs on every editor keystroke,
    // and trimming the trailing space mid-sentence would re-render the
    // input without it — making spaces impossible to type. Blank or
    // whitespace-only collapses to undefined so the card treats
    // "ticker on, no text" as inert; stray leading/trailing spaces in
    // a real message are harmless in a scrolling marquee.
    message_text:
      typeof raw.message_text === "string" && raw.message_text.trim()
        ? raw.message_text.slice(0, 160)
        : undefined,
    walk_times: normaliseWalkTimes(raw.walk_times),
    // Master gate for the U-Bahn header strip. Defaults to false so
    // pre-1.5.0 retro cards stay byte-identical until the user
    // explicitly enables the feature; per-side configs are kept
    // either way (toggling back on restores them).
    show_header: raw.show_header === true,
    header_left: normaliseRetroHeaderSide(raw.header_left),
    header_right: normaliseRetroHeaderSide(raw.header_right),
    // v2.0.0 migration: `line_pill` kept its meaning but gave up its name —
    // see utils/card-vocabulary.ts. Polarity unchanged, so old YAML renders
    // identically; the new key wins when both are present.
    show_line_pill:
      raw.show_line_pill !== undefined ? raw.show_line_pill === true : raw.line_pill === true,
    line_stripe: raw.line_stripe === true,
    housing: asBool(raw.housing, CARD_DEFAULTS.housing.retro),
    show_unit: asBool(raw.show_unit, CARD_DEFAULTS.unit_caption.retro),
  };
}

// Resolves the paired (background, foreground) palette for a line chip.
// Precedence:
//   1. user-config `line_colors` (per-line override) — `color` is left
//      unset so the card's CSS default (white) applies, since we can't
//      know what reads well on an arbitrary user colour.
//   2. nightline category rule (`^N\d`) — deliberately wins OVER GTFS for
//      N-prefix lines; see NIGHTLINE_BG in const.ts.
//   3. GTFS `routes.txt` from the integration's `line_colors` attribute
//   4. neutral fallback (`var(--primary-color)`)
//
// `overrides` keys are case-folded to uppercase to match the editor's
// own normalisation; the GTFS map is probed by both upper and as-given
// label for robustness against future schema surprises.
export function chipPalette(
  line: string,
  overrides: Record<string, string>,
  gtfsColors: LineColorsMap = {},
  fallback = "var(--primary-color)",
): { background: string; color?: string } {
  const upper = line.toUpperCase();
  if (overrides[upper] !== undefined) return { background: overrides[upper] };
  if (/^N\d/.test(upper)) return { background: NIGHTLINE_BG, color: NIGHTLINE_FG };
  const gtfs = gtfsColors[line] ?? gtfsColors[upper];
  if (gtfs?.bg) {
    return gtfs.fg
      ? { background: `#${gtfs.bg}`, color: `#${gtfs.fg}` }
      : { background: `#${gtfs.bg}` };
  }
  return { background: fallback };
}

// Background-only convenience over `chipPalette` for callers that only
// need the bg colour (badge swatches, filter pills). One ladder, two
// surfaces — keeping these as separate ladders previously let the
// nightline / GTFS precedence drift between bg-only and bg+fg sites.
export function colorForLine(
  line: string,
  overrides: Record<string, string>,
  gtfsColors: LineColorsMap = {},
  fallback = "var(--primary-color)",
): string {
  return chipPalette(line, overrides, gtfsColors, fallback).background;
}

/**
 * The three colours a line chip needs, off the one `chipPalette` ladder.
 *
 * - `fill` — the line's background colour, for surfaces that are FILLED with
 *   it: a selected chip, a read-only badge.
 * - `ink` — what to write on that fill. The paired foreground when the palette
 *   publishes one (a nightline is bright yellow on deep navy, per Wiener
 *   Linien's signage), otherwise undefined so the caller's white default
 *   stands — matching `chipPalette`, which deliberately declines to guess a
 *   foreground for an arbitrary user override.
 * - `text` — the line's colour written as TEXT on the card ground, lightness-
 *   clamped into the legible band for `scheme` by `accentTextColor`.
 *
 * `text` is the rung the editor used to skip. It painted `fill` as the chip's
 * label and border, so a nightline's deep navy (#1b1464) sat on the dark
 * editor card at roughly 1.3:1 and the chip read as an empty outline — the
 * exact failure `accentTextColor` was written for. `undefined` when the theme
 * polarity isn't known yet, so the caller leaves the token unset and the
 * theme's own text colour stands.
 */
export function lineChipColors(
  line: string,
  overrides: Record<string, string>,
  gtfsColors: LineColorsMap = {},
  scheme?: "dark" | "light",
  fallback = "var(--primary-color)",
): { fill: string; ink: string | undefined; text: string | undefined } {
  const palette = chipPalette(line, overrides, gtfsColors, fallback);
  return {
    fill: palette.background,
    ink: palette.color,
    text: accentTextColor(palette.background, scheme) ?? undefined,
  };
}
