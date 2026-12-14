// The per-stop block: line chips, direction and walk times, shared by the
// three departure-board editors. Three separate copies of this drifted apart
// once (one rendered unstyled), which is why there is only one.
//
// This module owns the whole thing: derivation from live sensor attributes AND
// render. The editors supply a view of the saved stop plus mutation callbacks;
// they don't decide what a direction button looks like.
//
// Retro is the single-stop case, not a constrained one: it renders the same
// multi-line chips and per-line direction rows as the others, and differs only
// in having no `remove` callback — dropping its only stop would leave an
// unrenderable card.

import { html, nothing, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { live } from "lit/directives/live.js";
import { styleMap } from "lit/directives/style-map.js";

import type { HaFormSchema, HomeAssistant, WienerLinienAttrs } from "../types.js";
import { lineChipColors, MAX_DEPARTURES_MAX, MAX_DEPARTURES_MIN } from "../utils/config.js";
import { colorSchemeOf } from "../utils/color.js";
import {
  directionSurface,
  effectiveLines,
  formatDirectionPillLabel,
  lineDirKey,
  linesAtStop,
  tripletsAtStop,
  walkTimePairs,
  type DirectionSurface,
  type Triplet,
} from "../utils/departures.js";
import { departureBoardOptions } from "../utils/entities.js";
import { lineTypeIcon } from "../utils/mot.js";
import { coerceWalkTime, swallowEditorKeys } from "../editor-shared.js";
import { sorted } from "../utils.js";

/** The saved shape every card's per-stop config structurally satisfies.
 *  Retro adapts its flat `{entity, lines, direction ("both" → absent),
 *  line_directions, walk_times}` into this at the call site. */
export interface StopView {
  entity: string;
  // Dual form (see utils/config.ts): retro passes `cfg.walk_times` straight
  // through, and that is `WalkTimes | undefined`.
  lines?: string[] | undefined;
  direction?: "H" | "R" | undefined;
  line_directions?: Record<string, "H" | "R"> | undefined;
  walk_times?: Record<string, number> | undefined;
  /** Modern card only: this stop's own row cap; absent inherits the card's. */
  max_departures?: number | undefined;
}

export interface StopBlockCallbacks {
  toggleLine(entity: string, line: string): void;
  /** Both direction levels write through here, as one atomic change.
   *
   *  They cannot be two independent setters. `line_directions` has no "both"
   *  value — absence means "inherit the stop-wide direction" — so with
   *  `stop.direction` set, clearing a line's override does not give that line
   *  both directions, it silently re-inherits. The block therefore computes
   *  the whole desired state (materialising inherited values and clearing the
   *  stop-wide key when the per-line level takes over) and the editor just
   *  writes it. */
  setDirections(
    entity: string,
    next: { direction: "H" | "R" | null; lineDirections: Record<string, "H" | "R"> },
  ): void;
  setWalkTime(entity: string, key: string, minutes: number | null): void;
  /** `null` clears the stop's own row cap, so the card-wide one applies
   *  again. Omitted by the retro editor; the row itself renders only when
   *  `departures` is passed. */
  setMaxDepartures?(entity: string, count: number | null): void;
  /** Omitted on single-stop cards (retro), where removing the only stop would
   *  leave an unrenderable card. */
  remove?(entity: string): void;
}

interface StopBlockOptions {
  /** 1-based position, shown in the index pill. */
  index: number;
  /** Total stops — the index pill is suppressed when there is only one, since
   *  numbering a list of one is noise. */
  total: number;
  /** Per-line colour overrides from the card config. */
  lineColorOverrides: Record<string, string>;
  /** Card-namespaced translator (`dir_h`, `dir_both`, `entity_missing`, …). */
  t: (key: string) => string;
  /** Editor-namespaced translator (`lines_label`, `walk_time_hint`, …). */
  et: (key: string) => string;
  /** Present only in the editor whose card has a per-stop row cap (modern).
   *  Without it the block renders no departures row at all. */
  departures?: DepartureCapOptions | undefined;
}

/** What the per-stop departures row needs from the card config. */
export interface DepartureCapOptions {
  /** The card-wide `max_departures` a stop without its own number gets. */
  cardValue: number;
  /** Set when the departure list is switched off: the row is greyed out
   *  and says what it needs. */
  disabledNote?: string | undefined;
}

/** What `colorOf` hands each renderer. Mirrors `lineChipColors`'s return. */
type LineColors = { fill: string; ink: string | undefined; text: string | undefined };

/** Chip tokens. `--wl-chip-text` is left unset when the theme polarity is
 *  unknown, so the CSS default (`--primary-text-color`) stands rather than the
 *  fill — legible but hueless, never invisible. Same policy as the cards. */
function chipStyle(c: LineColors): Record<string, string> {
  return {
    "--wl-chip-color": c.fill,
    ...(c.text ? { "--wl-chip-text": c.text } : {}),
    ...(c.ink ? { "--wl-chip-ink": c.ink } : {}),
  };
}

/** Badges are always filled, so they need the fill and its paired ink only. */
function badgeStyle(c: LineColors): Record<string, string> {
  return { background: c.fill, ...(c.ink ? { "--wl-chip-ink": c.ink } : {}) };
}

const WALK_MIN = 1;
const WALK_MAX = 120;
const CAP_MIN = MAX_DEPARTURES_MIN;
const CAP_MAX = MAX_DEPARTURES_MAX;

function attrsOf(hass: HomeAssistant | undefined, entity: string): WienerLinienAttrs | undefined {
  return hass?.states?.[entity]?.attributes;
}

/** Termini reachable in `dir`, optionally narrowed to one line. Feeds the
 *  direction-button labels, which name real destinations rather than the
 *  abstract H/R the API uses — the one v1 affordance worth keeping verbatim. */
function terminiFor(triplets: ReadonlyArray<Triplet>, dir: "H" | "R", line?: string): string[] {
  const out = new Set<string>();
  for (const t of triplets) {
    if (t.direction !== dir) continue;
    if (line && t.line !== line) continue;
    if (t.towards) out.add(t.towards);
  }
  return sorted(out);
}

/** Per-line rows replace the stop-wide control once two or more lines are in
 *  play. Below that the stop-wide control is the only direction picker there
 *  is, so it can never be dropped outright. */
function showPerLineDirections(ctx: { lines: string[]; picked: Set<string> }): boolean {
  return effectiveLines(ctx.lines, ctx.picked).length >= 2;
}

export function renderStopBlock(
  hass: HomeAssistant | undefined,
  stop: StopView,
  opts: StopBlockOptions,
  cb: StopBlockCallbacks,
): TemplateResult {
  const attrs = attrsOf(hass, stop.entity);
  const missing = !attrs;
  const stopName = attrs?.stop_name || stop.entity;
  const lineColors = attrs?.line_colors ?? {};
  // One resolver for every line colour in the block. Returns the fill, the
  // paired ink for filled surfaces, and the lightness-clamped variant for text
  // — so an outlined chip never paints its label in a background colour.
  const scheme = colorSchemeOf(hass);
  const colorOf = (line: string): LineColors =>
    lineChipColors(line, opts.lineColorOverrides, lineColors, scheme, "#5b6470");

  const picked = new Set(stop.lines ?? []);
  // A picked line the stop's own list does not mention is still configured —
  // the integration's tracked lines may have changed under a saved card. Keep
  // it in the list so it gets a chip, a direction row and a walk-time row, and
  // can actually be deselected. Dropping it stranded the config invisibly.
  const known = linesAtStop(attrs);
  const lines = picked.size ? sorted(new Set([...known, ...picked])) : known;
  const triplets = tripletsAtStop(attrs);

  // Per-line vehicle type so each chip carries its mode icon. First-seen wins:
  // Wiener Linien lines have a stable single mode.
  const typeByLine = new Map<string, string>();
  for (const d of attrs?.departures ?? []) {
    if (d.line && d.type && !typeByLine.has(d.line)) typeByLine.set(d.line, d.type);
  }

  const dirStrings = (dir: "H" | "R"): { full: string; short: string } => ({
    full: opts.t(dir === "H" ? "dir_h" : "dir_r"),
    short: opts.t(dir === "H" ? "dir_h_short" : "dir_r_short"),
  });

  return html`
    <section class="wl-section">
      <header class="wl-section-header">
        ${
          opts.total > 1
            ? html`<span class="wl-index" aria-hidden="true">${opts.index}</span>`
            : nothing
        }
        <span class="wl-section-title">${stopName}</span>
      </header>
      <div class="wl-stop-body">
        ${missing ? renderMissing(stop, opts, cb) : nothing}
        ${renderLines(stop, opts, cb, { lines, picked, colorOf, typeByLine })}
        ${
          !missing && lines.length
            ? // Exactly one direction control is shown at a time. Two levels at
              // once read as contradicting each other (the stop-wide row says R
              // while a line row says H), and the stop-wide label degrades into
              // soup at a hub because it pools termini across every line.
              showPerLineDirections({ lines, picked })
              ? renderOverrides(stop, opts, cb, {
                  attrs,
                  triplets,
                  picked,
                  lines,
                  colorOf,
                  dirStrings,
                })
              : renderDirection(stop, opts, cb, { attrs, triplets, picked, lines, dirStrings })
            : nothing
        }
        ${!missing ? renderWalkTimes(stop, opts, cb, { attrs, picked, colorOf, lines, dirStrings }) : nothing}
        ${
          // Hidden on a one-stop card: the card-wide slider already sets that
          // stop's count, and a second control for the same number only
          // raises the question which one wins. A stop that still carries its
          // own number (set in YAML, or left over after the other stops were
          // removed) keeps the row, so the override never governs the card
          // invisibly and can be cleared.
          opts.departures &&
          cb.setMaxDepartures &&
          (opts.total > 1 || stop.max_departures !== undefined)
            ? renderDepartureCap(stop, stopName, opts, opts.departures, (eid, n) =>
                cb.setMaxDepartures?.(eid, n),
              )
            : nothing
        }
      </div>
    </section>
  `;
}

function renderMissing(
  stop: StopView,
  opts: StopBlockOptions,
  cb: StopBlockCallbacks,
): TemplateResult {
  // A stop whose entity vanished keeps its saved config — the user may be
  // mid-rename. Say so explicitly rather than rendering an empty block:
  // ha-form's entity selector flags the row visually but emits no readable
  // error (WCAG 3.3.1).
  return html`
    <ha-alert alert-type="error">
      ${opts.t("entity_missing").replace("{entity}", stop.entity)}
      ${
        cb.remove
          ? html`<button
            type="button"
            slot="action"
            class="wl-add"
            @click=${() => cb.remove?.(stop.entity)}
          >
            ${opts.et("remove_stop")}
          </button>`
          : nothing
      }
    </ha-alert>
  `;
}

function renderLines(
  stop: StopView,
  opts: StopBlockOptions,
  cb: StopBlockCallbacks,
  ctx: {
    lines: string[];
    picked: Set<string>;
    colorOf: (l: string) => LineColors;
    typeByLine: Map<string, string>;
  },
): TemplateResult {
  const { lines, picked, colorOf, typeByLine } = ctx;
  const hint = picked.size
    ? opts
        .et("lines_selected")
        .replace("{n}", String(picked.size))
        .replace("{total}", String(lines.length))
    : opts.et("lines_empty_means_all");

  return html`
    <div class="wl-group">
      <div class="wl-group-head">
        <span class="wl-label wl-label--grow">${opts.et("lines_label")}</span>
        ${lines.length ? html`<span class="wl-note">${hint}</span>` : nothing}
      </div>
      ${
        lines.length
          ? html`<div class="wl-chips">
            ${lines.map((line) => {
              // Empty selection means "all lines", so every chip reads as
              // active — that is what no filter actually shows.
              const on = picked.size === 0 || picked.has(line);
              const icon = lineTypeIcon(typeByLine.get(line));
              return html`<button
                type="button"
                class="wl-chip"
                style=${styleMap(chipStyle(colorOf(line)))}
                aria-pressed=${on ? "true" : "false"}
                aria-label=${opts
                  .et(on ? "line_active_aria" : "line_inactive_aria")
                  .replace("{line}", line)}
                @click=${() => cb.toggleLine(stop.entity, line)}
              >
                ${
                  icon
                    ? html`<span class="wl-chip-mode"
                      ><ha-icon icon=${icon} aria-hidden="true"></ha-icon
                    ></span>`
                    : nothing
                }
                ${line}
              </button>`;
            })}
          </div>`
          : html`<div class="wl-empty">
            <span class="wl-empty-title">${opts.et("no_lines_title")}</span>
            <span class="wl-note">${opts.et("no_lines_hint")}</span>
          </div>`
      }
    </div>
  `;
}

function renderDirection(
  stop: StopView,
  opts: StopBlockOptions,
  cb: StopBlockCallbacks,
  ctx: {
    attrs: WienerLinienAttrs | undefined;
    triplets: ReadonlyArray<Triplet>;
    picked: Set<string>;
    lines: string[];
    dirStrings: (d: "H" | "R") => { full: string; short: string };
  },
): TemplateResult {
  const { attrs, triplets, picked, lines, dirStrings } = ctx;
  const effective = effectiveLines(lines, picked);
  // This control only renders with at most one line in play, so scope the
  // terminus labels to that line. Pooling termini across every line at the
  // stop is what produced labels like
  // "H: Enkplatz U, Grillgasse / Floridsdorf / Michelbeuern - AKH +1".
  const scope = effective.length === 1 ? effective[0] : undefined;
  const dir = stop.direction ?? null;
  // Same three-state surface the per-line rows use — see DirectionSurface.
  // This control is the only direction picker until a second line is in play,
  // so getting the empty case wrong disabled every button it owns.
  const surface: DirectionSurface = directionSurface(attrs, scope);
  const hasH = surface.available.has("H");
  const hasR = surface.available.has("R");
  const onlyOne = surface.oneWay !== null;

  // With one direction served, that is what the card shows whether or not the
  // config says so — reflect it rather than leaving all three buttons unset.
  const activeH = dir === "H" || (dir === null && surface.oneWay === "H");
  const activeR = dir === "R" || (dir === null && surface.oneWay === "R");
  const activeBoth = dir === null && !onlyOne;

  // Changing the stop-wide value drops any override on the lines it governs,
  // so the control the user is looking at is the one that actually applies.
  const commit = (next: "H" | "R" | null): void => {
    const kept: Record<string, "H" | "R"> = {};
    for (const [line, value] of Object.entries(stop.line_directions ?? {})) {
      if (!effective.includes(line)) kept[line] = value;
    }
    cb.setDirections(stop.entity, { direction: next, lineDirections: kept });
  };

  const label = (d: "H" | "R"): string =>
    surface.unknown || surface.available.has(d)
      ? formatDirectionPillLabel(terminiFor(triplets, d, scope), dirStrings(d))
      : `${dirStrings(d).short}: ${opts.et("direction_not_served")}`;

  // Only claim one-way when the data actually says so — see DirectionSurface.
  const note =
    surface.oneWay !== null && effective.length === 1
      ? opts.et("direction_note_one_way").replace("{line}", effective[0] ?? "")
      : "";

  return html`
    <div class="wl-group">
      <span class="wl-label">${opts.et("direction_label")}</span>
      <div class="wl-dirs">
        ${dirButton({
          label: label("H"),
          active: activeH,
          // `unknown` enables both — see DirectionSurface. Only a set that
          // genuinely says one-way disables the other button.
          disabled: !surface.unknown && !hasH,
          title: hasH || surface.unknown ? opts.t("dir_h") : opts.et("direction_unavailable"),
          onClick: () => commit("H"),
        })}
        ${dirButton({
          label: label("R"),
          active: activeR,
          disabled: !surface.unknown && !hasR,
          title: hasR || surface.unknown ? opts.t("dir_r") : opts.et("direction_unavailable"),
          onClick: () => commit("R"),
        })}
        ${dirButton({
          label: opts.t("dir_both"),
          active: activeBoth,
          disabled: onlyOne,
          title: onlyOne ? opts.et("direction_unavailable") : opts.t("dir_both"),
          onClick: () => commit(null),
        })}
      </div>
      ${note ? html`<span class="wl-note">${note}</span>` : nothing}
    </div>
  `;
}

interface DirButtonSpec {
  label: string;
  active: boolean;
  disabled: boolean;
  title: string;
  ariaLabel?: string;
  icon?: string;
  compact?: boolean;
  onClick: () => void;
}

function dirButton(spec: DirButtonSpec): TemplateResult {
  // aria-disabled rather than the `disabled` attribute: a disabled button drops
  // out of the tab order, so a keyboard user sweeping the group never learns
  // the option exists or why it is unavailable. This keeps it focusable and
  // announced, and the click handler no-ops.
  return html`<button
    type="button"
    class=${classMap({ "wl-dir": true, "wl-dir--compact": !!spec.compact })}
    aria-pressed=${spec.active ? "true" : "false"}
    aria-disabled=${spec.disabled ? "true" : "false"}
    aria-label=${spec.ariaLabel ?? spec.label}
    title=${spec.title}
    @click=${(ev: Event) => {
      if (spec.disabled) {
        ev.preventDefault();
        return;
      }
      spec.onClick();
    }}
  >
    ${spec.icon ? html`<ha-icon icon=${spec.icon} aria-hidden="true"></ha-icon>` : spec.label}
  </button>`;
}

function renderOverrides(
  stop: StopView,
  opts: StopBlockOptions,
  cb: StopBlockCallbacks,
  ctx: {
    attrs: WienerLinienAttrs | undefined;
    triplets: ReadonlyArray<Triplet>;
    picked: Set<string>;
    lines: string[];
    colorOf: (l: string) => LineColors;
    dirStrings: (d: "H" | "R") => { full: string; short: string };
  },
): TemplateResult {
  const { attrs, triplets, picked, lines, colorOf, dirStrings } = ctx;
  const effective = effectiveLines(lines, picked);
  const lineDirs = stop.line_directions ?? {};
  const stopDir = stop.direction ?? null;

  /** What a line actually resolves to right now. A line with no override
   *  inherits the stop-wide value, and showing that inherited value is the
   *  point: v1 displayed "both" for every un-overridden line, so the per-line
   *  rows appeared to contradict the stop-wide row above them. */
  const effectiveDir = (line: string): "H" | "R" | null => lineDirs[line] ?? stopDir;

  /** Write the whole picture at once: materialise every line's currently
   *  effective direction, apply the user's change, and clear the stop-wide key.
   *  Clearing it is what makes the "both" button mean both — while
   *  `stop.direction` is set, an absent override re-inherits instead. */
  const commit = (line: string, next: "H" | "R" | null): void => {
    const lineDirections: Record<string, "H" | "R"> = {};
    for (const l of effective) {
      const value = l === line ? next : effectiveDir(l);
      if (value) lineDirections[l] = value;
    }
    // Overrides for lines outside the current selection are none of this
    // control's business — carry them through untouched.
    for (const [l, value] of Object.entries(lineDirs)) {
      if (!effective.includes(l)) lineDirections[l] = value;
    }
    cb.setDirections(stop.entity, { direction: null, lineDirections });
  };

  return html`
    <div class="wl-group">
      <span class="wl-label">${opts.et("direction_label")}</span>
      ${effective.map((line) => {
        // Empty set enables both; only a set that genuinely says one-way
        // disables the other. See DirectionSurface. Shared with the stop-wide
        // control above so the two can't answer this differently.
        const surface = directionSurface(attrs, line);
        const cur = effectiveDir(line);
        const hasH = surface.available.has("H");
        const hasR = surface.available.has("R");
        const onlyOne = surface.oneWay !== null;
        const unknown = surface.unknown;
        const aria = (d: "H" | "R" | null): string =>
          opts
            .et("per_line_direction_aria")
            .replace("{line}", line)
            .replace(
              "{direction}",
              d === null
                ? opts.t("dir_both")
                : formatDirectionPillLabel(terminiFor(triplets, d, line), dirStrings(d)),
            );
        return html`
          <div class="wl-override-row">
            <span class="wl-badge" style=${styleMap(badgeStyle(colorOf(line)))}
              >${line}</span
            >
            <div class="wl-dirs">
              ${dirButton({
                label: dirStrings("H").short,
                active: cur === "H" || (cur === null && surface.oneWay === "H"),
                disabled: !unknown && !hasH,
                compact: true,
                title: terminiFor(triplets, "H", line).join(" / ") || opts.t("dir_h"),
                ariaLabel: aria("H"),
                onClick: () => commit(line, "H"),
              })}
              ${dirButton({
                label: dirStrings("R").short,
                active: cur === "R" || (cur === null && surface.oneWay === "R"),
                disabled: !unknown && !hasR,
                compact: true,
                title: terminiFor(triplets, "R", line).join(" / ") || opts.t("dir_r"),
                ariaLabel: aria("R"),
                onClick: () => commit(line, "R"),
              })}
              ${dirButton({
                label: "",
                icon: "mdi:swap-horizontal",
                active: cur === null && !onlyOne,
                disabled: onlyOne,
                compact: true,
                title: opts.t("dir_both"),
                ariaLabel: aria(null),
                onClick: () => commit(line, null),
              })}
            </div>
          </div>
        `;
      })}
    </div>
  `;
}

function renderWalkTimes(
  stop: StopView,
  opts: StopBlockOptions,
  cb: StopBlockCallbacks,
  ctx: {
    attrs: WienerLinienAttrs | undefined;
    picked: Set<string>;
    colorOf: (l: string) => LineColors;
    lines: string[];
    dirStrings: (d: "H" | "R") => { full: string; short: string };
  },
): TemplateResult | typeof nothing {
  const { attrs, picked, colorOf, lines, dirStrings } = ctx;
  const lineDirs = stop.line_directions ?? {};
  const stopDir = stop.direction ?? null;

  // One row per (line, direction) pair, never per terminus — see lineDirKey.
  const pairs = walkTimePairs(attrs, {
    lines,
    picked,
    lineDirections: lineDirs,
    stopDirection: stopDir,
  });
  if (!pairs.length) return nothing;

  return html`
    <div class="wl-group wl-divide">
      <div class="wl-group-head">
        <span class="wl-label wl-label--grow">${opts.et("section_walk_time")}</span>
        <span class="wl-note">${opts.et("walk_time_unit")}</span>
      </div>
      <span class="wl-note">${opts.et("walk_time_hint")}</span>
      <div class="wl-walk-list">
        ${pairs.map((p) => {
          const key = lineDirKey(p.line, p.direction);
          const val = stop.walk_times?.[key];
          const terminus = p.termini.length
            ? p.termini.join(" / ")
            : p.direction === "H" || p.direction === "R"
              ? dirStrings(p.direction).full
              : "";
          const aria = opts
            .et("walk_time_aria")
            .replace("{line}", p.line)
            .replace("{towards}", terminus);
          // The stepper buttons use a real `disabled`, not dirButton's
          // aria-disabled. The two cases differ: an unavailable direction is a
          // choice the user should still hear about and be told the reason for,
          // whereas a stepper at its limit says nothing the value next to it
          // does not already say — so dropping it from the tab order shortens
          // the keyboard sweep instead of hiding an option.
          const bump = (delta: number): void => {
            const next = (val ?? 0) + delta;
            cb.setWalkTime(stop.entity, key, next < WALK_MIN ? null : Math.min(WALK_MAX, next));
          };
          return html`
            <div class="wl-walk-row">
              <span class="wl-badge" style=${styleMap(badgeStyle(colorOf(p.line)))}
                >${p.line}</span
              >
              <span
                class="wl-walk-dest"
                title=${p.termini.length > 1 ? opts.et("walk_time_branching_hint") : terminus}
                >→ ${terminus}</span
              >
              <span class="wl-stepper">
                <button
                  type="button"
                  class="wl-step-btn"
                  ?disabled=${val === undefined}
                  aria-label=${opts.et("walk_time_less_aria").replace("{line}", p.line)}
                  @click=${() => bump(-1)}
                >
                  <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
                </button>
                <input
                  type="number"
                  class="wl-step-value"
                  min=${WALK_MIN}
                  max=${WALK_MAX}
                  step="1"
                  inputmode="numeric"
                  placeholder=${opts.et("walk_time_placeholder")}
                  aria-label=${aria}
                  .value=${live(val !== undefined ? String(val) : "")}
                  @keydown=${swallowEditorKeys}
                  @keyup=${swallowEditorKeys}
                  @keypress=${swallowEditorKeys}
                  @change=${(ev: Event) =>
                    cb.setWalkTime(
                      stop.entity,
                      key,
                      coerceWalkTime(
                        (ev.target as HTMLInputElement).value,
                        `${stop.entity}/${key}`,
                      ),
                    )}
                />
                <button
                  type="button"
                  class="wl-step-btn"
                  ?disabled=${(val ?? 0) >= WALK_MAX}
                  aria-label=${opts.et("walk_time_more_aria").replace("{line}", p.line)}
                  @click=${() => bump(1)}
                >
                  <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
                </button>
              </span>
            </div>
          `;
        })}
      </div>
    </div>
  `;
}

/** The stop's own departure count: a stepper whose empty state shows the
 *  card-wide value as its placeholder, so a stop nobody touched reads as
 *  "inherits" without a switch to say so. Stepping from empty starts at the
 *  inherited value; the reset button clears the key again. */
function renderDepartureCap(
  stop: StopView,
  stopName: string,
  opts: StopBlockOptions,
  cap: DepartureCapOptions,
  set: (entity: string, count: number | null) => void,
): TemplateResult {
  const own = stop.max_departures;
  const shown = own ?? cap.cardValue;
  const disabled = cap.disabledNote !== undefined;
  const fill = (key: string): string =>
    opts.et(key).replace("{stop}", stopName).replace("{n}", String(cap.cardValue));
  const note =
    cap.disabledNote ??
    (own === undefined
      ? fill("stop_departures_inherit")
      : own === 0
        ? fill("stop_departures_zero")
        : fill("stop_departures_own"));
  // Landing on the card value clears the key instead of pinning a copy of it:
  // the field then reads empty with the card value as placeholder, which is
  // exactly what "same as the card" looks like here, and the stop keeps
  // following the slider. A pinned copy would show the same number but stop
  // tracking the slider when it moves.
  const commit = (next: number | null): void => {
    const clamped = next === null ? null : Math.max(CAP_MIN, Math.min(CAP_MAX, next));
    set(stop.entity, clamped === cap.cardValue ? null : clamped);
  };
  const noteId = `wl-cap-note-${opts.index}`;
  return html`
    <div class="wl-group wl-divide">
      <div class="wl-cap-row">
        <span class="wl-label wl-label--grow">${opts.et("stop_departures_label")}</span>
        <button
          type="button"
          class=${classMap({ "wl-icon-btn": true, "wl-cap-reset--idle": own === undefined })}
          aria-label=${fill("stop_departures_reset_aria")}
          title=${fill("stop_departures_reset_aria")}
          ?disabled=${disabled}
          @click=${() => commit(null)}
        >
          <ha-icon icon="mdi:restore" aria-hidden="true"></ha-icon>
        </button>
        <span class="wl-stepper">
          <button
            type="button"
            class="wl-step-btn"
            ?disabled=${disabled || shown <= CAP_MIN}
            aria-label=${fill("stop_departures_less_aria")}
            @click=${() => commit(shown - 1)}
          >
            <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
          </button>
          <input
            type="number"
            class="wl-step-value"
            min=${CAP_MIN}
            max=${CAP_MAX}
            step="1"
            inputmode="numeric"
            placeholder=${String(cap.cardValue)}
            aria-label=${fill("stop_departures_aria")}
            aria-describedby=${noteId}
            ?disabled=${disabled}
            .value=${live(own !== undefined ? String(own) : "")}
            @keydown=${swallowEditorKeys}
            @keyup=${swallowEditorKeys}
            @keypress=${swallowEditorKeys}
            @change=${(ev: Event) => {
              const raw = (ev.target as HTMLInputElement).value.trim();
              const n = raw === "" ? NaN : Number(raw);
              commit(Number.isFinite(n) ? Math.round(n) : null);
            }}
          />
          <button
            type="button"
            class="wl-step-btn"
            ?disabled=${disabled || shown >= CAP_MAX}
            aria-label=${fill("stop_departures_more_aria")}
            @click=${() => commit(shown + 1)}
          >
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
          </button>
        </span>
      </div>
      <span class="wl-note" id=${noteId}>${note}</span>
    </div>
  `;
}

interface StopsTabOptions extends Omit<StopBlockOptions, "index" | "total"> {
  hass: HomeAssistant | undefined;
  stops: readonly StopView[];
  computeLabel: (field: { name: string }) => string;
  computeHelper: (field: { name: string }) => string | undefined;
  onEntitiesChanged: (ev: CustomEvent<{ value: Record<string, unknown> }>) => void;
  callbacks: StopBlockCallbacks;
}

/** The multi-stop editors' Stops tab: the entity picker, then one stop block
 *  per picked stop. The retro editor is single-stop and builds its own. */
export function renderStopsTab(opts: StopsTabOptions): TemplateResult {
  const entities = opts.stops.map((s) => s.entity);
  const blockOpts = (index: number): StopBlockOptions => ({
    index,
    total: opts.stops.length,
    lineColorOverrides: opts.lineColorOverrides,
    t: opts.t,
    et: opts.et,
    departures: opts.departures,
  });
  return html`
    <ha-form
      .hass=${opts.hass}
      .data=${{ entities }}
      .schema=${
        [
          {
            name: "entities",
            required: true,
            selector: {
              entity: {
                multiple: true,
                include_entities: departureBoardOptions(opts.hass, entities),
              },
            },
          },
        ] satisfies ReadonlyArray<HaFormSchema>
      }
      .computeLabel=${opts.computeLabel}
      .computeHelper=${opts.computeHelper}
      @value-changed=${opts.onEntitiesChanged}
    ></ha-form>
    ${opts.stops.map((stop, i) =>
      renderStopBlock(opts.hass, stop, blockOpts(i + 1), opts.callbacks),
    )}
  `;
}
