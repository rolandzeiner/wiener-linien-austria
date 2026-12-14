import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import QrCreator from "qr-creator";
import type { HomeAssistant, LovelaceCardEditor, WindowWithCustomCards } from "./types.js";

import { cardStyles } from "./card-styles.js";
import { registerWlFonts } from "./font-face.js";
import { ATTRIBUTION_FALLBACK, CARD_VERSION, DOMAIN, NIGHTLINE_BG } from "./const.js";
import { pickerText, translate } from "./localize/localize.js";
import { versionBanner } from "./version-banner.js";
import { cardShouldUpdate, deText, isFixedHeight } from "./utils.js";
import {
  LINE_TYPE_METRO,
  LINE_TYPE_S_BAHN,
  headerIconForType,
  lineTypeIcon,
  transferModeOf,
} from "./utils/mot.js";
import type {
  DepartureAttr,
  ElevatorInfoAttr,
  LineColorsMap,
  TrafficInfoAttr,
  WienerLinienAttrs,
  WienerLinienCardConfig,
} from "./types.js";
import {
  chipPalette,
  colorForLine,
  normaliseModernConfig,
  type NormalisedModernConfig,
  type NormalisedModernStop,
} from "./utils/config.js";
import {
  isDisconnected,
  findWienerLinienEntities,
  mergeLineColorsMaps,
  lineColorsFor,
  missingStopIds,
} from "./utils/entities.js";
import { filterDepartures, shouldShowStopsAhead } from "./utils/departures.js";
import { safeDomId, toggleInSet } from "./utils/html.js";
import { stopMapUrl } from "./utils/map-url.js";
import {
  iconForElevatorReason,
  parseEscalatorNotice,
  parseWorksNotice,
  parseTrafficNotice,
  splitLocationPath,
  trimTitleLinePrefix,
  type TrafficNotice,
  type WorksNotice,
} from "./utils/traffic-notice.js";
import { mdiPathForIcon } from "./utils/mdi-paths.js";
import { arrowStep, revealOffset, tabEdges, type TabEdges } from "./utils/tab-scroll.js";
import { formatTime, upcomingStart } from "./utils/time.js";
import { deriveRowState } from "./utils/row-state.js";
import {
  needsRunTimes,
  runTimeKey,
  runTimesAnswered,
  runTimesFailed,
  skipUntilText,
  stopEta,
  stopVerdict,
  viennaClockAt,
  type RunTimesAnswer,
  type RunTimesState,
  type StopEta,
  type StationNotice,
  type StopSkip,
} from "./utils/run-times.js";
import { splitHeroAndRows } from "./utils/hero-group.js";
import {
  accentTextColor,
  colorSchemeOf,
  contrastRatio,
  mixOver,
  NEUTRAL_ACCENT_TEXT,
} from "./utils/color.js";

// Eager import — a dynamic `await import("./editor.js")` would race
// HA's synchronous `document.createElement('…-editor')` call when the
// editor opens for the first time.
import "./editor.js";

// Dedupe by type so a double-load (cache-bust race, HMR, duplicate
// resource registration) doesn't surface the card twice in the picker.
{
  const win = window as unknown as WindowWithCustomCards;
  win.customCards = win.customCards ?? [];
  if (!win.customCards.some((c) => c.type === "wiener-linien-austria-card")) {
    win.customCards.push({
      type: "wiener-linien-austria-card",
      name: "Wiener Linien Austria",
      description: pickerText("picker_modern"),
      preview: true,
      // HA 2026.6 entity-first picker: only suggest this card for
      // sensors owned by this integration. Older HA ignores the key.
      getEntitySuggestion: (hass: HomeAssistant, entityId: string) => {
        if (!entityId.startsWith("sensor.")) return null;
        if (hass?.entities?.[entityId]?.platform !== "wiener_linien_austria") {
          return null;
        }
        return {
          config: {
            type: "custom:wiener-linien-austria-card",
            entities: [entityId],
          },
        };
      },
    });
  }
}

// Unknown vehicle types fall back to the bus prefix — most Wien stops
// are bus stops.
/** Space kept between a revealed tab and the strip's edge: the width of
 *  the edge fade the scroll arrow sits in. Matches `--wl-tab-fade` in
 *  card-styles.ts. */
const TAB_FADE_INSET_PX = 56;

function platformLabelKey(type: string | undefined): string {
  if (type === LINE_TYPE_METRO || type === LINE_TYPE_S_BAHN) {
    return "platform_short_rail";
  }
  return "platform_short_bus";
}

/** A trail's lookups by stop name: the estimated arrival, and whether the
 *  train goes through without a call. */
interface StopTimes {
  eta(stopName: string): StopEta | null;
  skip(stopName: string): StopSkip | null;
  /** The works notice behind a skipped stop, where one explains it. */
  notice(stopName: string): StationNotice | null;
}

// Cache `Intl.DateTimeFormat` instances by IANA timezone — building one
// per call is surprisingly expensive (~hundreds of µs on Safari WebKit),
// and `_isNightlineHour` is invoked from inside `_renderStopAhead` for
// every departure on every panel on every render. With a busy 4-stop
// dashboard that's >150 instantiations per render; caching collapses
// to a single lookup once the active timezone has been seen.
const _nightlineHourFormatters = new Map<string, Intl.DateTimeFormat>();

function _nightlineHourFormatter(tz: string): Intl.DateTimeFormat {
  let fmt = _nightlineHourFormatters.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    _nightlineHourFormatters.set(tz, fmt);
  }
  return fmt;
}

/** One lift or escalator outage as the card lists it. `planned` is when an
 *  outage only announced begins, null for one that is out now. */
interface OutageRow {
  info: ElevatorInfoAttr;
  kind: "elevator" | "escalator";
  planned: number | null;
}

/** Icon and label for a broken escalator, by the way it runs. MDI has no
 *  crossed-out escalator, so the direction is the icon: an escalator that
 *  no longer carries people up matters more than one that no longer
 *  carries them down. Keys written out so each is findable. */
const ESCALATOR_LOOK = {
  up: { icon: "mdi:escalator-up", label: "escalator_up" },
  down: { icon: "mdi:escalator-down", label: "escalator_down" },
  both: { icon: "mdi:escalator", label: "escalator_both" },
  unknown: { icon: "mdi:escalator", label: "escalator" },
} as const;

@customElement("wiener-linien-austria-card")
export class WienerLinienAustriaCard extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  // Set by HA: "grid" in a sections view, "panel" in a panel view, unset in
  // the add-card picker and masonry. Reflected so the styles can fill the
  // cell only when there is one (the gated grid-cell rules). Not the card
  // config's own `layout` key.
  @property({ reflect: true }) public layout?: string;

  // Set by HA while the card is the live preview in the edit-card dialog.
  // The version banner stays out of it: reloading from inside the editor
  // throws away the edit.
  @property({ type: Boolean }) public preview = false;

  @state() private _config?: NormalisedModernConfig;
  @state() private _activeTab = 0;
  // Which ends of the tab strip hide more tabs; drives the edge fades and
  // the scroll arrows. Both false while the tabs fit.
  @state() private _tabEdges: TabEdges = { start: false, end: false };
  private _tabResize: ResizeObserver | null = null;
  private _observedTabs: HTMLElement | null = null;
  @state() private _expandedTraffic = new Set<string>();
  @state() private _expandedElevator = new Set<string>();
  // Per-row expanded state for the stops_ahead collapsible. Keyed by
  // `entity|line|direction|towards|time_planned` — `time_planned` is
  // the schedule clock, fixed for the life of a given departure, so
  // panels survive every realtime poll and only "close" when the
  // departure ages out of the board entirely. Falls back to countdown
  // when time_planned is unavailable.
  @state() private _expandedRows = new Set<string>();
  // Per-stop "show non-metro transfers" toggle inside an expanded panel.
  // Keyed by `${rowKey}|${stopIndex}` so each stop on each panel keeps
  // its own state. Hub stops (Karlsplatz, Praterstern) have many
  // tram/bus transfers; collapsing them by default keeps the trail
  // readable, U-Bahn chips always stay inline.
  @state() private _expandedTransfers = new Set<string>();
  @state() private _expandedNotices = new Set<string>();
  // Scheduled minutes to the stops ahead, per stop (DIVA), for
  // show_stop_times. Asked for over the run_times WebSocket command the
  // first time a trail is opened; see utils/run-times.ts. Kept across
  // setConfig: the editor's preview calls it on every keystroke.
  @state() private _runTimes: ReadonlyMap<number, RunTimesState> = new Map();
  // Stops with an ask on the wire, so two trails opened at one stop share it.
  private _runTimesInFlight = new Set<number>();
  // The open trails of the current render pass. Collected while rendering
  // (not reactive, like the memos below) and asked for in updated(), which
  // covers the first open, an answer running out under an open trail and a
  // line the answer lacked, all in one place.
  private _runTimeWants: Array<{ diva: number; line: string; direction: string }> = [];
  @state() private _debugTraffic: TrafficInfoAttr[] = [];
  @state() private _debugElevator: Array<ElevatorInfoAttr & { __debug_entity?: string }> = [];
  @state() private _debugEscalator: Array<ElevatorInfoAttr & { __debug_entity?: string }> = [];
  // QR dialog open state, keyed by stop entity_id. null = closed.
  // Per-stop so that in `tabs` layout each tab keeps its own dialog.
  @state() private _qrOpenFor: string | null = null;
  @state() private _devPaletteOpen = false;

  public setConfig(config: WienerLinienCardConfig): void {
    if (!config || typeof config !== "object") {
      throw new Error("wiener-linien-austria-card: config must be an object");
    }
    // Lovelace surfaces the throw verbatim under hui-error-card. Validate
    // the *shape* (not just the type) so a misconfigured YAML produces a
    // clear "what's missing" message instead of a silent empty card.
    const hasEntities = Array.isArray((config as { entities?: unknown }).entities);
    const hasEntity = typeof (config as { entity?: unknown }).entity === "string";
    if (!hasEntities && !hasEntity) {
      throw new Error(
        "wiener-linien-austria-card: 'entities' (array) or legacy 'entity' (string) is required",
      );
    }
    const normalised = normaliseModernConfig(config);
    // If the user configured stops but every single one was rejected
    // (wrong domain, malformed shape), surface that as a Lovelace
    // error card instead of a silent empty board. Per-entry reasons
    // are already in the console via normaliseStopEntry.
    const rawCount = Array.isArray((config as { entities?: unknown }).entities)
      ? (config as { entities: unknown[] }).entities.length
      : hasEntity
        ? 1
        : 0;
    if (rawCount > 0 && normalised.entities.length === 0) {
      throw new Error(
        "wiener-linien-austria-card: every configured entity was rejected (must start with `sensor.`) — see browser console for per-entry details",
      );
    }
    this._config = normalised;
    // Reset per-board UI state on config swap. Expand-Set keys embed
    // entity + time_planned, so a stale key would never re-hit but
    // also never GC.
    this._expandedRows = new Set();
    this._expandedTraffic = new Set();
    this._expandedElevator = new Set();
    this._expandedTransfers = new Set();
    this._expandedNotices = new Set();
    this._qrOpenFor = null;
    this._activeTab = 0;
    this._debugTraffic = [];
    this._debugElevator = [];
    this._debugEscalator = [];
  }

  public getCardSize(): number {
    const n = this._config?.entities.length ?? 1;
    return Math.min(12, 3 + n * 3);
  }

  /** In a cell with a set row count the content scrolls instead of being
   *  cut off (the fixed-height rules in the styles). */
  private get _fixedHeight(): boolean {
    return isFixedHeight(this.layout, this._config, this.getGridOptions().rows);
  }

  public getGridOptions(): {
    columns: number | "full";
    rows: number | "auto";
    min_columns: number;
    min_rows: number;
  } {
    return {
      columns: 12,
      rows: "auto",
      min_columns: 6,
      min_rows: 3,
    };
  }

  public static getConfigElement(): LovelaceCardEditor {
    return document.createElement("wiener-linien-austria-card-editor");
  }

  // HA prepends `type:` itself — including it here yields "custom:custom:…".
  // Return type stays partial for the same reason.
  public static getStubConfig(hass: HomeAssistant): Record<string, unknown> {
    const entities = findWienerLinienEntities(hass);
    // entities[0] is `string | undefined` under noUncheckedIndexedAccess —
    // explicit so an empty discovery doesn't seed the stub with `[undefined]`.
    const first = entities[0];
    return {
      entities: first ? [first] : [],
      max_departures: 6,
    };
  }

  public override connectedCallback(): void {
    super.connectedCallback();
    registerWlFonts();
  }

  protected override willUpdate(changed: PropertyValues): void {
    // Drop the per-render memo BEFORE Lit calls render() so every cycle
    // recomputes `_resolveStops()` / `_isNightlineHour()` exactly once
    // and threads the cached result through the rest of the pass.
    this._resolvedStopsMemo = null;
    this._nightlineHourMemo = null;
    this._runTimeWants = [];
    // Bounds-check `_activeTab` *before* render so we don't mutate
    // reactive state from inside render() (which would queue a redundant
    // update + log a Lit warning in dev mode). Only re-evaluate when
    // either the config or hass changed — _activeTab itself flipping is
    // a user click, never an out-of-bounds source.
    if (!this._config) return;
    if (changed.has("_config") || changed.has("hass")) {
      const stops = this._resolveStops();
      if (stops.length && this._activeTab >= stops.length) {
        this._activeTab = 0;
      }
      // Clear `_qrOpenFor` if the entity it references has been removed
      // from the card config (user reconfigured and dropped that stop).
      // Without this, the saved entity-id lingers and `aria-controls`
      // points at a panel that no longer exists in the DOM.
      if (this._qrOpenFor) {
        const liveEntities = new Set(stops.map((s) => s.entity));
        if (!liveEntities.has(this._qrOpenFor)) {
          this._qrOpenFor = null;
        }
      }
    }
  }

  // Render-scoped memos cleared at the top of every willUpdate so each
  // Lit cycle gets one stable value for _resolveStops / _isNightlineHour
  // (constant within a render; both have measurable per-call cost).
  private _resolvedStopsMemo: NormalisedModernStop[] | null = null;
  private _nightlineHourMemo: boolean | null = null;

  public override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._tabResize?.disconnect();
    this._tabResize = null;
    this._observedTabs = null;
  }

  protected override updated(changed: PropertyValues): void {
    this._syncTabStrip(changed);
    this._requestRunTimes();
    // Re-render the QR canvas only on changes that could flip the
    // target URL: panel-open transition, hass change (late-arriving
    // catalogue coords swap the OSM fallback for a `geo:lat,lon`
    // link), or config change (user picked a different stop).
    // Pre-gating on the relevant property changes keeps `updated()`
    // a no-op for the typical render where nothing QR-relevant moved.
    if (!changed.has("_qrOpenFor") && !changed.has("hass") && !changed.has("_config")) {
      return;
    }
    if (!this._qrOpenFor) return;
    const host = this.renderRoot.querySelector<HTMLElement>(".qr-panel.expanded .qr-canvas");
    if (!host) return;
    const wantText = host.getAttribute("data-qr-text") ?? "";
    const haveText = host.getAttribute("data-qr-rendered-for") ?? "";
    if (wantText && wantText !== haveText) {
      // Don't clear `host` here — `_renderTintedQr` reads
      // `getComputedStyle` before mutating the DOM so the layout
      // engine doesn't have to flush twice (clear + re-append).
      this._renderTintedQr(host);
      host.setAttribute("data-qr-rendered-for", wantText);
    }
  }

  /**
   * Render the QR tinted with the per-station accent colour, then
   * overlay the MOT (mode-of-transport) MDI icon at the centre in
   * the same accent on a small white plate. Uses ecLevel "H"
   * (≈30% damage tolerance) so the obscured centre stays scannable.
   *
   * Accent comes from the closest `.station` ancestor's computed
   * `--wl-accent` — same token the icon-tile, line-badge, and hero
   * tints already track, so the QR shares the colour identity of
   * the station it belongs to.
   */
  private _renderTintedQr(host: HTMLElement): void {
    // Read accent FIRST — `getComputedStyle` triggers a layout flush,
    // and any DOM mutation done before it would force the engine to
    // recompute layout twice (once after our mutation, once for the
    // style read). Reading before any clear/append keeps it to one
    // pass per render.
    const station = host.closest<HTMLElement>(".station");
    const accent = station
      ? getComputedStyle(station).getPropertyValue("--wl-accent").trim() || "#000"
      : "#000";
    // Clear any prior canvas now that we have the accent — the next
    // QrCreator.render appends a fresh canvas, and we don't want a
    // stack of canvases across re-renders.
    while (host.firstChild) host.removeChild(host.firstChild);
    const size = 220;
    QrCreator.render(
      {
        text: host.getAttribute("data-qr-text") ?? "",
        radius: 0,
        // ecLevel "H" tolerates ≈30% damage — required because the
        // MOT-icon overlay obscures ≈18% of the centre modules.
        ecLevel: "H",
        fill: accent,
        background: "#fff",
        size,
      },
      host,
    );
    const canvas = host.querySelector("canvas");
    if (!(canvas instanceof HTMLCanvasElement)) {
      console.error("[wiener-linien-austria-card] QR canvas unavailable");
      return;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      console.error("[wiener-linien-austria-card] QR canvas unavailable");
      return;
    }
    const iconName = host.getAttribute("data-qr-icon") ?? "mdi:bus-stop";
    const iconPath = mdiPathForIcon(iconName);
    // Centred icon footprint: ≈22% of the QR width — stays well inside
    // the H-level error-correction headroom while reading clearly at
    // small sizes.
    const cw = canvas.width;
    const ch = canvas.height;
    const iconRatio = 0.22;
    const iconSize = Math.round(cw * iconRatio);
    const iconX = Math.round((cw - iconSize) / 2);
    const iconY = Math.round((ch - iconSize) / 2);
    // White plate around the icon — gives the QR detector clean
    // module boundaries to recover from rather than mixed accent /
    // icon pixels at the icon edge. Rounded corners (≈20% of icon
    // size) match the rest of the card's visual language; falls
    // through to a sharp rect on browsers without ctx.roundRect
    // (pre-Chrome 99 / Safari 16) so the QR still scans correctly.
    const padding = Math.round(iconSize * 0.18);
    const plateX = iconX - padding;
    const plateY = iconY - padding;
    const plateSize = iconSize + padding * 2;
    const plateRadius = Math.round(iconSize * 0.2);
    ctx.fillStyle = "#fff";
    if (typeof ctx.roundRect === "function") {
      ctx.beginPath();
      ctx.roundRect(plateX, plateY, plateSize, plateSize, plateRadius);
      ctx.fill();
    } else {
      ctx.fillRect(plateX, plateY, plateSize, plateSize);
    }
    // MDI icons use a 24×24 viewBox. Scale to fit the icon area and
    // tint with the same accent the QR modules use.
    ctx.save();
    ctx.translate(iconX, iconY);
    ctx.scale(iconSize / 24, iconSize / 24);
    ctx.fillStyle = accent;
    ctx.fill(new Path2D(iconPath));
    ctx.restore();
  }

  protected override shouldUpdate(changed: PropertyValues): boolean {
    if (!this._config) return false;
    // Watch the configured ids, not the resolved ones: a stop that is
    // missing right now still has to wake the card when it comes back
    // (#125), and the resolved list would never name it.
    return cardShouldUpdate(changed, this.hass, () =>
      (this._config?.entities ?? []).map((s) => s.entity),
    );
  }

  private _lang(): string {
    return this.hass?.language?.startsWith("de") ? "de" : "en";
  }

  private _t(key: string, replacements?: Record<string, string | number>): string {
    return translate(`modern.${key}`, { hassLanguage: this.hass?.language }, replacements);
  }

  // ------------------------------------------------------------------
  // Resolution helpers
  // ------------------------------------------------------------------

  private _resolveStops(): NormalisedModernStop[] {
    if (this._resolvedStopsMemo !== null) return this._resolvedStopsMemo;
    const result = this._computeResolvedStops();
    this._resolvedStopsMemo = result;
    return result;
  }

  /** The configured stops whose sensor is in hass.states. A stop that
   *  isn't (renamed sensor, removed integration entry) is left out here
   *  and named by `missingStopIds`; the card never swaps in another
   *  sensor for it, since a board quietly showing the wrong stop is
   *  worse than one that says what is wrong. */
  private _computeResolvedStops(): NormalisedModernStop[] {
    return (this._config?.entities ?? []).filter((s) => this.hass?.states?.[s.entity]);
  }

  private _attrs(entityId: string): WienerLinienAttrs {
    return this.hass?.states?.[entityId]?.attributes ?? {};
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  // The portfolio's version banner (src/version-banner.ts), first in the
  // ha-card. All four cards ask the one card_version command; the per-card
  // commands stay in the integration for browsers still on an older bundle.
  private _versionBanner(): TemplateResult | typeof nothing {
    return versionBanner(this.hass, {
      domain: DOMAIN,
      version: CARD_VERSION,
      name: "Wiener Linien Austria",
      preview: this.preview,
    });
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this._config) return nothing;
    if (!this.hass) return html`<ha-card><div class="wrap"></div></ha-card>`;
    const fixed = this._fixedHeight;

    const cfg = this._config;
    const stops = this._resolveStops();
    const missing = missingStopIds(this.hass, cfg.entities);
    const useTabs = cfg.layout === "tabs" && stops.length >= 2;

    const attribution = cfg.hide_attribution
      ? ""
      : stops
          .map((s) => this._attrs(s.entity).attribution)
          .find((v): v is string => typeof v === "string" && v.length > 0) || ATTRIBUTION_FALLBACK;

    return html`
      <ha-card class=${fixed ? "fixed-height" : ""}>
        ${this._versionBanner()}
        ${useTabs ? this._renderTabs(stops, this._activeTab) : nothing}
        <div class="wrap">
          ${this._renderMissing(missing)}
          ${
            cfg.show_traffic_info
              ? this._renderTrafficBanner(this._bannerStops(stops, useTabs))
              : nothing
          }
          ${stops.length || !missing.length ? this._renderBody(stops, useTabs) : nothing}
          ${this._renderFooter(attribution)}
        </div>
      </ha-card>
    `;
  }

  private _renderFooter(attribution: string): TemplateResult | typeof nothing {
    const dev = this._isDevMode();
    if (!attribution && !dev) return nothing;
    return html`
      ${
        attribution
          ? html`<div class="foot">
            <span class="timestamp">${attribution}</span>
          </div>`
          : nothing
      }
      ${dev ? this._renderDevModePanel() : nothing}
    `;
  }

  /** Which stops the alert banner speaks for.
   *
   *  The banner sits above the body, outside the tab panel, so in `tabs`
   *  layout it would otherwise pool the alerts of every configured stop
   *  and show them under whichever tab is open — a Taubstummengasse
   *  disruption announced on the Westbahnhof tab. Scope it to the stop
   *  the reader is actually looking at. In `stacked` layout every stop is
   *  on screen at once, so the pooled banner is right as it stands.
   */
  private _bannerStops(stops: NormalisedModernStop[], useTabs: boolean): NormalisedModernStop[] {
    if (!useTabs || !stops.length) return stops;
    // Same clamp as _renderBody — willUpdate keeps _activeTab in range.
    return [stops[this._activeTab] ?? stops[0]!];
  }

  private _renderBody(stops: NormalisedModernStop[], useTabs: boolean): TemplateResult {
    if (!stops.length) return this._renderEmpty();
    if (useTabs) {
      // willUpdate clamps `_activeTab` to a valid index whenever stops
      // changes, so this lookup is safe — the `?? stops[0]` is belt-and-
      // braces against the strict-flag noUncheckedIndexedAccess narrowing
      // (and against any race where willUpdate hasn't fired yet).
      const active = stops[this._activeTab] ?? stops[0]!;
      return html`${this._renderStop(active, this._activeTab)}`;
    }
    return html`${stops.map((s) => this._renderStop(s))}`;
  }

  /** One warning per missing sensor, the way HA's own cards name an
   *  entity they can't find (hui-warning, which isn't public API; ha-alert
   *  is the same component family and look). ha-alert carries
   *  role="alert", so no role on the wrapper. The id is in the text:
   *  it is what the user has to go and look up. */
  private _renderMissing(missing: readonly string[]): TemplateResult | typeof nothing {
    if (!missing.length) return nothing;
    return html`${missing.map(
      (eid) =>
        html`<ha-alert alert-type="warning">${this._t("entity_missing", { entity: eid })}</ha-alert>`,
    )}`;
  }

  private _renderEmpty(): TemplateResult {
    const available = findWienerLinienEntities(this.hass);
    const key = available.length ? "no_entities_picked" : "no_entities_available";
    return html`<div class="empty" role="status" aria-live="polite">${this._t(key)}</div>`;
  }

  private _renderTabs(stops: NormalisedModernStop[], activeIndex: number): TemplateResult {
    const edges = this._tabEdges;
    // The arrows are a pointer shortcut. Keyboard users already move
    // through the tablist with the arrow keys, Home and End, and selecting
    // a tab scrolls it into view, so the buttons stay out of the tab order
    // and away from screen readers rather than adding two stops that
    // repeat what the tabs do.
    const arrow = (side: "start" | "end"): TemplateResult => html`<button
      type="button"
      class=${classMap({
        "tab-scroll": true,
        [`tab-scroll--${side}`]: true,
        visible: edges[side],
      })}
      tabindex="-1"
      aria-hidden="true"
      @click=${() => this._scrollTabs(side)}
    >
      <ha-icon icon=${side === "start" ? "mdi:chevron-left" : "mdi:chevron-right"}></ha-icon>
    </button>`;
    return html`
      <div class="tabbar">
        <div
          class=${classMap({
            "tabs-viewport": true,
            "fade-start": edges.start,
            "fade-end": edges.end,
          })}
        >
        ${arrow("start")}
        <div class="tabs" role="tablist" @scroll=${this._measureTabs}>
        ${stops.map((s, i) => {
          const attrs = this._attrs(s.entity);
          const label = attrs.stop_name || attrs.friendly_name || s.entity;
          const classes = { tab: true, active: i === activeIndex };
          const selected = i === activeIndex;
          return html`<button
            type="button"
            role="tab"
            id=${`wl-tab-${i}`}
            aria-controls=${`wl-tabpanel-${i}`}
            class=${classMap(classes)}
            aria-selected=${selected ? "true" : "false"}
            tabindex=${selected ? "0" : "-1"}
            title=${label}
            @click=${() => this._setActiveTab(i)}
            @keydown=${(ev: KeyboardEvent) => this._onTabKeydown(ev, i, stops.length)}
          >${label}</button>`;
        })}
        </div>
        ${arrow("end")}
        </div>
        ${this._renderTabActions(stops, activeIndex)}
      </div>
    `;
  }

  /** Tab-strip home for the QR + map actions.
   *
   *  Only used when `hide_header` is set — otherwise the header owns
   *  them and rendering here too would duplicate the pair. The strip is
   *  a card-level sibling of the body, so unlike the header path the
   *  active stop's geo data has to be resolved here rather than
   *  inherited from `_renderStop`. Both helpers are pure functions of
   *  (title, lat, lon), so this stays a derivation, not a second source
   *  of truth.
   *
   *  The slot keeps a fixed width whenever the config asks for a QR
   *  button: a stop with no coordinates yields `geoUri === null` and
   *  drops the button, and without the reservation the tabs
   *  (`flex: 1 0 auto`) would visibly re-flow as you switch between a
   *  stop that has coordinates and one that doesn't. */
  private _renderTabActions(
    stops: NormalisedModernStop[],
    activeIndex: number,
  ): TemplateResult | typeof nothing {
    if (!this._config!.hide_header) return nothing;
    const active = stops[activeIndex] ?? stops[0];
    if (!active) return nothing;

    const attrs = this._attrs(active.entity);
    const title = attrs.stop_name || attrs.friendly_name || active.entity;
    const mapUrl = stopMapUrl(title, attrs.latitude, attrs.longitude);
    const geoUri = this._stopGeoUri(title, attrs.latitude, attrs.longitude);
    const qrConfigured = this._config!.show_qr_button;
    const showQrButton = qrConfigured && geoUri !== null;
    if (!mapUrl && !showQrButton) return nothing;

    return html`<div
      class=${classMap({ "tab-actions": true, reserved: qrConfigured })}
    >
      ${this._renderStopActions(active.entity, title, mapUrl, showQrButton)}
    </div>`;
  }

  private _setActiveTab(i: number): void {
    if (!Number.isFinite(i)) return;
    const stops = this._resolveStops();
    // Clamp at the setter — keyboard nav already wraps via modulo, but
    // a future caller (or a stale event after Reconfigure shrunk the
    // stop list) could otherwise queue an out-of-bounds activeTab that
    // willUpdate would have to reset on the next cycle.
    const clamped = Math.max(0, Math.min(stops.length - 1, Math.floor(i)));
    if (clamped === this._activeTab) return;
    // If the QR panel was open on the previous tab, carry that
    // expanded state to the new tab so the user doesn't have to
    // re-tap the QR button after switching. Stops a config away
    // from `layout: tabs` would have at most one station to begin
    // with, so this only applies in tabs mode by definition.
    const prevEntity = stops[this._activeTab]?.entity;
    const nextEntity = stops[clamped]?.entity;
    if (prevEntity && nextEntity && this._qrOpenFor === prevEntity) {
      this._qrOpenFor = nextEntity;
    }
    this._activeTab = clamped;
  }

  /** Keep the tab strip's edge state current and the active tab in view.
   *
   *  Runs after every render. The strip element can come and go (a
   *  config switching layouts, the stop list dropping below two), so the
   *  observer follows whichever `.tabs` is in the DOM now. Measuring on
   *  each render as well catches a stop name changing length, which
   *  changes the content width without resizing the strip itself. */
  private _syncTabStrip(changed: PropertyValues): void {
    const tabs = this.renderRoot.querySelector<HTMLElement>(".tabs");
    const appeared = tabs !== this._observedTabs;
    if (appeared) {
      this._tabResize?.disconnect();
      this._observedTabs = tabs;
      if (tabs && typeof ResizeObserver !== "undefined") {
        this._tabResize ??= new ResizeObserver(() => this._measureTabs());
        this._tabResize.observe(tabs);
      }
    }
    if (!tabs) return;
    this._measureTabs();
    if (appeared || changed.has("_activeTab")) {
      this._revealActiveTab(tabs, !appeared);
    }
  }

  private _measureTabs = (): void => {
    const tabs = this._observedTabs;
    if (!tabs) return;
    const next = tabEdges(tabs.scrollLeft, tabs.clientWidth, tabs.scrollWidth);
    if (next.start !== this._tabEdges.start || next.end !== this._tabEdges.end) {
      this._tabEdges = next;
    }
  };

  /** Scroll the strip just far enough to show the active tab clear of
   *  the edge fade. Sets `scrollLeft` directly rather than calling
   *  `scrollIntoView`, which would also scroll the dashboard to bring
   *  the card on screen: on first render the card may well be below
   *  the fold, and the page must not jump to it. */
  private _revealActiveTab(tabs: HTMLElement, smooth: boolean): void {
    if (getComputedStyle(tabs).direction === "rtl") return;
    const tab = tabs.querySelectorAll<HTMLElement>('[role="tab"]')[this._activeTab];
    if (!tab) return;
    const target = revealOffset(
      tab.offsetLeft,
      tab.offsetWidth,
      tabs.scrollLeft,
      tabs.clientWidth,
      tabs.scrollWidth,
      TAB_FADE_INSET_PX,
    );
    if (target === null) return;
    tabs.scrollTo({ left: target, behavior: smooth ? this._scrollBehavior() : "auto" });
  }

  private _scrollTabs(side: "start" | "end"): void {
    const tabs = this._observedTabs;
    if (!tabs) return;
    const rtl = getComputedStyle(tabs).direction === "rtl";
    const toStart = (side === "start") !== rtl;
    const step = arrowStep(tabs.clientWidth);
    tabs.scrollBy({ left: toStart ? -step : step, behavior: this._scrollBehavior() });
  }

  private _scrollBehavior(): ScrollBehavior {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  private _onTabKeydown(ev: KeyboardEvent, index: number, count: number): void {
    let next = index;
    switch (ev.key) {
      case "ArrowRight":
        next = (index + 1) % count;
        break;
      case "ArrowLeft":
        next = (index - 1 + count) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    ev.preventDefault();
    this._setActiveTab(next);
    this.updateComplete
      .then(() => {
        const tabs = this.shadowRoot?.querySelectorAll<HTMLButtonElement>('.tabs [role="tab"]');
        tabs?.[next]?.focus();
      })
      .catch((err) => {
        console.warn("[wiener-linien-austria-card] tab focus skipped", err);
      });
  }

  /** The `<header>` block of the stop section: icon tile, title +
   *  subtitle, action buttons (QR + open-in-maps). Self-contained
   *  except for the locals it shares with the hero block (heroLead,
   *  headerIcon) — those stay computed in `_renderStop`. */
  private _renderStopHeader(
    stopCfg: NormalisedModernStop,
    apiName: string | undefined,
    title: string,
    heroLead: DepartureAttr | undefined,
    headerIcon: string,
    mapUrl: string | null,
    showQrButton: boolean,
  ): TemplateResult {
    return html`<header class="head">
      <span class="icon-tile" aria-hidden="true">
        <ha-icon icon=${headerIcon}></ha-icon>
      </span>
      <div class="title-block">
        <h3 class="title">${deText(apiName, stopCfg.entity)}</h3>
        ${heroLead?.line ? html`<p class="subtitle">${deText(heroLead.towards)}</p>` : nothing}
      </div>
      ${
        mapUrl || showQrButton
          ? html`<div class="head-actions">
            ${this._renderStopActions(stopCfg.entity, title, mapUrl, showQrButton)}
          </div>`
          : nothing
      }
    </header>`;
  }

  /** The QR toggle + open-in-maps pair, without a container — the two
   *  call sites bring their own. Normally they sit in `<header>`; when
   *  `hide_header` is set they move to the tab strip instead, which is
   *  why this takes a bare entity id rather than the stop config. */
  private _renderStopActions(
    entity: string,
    title: string,
    mapUrl: string | null,
    showQrButton: boolean,
  ): TemplateResult {
    const openInMaps = this._t("open_in_maps");
    const qrOpenLabel = this._t("qr_open");
    return html`
      ${
        showQrButton
          ? html`<button
            type="button"
            class=${classMap({
              "icon-action": true,
              "qr-toggle": true,
              expanded: this._qrOpenFor === entity,
            })}
            title=${qrOpenLabel}
            aria-label="${qrOpenLabel}: ${title}"
            aria-expanded=${this._qrOpenFor === entity ? "true" : "false"}
            aria-controls="wl-qr-${safeDomId(entity)}"
            @click=${() => this._toggleQrFor(entity)}
          ><ha-icon icon="mdi:qrcode" aria-hidden="true"></ha-icon></button>`
          : nothing
      }
      ${
        mapUrl
          ? html`<a
            class="icon-action"
            href=${mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            title=${openInMaps}
            aria-label="${openInMaps}: ${title}"
          ><ha-icon icon="mdi:map-marker" aria-hidden="true"></ha-icon></a>`
          : nothing
      }
    `;
  }

  /** The hero block: big countdown number + per-entry chip rows. The
   *  hero panels (stops_ahead detail) are interleaved with the entries
   *  via `_renderHeroPanelForEntry`. */
  private _renderStopHero(
    stopCfg: NormalisedModernStop,
    heroGroup: DepartureAttr[],
    heroValue: string,
    heroUnit: string,
  ): TemplateResult {
    return html`<div class="hero-host">
      <div class="hero">
        <div class="hero-time" aria-live="polite" aria-atomic="true">
          <span class="hero-min">${heroValue}</span>
          ${heroUnit ? html`<span class="hero-unit">${heroUnit}</span>` : nothing}
        </div>
        ${heroGroup.flatMap((d) => [
          this._renderHeroEntry(d, stopCfg.entity),
          this._renderHeroPanelForEntry(d, stopCfg.entity),
        ])}
      </div>
    </div>`;
  }

  private _renderStop(stopCfg: NormalisedModernStop, tabIndex?: number): TemplateResult {
    const attrs = this._attrs(stopCfg.entity);
    const apiName = attrs.stop_name || attrs.friendly_name;
    const title = apiName || stopCfg.entity;
    const departures = Array.isArray(attrs.departures) ? attrs.departures : [];
    const filtered = filterDepartures(departures, {
      ...stopCfg,
      accessibility_only: this._config!.accessibility_only,
    });

    const outages = this._outagesFor(stopCfg, attrs);

    const mapUrl = stopMapUrl(title, attrs.latitude, attrs.longitude);
    // Phone-first QR target: geo: URI hands off to the user's default
    // maps app (Apple Maps, Organic Maps, OsmAnd, …), no Google preference.
    // Stays null when coords are missing — falling back to the OSM web
    // URL would make the QR open a browser tab, breaking the button's
    // "hands off to your maps app" promise. The button is suppressed
    // instead.
    const geoUri = this._stopGeoUri(title, attrs.latitude, attrs.longitude);
    // Click target stays on the HTTPS stadtplan URL across all devices.
    // The HA Companion app embeds the dashboard in a WebView whose
    // navigation interceptor only forwards http(s):// schemes to the
    // OS — geo: URIs are silently dropped, so a tap on the map button
    // would do nothing for most phone users (HA's primary mobile
    // surface). Desktop browsers and the QR-scan path still get the
    // full open-in-maps-app handoff: the QR encodes the geo: URI
    // separately, and OS camera apps decode + open it at the OS level
    // regardless of which app rendered the QR.
    const showQrButton = this._config!.show_qr_button && geoUri !== null;
    // Where the toggle lives: the header normally, the tab strip when
    // the header is hidden. `tabIndex` is only passed in tabs mode, so
    // it doubles as "a tab strip exists". With neither, nothing can
    // expand the panel — render no panel rather than leaving an
    // unreachable one in the DOM.
    const hasQrToggle = !this._config!.hide_header || tabIndex !== undefined;

    // A stop's own row cap wins over the card-wide one (issue #137): one line
    // at a change station needs two rows, a hub with alternatives needs more.
    const maxDepartures = stopCfg.max_departures ?? this._config!.max_departures;
    const { heroGroup, heroLead, rows } = splitHeroAndRows(filtered, {
      showHeroMetric: this._config!.show_hero_metric,
      maxDepartures,
    });
    // Records the coordinator dropped this poll because upstream stopped
    // advancing them. Drives both the "some lines are missing" note above
    // a partially-filled list and the empty-state copy below it.
    const staleDropped = typeof attrs.stale_departures === "number" ? attrs.stale_departures : 0;

    const lineColors = lineColorsFor(this.hass, stopCfg.entity);
    const accent = heroLead
      ? colorForLine(heroLead.line || "", this._config!.line_colors, lineColors)
      : "var(--primary-color)";
    const headerIcon = headerIconForType(heroLead?.type);

    const cd = heroLead && Number.isFinite(heroLead.countdown) ? heroLead.countdown : null;
    const heroValue = cd === null ? "—" : cd <= 0 ? this._t("now") : String(cd);
    const heroUnit = cd !== null && cd > 0 ? this._t("min") : "";

    const accentText = accentTextColor(accent, this._colorScheme());

    const isPanel = tabIndex !== undefined;
    return html`
      <section
        class="station"
        style="--wl-accent: ${accent};${accentText ? ` --wl-accent-text: ${accentText};` : ""}"
        id=${isPanel ? `wl-tabpanel-${tabIndex}` : nothing}
        role=${isPanel ? "tabpanel" : nothing}
        aria-labelledby=${isPanel ? `wl-tab-${tabIndex}` : nothing}
        tabindex=${isPanel ? "0" : nothing}
        aria-label=${title}
      >
        ${
          this._config!.hide_header
            ? nothing
            : this._renderStopHeader(
                stopCfg,
                apiName,
                title,
                heroLead,
                headerIcon,
                mapUrl,
                showQrButton,
              )
        }
        ${
          showQrButton && geoUri && hasQrToggle
            ? this._renderQrPanel(
                stopCfg.entity,
                title,
                geoUri,
                headerIcon,
                this._qrOpenFor === stopCfg.entity,
              )
            : nothing
        }

        ${
          this._config!.show_hero_metric && heroLead
            ? this._renderStopHero(stopCfg, heroGroup, heroValue, heroUnit)
            : nothing
        }
        ${outages.length ? this._renderOutages(outages) : nothing}
        ${
          this._config!.show_departures && maxDepartures > 0
            ? rows.length
              ? html`${
                  attrs.connection_lost_since
                    ? html`<div class="stale-note" role="status" aria-live="polite">
                      ${this._t("connection_lost_partial", {
                        time: formatTime(attrs.connection_lost_since, this._lang()),
                      })}
                    </div>`
                    : nothing
                }${
                  staleDropped > 0
                    ? html`<div class="stale-note" role="status" aria-live="polite">
                      ${this._t("stale_feed_partial")}
                    </div>`
                    : nothing
                }
                <ul
                  class="dep-list"
                  role=${
                    // A row with a trail is a button, and a list may hold
                    // nothing but list items: with one in it, the rows are a
                    // labelled group of buttons, each followed by its panel.
                    rows.some((d) => shouldShowStopsAhead(this._config!.show_stops_ahead, d))
                      ? "group"
                      : "list"
                  }
                  aria-label=${this._t("departures_list")}
                >
                  ${rows.map((d, i) => this._renderRow(d, stopCfg.entity, i))}
                </ul>`
              : this._renderEmptyState(stopCfg.entity, attrs, staleDropped)
            : nothing
        }
      </section>
    `;
  }

  /** Empty departure board, with the reason. Four distinct causes, and
   *  conflating them is what made a frozen upstream feed read as a normal
   *  end-of-service board for two and a half days (issue #103):
   *
   *  - no connection — polling is failing, so there is no current answer
   *    to read. Said outright, so an API outage doesn't look like a broken
   *    install; the integration's Repairs issue says whose fault it is.
   *  - stale feed — the coordinator dropped every record because upstream
   *    stopped advancing their planned times. Named explicitly, because
   *    the user's first instinct is otherwise that the card is broken.
   *  - end of service — the API answered (server_time present) and the
   *    stop genuinely has nothing left tonight.
   *  - loading — no poll has landed yet: after a restart the first one
   *    comes once Home Assistant has started.
   */
  private _renderEmptyState(
    entity: string,
    attrs: WienerLinienAttrs,
    staleDropped: number,
  ): TemplateResult {
    if (isDisconnected(this.hass, entity)) {
      return html`<div class="empty stale" role="status" aria-live="polite">
        <div class="empty-title">${this._t("unavailable")}</div>
        <div class="empty-detail">${this._t("unavailable_detail")}</div>
      </div>`;
    }
    if (staleDropped > 0) {
      const frozenAt = attrs.stale_since ? formatTime(attrs.stale_since, this._lang()) : "";
      return html`<div class="empty stale" role="status" aria-live="polite">
        <div class="empty-title">${this._t("stale_feed")}</div>
        <div class="empty-detail">${this._t("stale_feed_detail")}</div>
        ${
          frozenAt
            ? html`<div class="empty-meta">
              ${this._t("stale_feed_since", { time: frozenAt })}
            </div>`
            : nothing
        }
      </div>`;
    }
    return html`<div class="empty" role="status" aria-live="polite">
      ${this._t(attrs.server_time ? "betriebsschluss" : "loading")}
    </div>`;
  }

  /** The lift and escalator outages a stop shows, each kind only with its
   *  switch on: what is out now first, then what is only announced, soonest
   *  first. Among what is out now, lifts lead, since for someone who needs
   *  one there is no way round. */
  private _outagesFor(stopCfg: NormalisedModernStop, attrs: WienerLinienAttrs): OutageRow[] {
    const cfg = this._config!;
    const now = Date.now();
    const own = (
      real: ElevatorInfoAttr[] | undefined,
      debug: Array<ElevatorInfoAttr & { __debug_entity?: string }>,
      kind: OutageRow["kind"],
    ): OutageRow[] =>
      [
        ...(Array.isArray(real) ? real : []),
        ...debug.filter((e) => e.__debug_entity === stopCfg.entity),
      ].map((info) => ({ info, kind, planned: upcomingStart(info.time_start, now) }));
    const rows = [
      ...(cfg.show_elevator_info ? own(attrs.elevator_info, this._debugElevator, "elevator") : []),
      ...(cfg.show_escalator_info
        ? own(attrs.escalator_info, this._debugEscalator, "escalator")
        : []),
    ];
    // Array.prototype.sort is stable, so among the outages that are out now
    // (all key 0) lifts stay ahead of escalators.
    rows.sort((a, b) => (a.planned ?? 0) - (b.planned ?? 0));
    return rows;
  }

  private _renderOutages(rows: OutageRow[]): TemplateResult {
    return html`
      <div class="alert-list">
        ${rows.map((row) => this._renderOutage(row))}
      </div>
    `;
  }

  private _renderOutage({ info: e, kind, planned }: OutageRow): TemplateResult {
    const location = e.description || e.station || "";
    // An escalator's text is a sentence, not a path: the direction it runs
    // in is the part that matters, so it leads as the icon and the label.
    const escalator = kind === "escalator" ? parseEscalatorNotice(location) : null;
    const look = escalator ? ESCALATOR_LOOK[e.direction ?? "unknown"] : null;
    const kindLabel = look ? this._t(look.label) : "";
    const detail = this._renderOutageDetail(e, escalator?.notes ?? []);
    const hasDetail = detail !== nothing;
    const key = `${kind}:${e.name}`;
    const expanded = this._expandedElevator.has(key);
    const classes = {
      alert: true,
      expanded,
      planned: planned !== null,
      "no-detail": !hasDetail,
    };
    return html`
      <div
        class=${classMap(classes)}
        role=${hasDetail ? "button" : "group"}
        tabindex=${hasDetail ? "0" : "-1"}
        aria-expanded=${hasDetail ? (expanded ? "true" : "false") : nothing}
        aria-label=${[kindLabel, escalator ? escalator.where : location].filter(Boolean).join(", ")}
        @click=${() => hasDetail && this._toggleElevator(key)}
        @keydown=${(ev: KeyboardEvent) =>
          this._onExpanderKeydown(ev, hasDetail, () => this._toggleElevator(key))}
      >
        <ha-icon icon=${look ? look.icon : "mdi:elevator-passenger-off"} aria-hidden="true"></ha-icon>
        <div class="alert-body">
          <div class="alert-summary">
            <div class="alert-title">
              ${escalator ? this._renderEscalatorTitle(kindLabel, escalator.where) : this._renderLiftPath(location)}
            </div>
            ${
              planned !== null
                ? html`<div class="alert-meta outage-planned">
                    <ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon>
                    <span>${this._t("outage_planned", { time: formatTime(e.time_start, this._lang()) })}</span>
                  </div>`
                : nothing
            }
          </div>
          ${detail}
        </div>
        ${
          hasDetail
            ? html`<ha-icon class="alert-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>`
            : nothing
        }
      </div>
    `;
  }

  /** "Rolltreppe aufwärts" in the card's language, then the feed's German
   *  for where it runs. */
  private _renderEscalatorTitle(kindLabel: string, where: string): TemplateResult {
    return html`<span>${kindLabel}</span>${
      where ? html` <span lang="de" class="outage-where">${where}</span>` : nothing
    }`;
  }

  /** The lift feed writes the location as a path through the station;
   *  showing the segments separately makes "which lift is this" answerable
   *  at a glance. A location with no separator is a single segment. The
   *  separator's gap is CSS margin, not whitespace, so the `<wbr>` after it
   *  is the only place the line can break there; without it a narrow cell
   *  splits one of the words either side. */
  private _renderLiftPath(location: string): TemplateResult {
    return html`<span lang="de" class="lift-path"
      >${splitLocationPath(location).map(
        (seg, i) =>
          html`${
            i ? html`<span class="lift-path-sep" aria-hidden="true">›</span><wbr />` : nothing
          }<span>${seg}</span>`,
      )}</span
    >`;
  }

  /** What an outage row unfolds to: an escalator's extra sentences, the
   *  reason with its icon, and when it ends. `nothing` when the feed gave
   *  none of them, and the row then doesn't expand. */
  private _renderOutageDetail(
    e: ElevatorInfoAttr,
    notes: string[],
  ): TemplateResult | typeof nothing {
    const reason = e.reason || "";
    const until = formatTime(e.time_end, this._lang());
    if (!reason && !until && !notes.length) return nothing;
    return html`<div class="alert-detail">
      <div class="alert-detail-inner">
        ${
          notes.length
            ? html`<div class="alert-desc" lang="de">
                ${notes.map((note) => html`<p>${note}</p>`)}
              </div>`
            : nothing
        }
        ${
          reason
            ? html`<div class="alert-desc lift-reason">
                <ha-icon icon=${iconForElevatorReason(reason)} aria-hidden="true"></ha-icon>
                <span lang="de">${reason}</span>
              </div>`
            : nothing
        }
        ${
          until
            ? html`<div class="alert-meta">
                <span>${this._t("elevator_until")} ${until}</span>
              </div>`
            : nothing
        }
      </div>
    </div>`;
  }

  private _toggleElevator(key: string): void {
    this._expandedElevator = toggleInSet(this._expandedElevator, key);
  }

  // Shared Enter/Space handler for expander rows whose parent element is
  // a <div role="button"> rather than a real <button>. The nested markup
  // of elevator and traffic rows (icons + description spans) is stable
  // with a div, but keyboard users still need activation — Enter and
  // Space both trigger the click-equivalent.
  private _onExpanderKeydown(ev: KeyboardEvent, hasDetail: boolean, activate: () => void): void {
    if (!hasDetail) return;
    if (ev.key !== "Enter" && ev.key !== " ") return;
    ev.preventDefault();
    activate();
  }

  private _renderTrafficBanner(stops: NormalisedModernStop[]): TemplateResult | typeof nothing {
    const seen = new Set<string>();
    const items: TrafficInfoAttr[] = [];
    for (const s of stops) {
      for (const t of this._attrs(s.entity).traffic_info ?? []) {
        if (seen.has(t.name)) continue;
        seen.add(t.name);
        items.push(t);
      }
    }
    for (const t of this._debugTraffic) {
      if (seen.has(t.name)) continue;
      seen.add(t.name);
      items.push(t);
    }
    if (!items.length) return nothing;
    // Resolve the GTFS palette once per banner render — every sensor
    // publishes the same catalogue, so the result is identical across
    // every traffic item. Previously rebuilt per item.
    const lineColors = mergeLineColorsMaps(
      this.hass,
      this._config!.entities.map((s) => s.entity),
    );
    return html`
      <div class="alert-list">
        ${items.map((t) => this._renderTrafficItem(t, lineColors))}
      </div>
    `;
  }

  /** Lay out a parsed disruption notice: per-line headings, prose, then the
   *  labelled facts as a definition list.
   *
   *  Everything here is a plain Lit text binding — upstream text is escaped
   *  by the template, never interpreted as markup. `lang="de"` because the
   *  OGD feed publishes German only, whatever locale the card runs in;
   *  without it a screen reader in an English UI reads street names with
   *  English phonetics. */
  private _renderTrafficNotice(notice: TrafficNotice): TemplateResult {
    // A lone heading segments nothing — it just restates the line the
    // alert's badge already names (a U1 badge followed by "LINIE U1").
    // Headings earn their keep only from two upwards, where they
    // separate the per-line blocks of a notice covering several lines.
    const headings = notice.blocks.reduce((n, b) => (b.kind === "heading" ? n + 1 : n), 0);
    const blocks = headings > 1 ? notice.blocks : notice.blocks.filter((b) => b.kind !== "heading");

    return html`
      <div class="alert-desc" lang="de">
        ${blocks.map((b) =>
          b.kind === "heading"
            ? html`<p class="alert-desc-heading">${b.text}</p>`
            : html`<p>${b.text}</p>`,
        )}
        ${
          notice.facts.length
            ? html`<dl class="alert-facts">
              ${notice.facts.map(
                (f) => html`<div class="alert-fact">
                  <dt>
                    <ha-icon icon=${f.icon} aria-hidden="true"></ha-icon>${f.label}
                  </dt>
                  <dd>${f.value}</dd>
                </div>`,
              )}
            </dl>`
            : nothing
        }
      </div>
    `;
  }

  private _renderTrafficItem(t: TrafficInfoAttr, lineColors: LineColorsMap): TemplateResult {
    const overrides = this._config!.line_colors;
    // A stop-display notice often names no line; the integration then
    // supplies the tracked lines calling at its platform, so the badge
    // still says which service is affected.
    const related = Array.isArray(t.related_lines) ? t.related_lines : [];
    const inferred = Array.isArray(t.inferred_lines) ? t.inferred_lines : [];
    const lines = related.length ? related : inferred;
    const descSource = t.description_html || t.description || "";
    const notice = parseTrafficNotice(descSource, t.title, t.reason);
    const hasNotice = notice.blocks.length > 0 || notice.facts.length > 0;
    const until = formatTime(t.time_end, this._lang());
    const updatedRaw = formatTime(t.time_last_update, this._lang());
    const created = formatTime(t.time_created, this._lang());
    const updated = updatedRaw && updatedRaw !== created ? updatedRaw : "";
    const hasMeta = Boolean(t.location || until || updated);
    const hasDetail = hasNotice || hasMeta;
    const expanded = this._expandedTraffic.has(t.name);
    const classes = {
      alert: true,
      expanded,
      "no-detail": !hasDetail,
    };
    const trafficAriaLabel = t.title || this._t("traffic_label");
    return html`
      <div
        class=${classMap(classes)}
        role=${hasDetail ? "button" : "group"}
        tabindex=${hasDetail ? "0" : "-1"}
        aria-expanded=${hasDetail ? (expanded ? "true" : "false") : nothing}
        aria-label=${trafficAriaLabel}
        @click=${() => hasDetail && this._toggleTraffic(t.name)}
        @keydown=${(ev: KeyboardEvent) =>
          this._onExpanderKeydown(ev, hasDetail, () => this._toggleTraffic(t.name))}
      >
        <ha-icon icon="mdi:alert-octagon" aria-hidden="true"></ha-icon>
        <div class="alert-body">
          <div class="alert-summary">
            ${
              lines.length
                ? html`<div class="alert-lines">
                  ${lines.map(
                    (l) => html`<span
                      class="alert-line-badge"
                      style=${styleMap(chipPalette(l, overrides, lineColors))}
                    >${l}</span>`,
                  )}
                </div>`
                : nothing
            }
            <!-- The badges above already name the lines, so the title drops
                 the line list it repeats (see trimTitleLinePrefix). -->
            <div class="alert-title">
              ${t.title ? deText(trimTitleLinePrefix(t.title, lines)) : this._t("traffic_label")}
            </div>
          </div>
          ${
            hasDetail
              ? html`<div class="alert-detail">
                <div class="alert-detail-inner">
                  ${hasNotice ? this._renderTrafficNotice(notice) : nothing}
                  ${
                    hasMeta
                      ? html`<div class="alert-meta">
                        ${
                          t.location
                            ? html`<span class="alert-location-chip">
                              <ha-icon icon="mdi:map-marker" aria-hidden="true"></ha-icon>${deText(t.location)}
                            </span>`
                            : nothing
                        }
                        ${until ? html`<span>${this._t("traffic_until")} ${until}</span>` : nothing}
                        ${
                          updated
                            ? html`<span>${this._t("traffic_updated")} ${updated}</span>`
                            : nothing
                        }
                      </div>`
                      : nothing
                  }
                </div>
              </div>`
              : nothing
          }
        </div>
        ${
          hasDetail
            ? html`<ha-icon class="alert-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>`
            : nothing
        }
      </div>
    `;
  }

  private _toggleTraffic(name: string): void {
    this._expandedTraffic = toggleInSet(this._expandedTraffic, name);
  }

  /** Resolve the expand-to-show-stops_ahead state for a departure rendered
   *  either in the hero block or in the row list. Both surfaces share the
   *  same `rowKey`, so opening the panel from one leaves the same panel
   *  open on the other when both currently surface the same departure. */
  private _expandState(
    d: DepartureAttr,
    entityId: string,
    kind: "hero" | "row",
  ): {
    hasStopsAhead: boolean;
    rowKey: string;
    expanded: boolean;
    panelId: string;
    ariaLabel: string;
  } {
    const hasStopsAhead = shouldShowStopsAhead(this._config!.show_stops_ahead, d);
    const rowKey = this._rowKey(d, entityId);
    const expanded = hasStopsAhead && this._expandedRows.has(rowKey);
    const panelId = this._panelId(d, entityId, kind);
    const ariaLabelKey = expanded ? "stops_ahead_aria_hide" : "stops_ahead_aria_show";
    const ariaLabel = hasStopsAhead
      ? this._t(ariaLabelKey, {
          line: d.line || "?",
          towards: d.towards || "",
        })
      : "";
    return { hasStopsAhead, rowKey, expanded, panelId, ariaLabel };
  }

  /** The shared `<ol>` body rendered inside both the hero detail panel
   *  and the row detail panel. Wrappers (`<div class="hero-detail">` /
   *  `<li class="dep-row-detail">`) differ because each lives in a
   *  different container, but the inner stops list is identical. */
  private _renderStopsAheadInner(
    stops: NonNullable<DepartureAttr["stops_ahead"]>,
    currentLine: string,
    rowKey: string,
    entityId: string,
    times: StopTimes | null,
  ): TemplateResult {
    const overrides = this._config!.line_colors;
    const lineColors = lineColorsFor(this.hass, entityId);
    const etas = stops.map((s) => (times ? times.eta(s.name) : undefined));
    // A late departure is late at every stop, so the trail is struck through
    // as a whole: one stop without a time then keeps a slot as wide as the
    // others' two, and the names stay in a column.
    const struck = this._config!.show_delay && etas.some((eta) => eta?.planned !== undefined);
    return html`
      <ol
        class="stops-ahead"
        style=${styleMap({
          "--stops-ahead-line": colorForLine(currentLine, overrides, lineColors),
        })}
      >
        ${stops.map((s, idx) =>
          this._renderStopAhead(
            s,
            idx,
            rowKey,
            overrides,
            lineColors,
            etas[idx],
            struck,
            times?.skip(s.name) ?? null,
            times?.notice(s.name) ?? null,
          ),
        )}
      </ol>
    `;
  }

  /** The estimated arrival per stop of a departure's trail, and the stations
   *  it passes without a call, or null when the trail shows no times: the
   *  option is off, the stop or the row can't be asked for, or the answer
   *  has no such line.
   *
   *  An open trail is noted in `_runTimeWants` for `updated()` to ask about.
   *  A closed one is not, but still renders whatever is already held, so
   *  opening it doesn't pop the times in.
   *
   *  Before the first answer for the stop the lookup yields null for every
   *  stop, which renders the time column empty: the names then sit where
   *  they will once the times arrive instead of jumping aside. */
  private _stopTimes(dep: DepartureAttr, entityId: string, open: boolean): StopTimes | null {
    if (!this._config!.show_stop_times) return null;
    const attrs = this.hass?.states[entityId]?.attributes as WienerLinienAttrs | undefined;
    const diva = attrs?.diva;
    const { line } = dep;
    // The route's direction where the feed's code contradicts the platform:
    // the run times are keyed by the timetable's.
    const direction = dep.route_direction ?? dep.direction;
    if (typeof diva !== "number" || !line) return null;
    // The command takes the two direction codes /monitor uses and nothing else.
    if (direction !== "H" && direction !== "R") return null;
    if (open) this._runTimeWants.push({ diva, line, direction });
    const held = this._runTimes.get(diva);
    const key = runTimeKey(line, direction);
    const minutes = held?.runTimes[key];
    if (held && !minutes) return null;
    const skipped = held?.noStop[key];
    const calling = held?.calling[key];
    const now = Date.now();
    const verdict = (stopName: string) =>
      stopVerdict(dep, minutes?.[stopName], skipped?.[stopName], calling?.[stopName], now);
    const notices = held?.notices[key];
    return {
      eta: (stopName) => stopEta(dep, verdict(stopName).minutes, now),
      skip: (stopName) => verdict(stopName).skip,
      notice: (stopName) => notices?.[stopName] ?? null,
    };
  }

  /** Ask for the run times the open trails need and the card doesn't hold. */
  private _requestRunTimes(): void {
    if (!this._runTimeWants.length || !this.hass?.callWS) return;
    const now = Date.now();
    for (const { diva, line, direction } of this._runTimeWants) {
      if (
        !this._runTimesInFlight.has(diva) &&
        needsRunTimes(this._runTimes.get(diva), runTimeKey(line, direction), now)
      ) {
        void this._fetchRunTimes(diva, line, direction);
      }
    }
    this._runTimeWants = [];
  }

  private async _fetchRunTimes(diva: number, line: string, direction: string): Promise<void> {
    const key = runTimeKey(line, direction);
    this._runTimesInFlight.add(diva);
    let next: RunTimesState;
    try {
      const answer = await this.hass!.callWS!<RunTimesAnswer>({
        type: "wiener_linien_austria/run_times",
        diva,
        line,
        direction,
      });
      next = runTimesAnswered(this._runTimes.get(diva), key, answer, Date.now());
    } catch (err) {
      // The trail still lists its stops; it only goes without times until
      // the next ask. Logged because nothing else shows that it failed.
      console.warn("[wiener-linien-austria-card] run times unavailable for stop", diva, err);
      next = runTimesFailed(this._runTimes.get(diva), key, Date.now());
    }
    this._runTimesInFlight.delete(diva);
    this._runTimes = new Map(this._runTimes).set(diva, next);
  }

  /**
   * Render one hero-entry row (line badge + direction + optional
   * platform pill + optional wheelchair pill). Used inside the
   * hero-meta column; one entry per departure in the hero group.
   */
  private _renderHeroEntry(d: DepartureAttr, entityId: string): TemplateResult {
    const accentLine = d.line || "";
    const accentStyle = chipPalette(
      accentLine,
      this._config!.line_colors,
      lineColorsFor(this.hass, entityId),
    );
    const typeIcon = this._config!.show_type_icon ? lineTypeIcon(d.type) : null;

    const { hasStopsAhead, rowKey, expanded, panelId, ariaLabel } = this._expandState(
      d,
      entityId,
      "hero",
    );
    const depTime = this._departureTime(d);

    const entryClasses = {
      "hero-entry": true,
      expandable: hasStopsAhead,
      expanded,
    };
    const line = d.line || "?";

    return html`
      <div
        class=${classMap(entryClasses)}
        style=${
          hasStopsAhead
            ? // Colours the connector stub joining the badge to the trail.
              `--stops-ahead-line: ${accentStyle.background};`
            : nothing
        }
        role=${hasStopsAhead ? "button" : nothing}
        tabindex=${hasStopsAhead ? "0" : nothing}
        aria-expanded=${hasStopsAhead ? (expanded ? "true" : "false") : nothing}
        aria-controls=${hasStopsAhead ? panelId : nothing}
        aria-label=${
          hasStopsAhead
            ? // The countdown sits outside the entry, in .hero-time, and is
              // read there; the time inside it would be lost.
              this._expanderLabel(ariaLabel, [depTime?.label])
            : nothing
        }
        @click=${() => hasStopsAhead && this._toggleRow(rowKey)}
        @keydown=${(ev: KeyboardEvent) =>
          this._onExpanderKeydown(ev, hasStopsAhead, () => this._toggleRow(rowKey))}
      >
        <span
          class="line-badge"
          style=${styleMap(accentStyle)}
        >${line}</span>
        ${
          typeIcon
            ? html`<ha-icon
              class="type-icon"
              icon=${typeIcon}
              aria-hidden="true"
            ></ha-icon>`
            : nothing
        }
        <span class="hero-label">
          <span class="hero-direction">${deText(d.towards)}</span>
          ${this._renderHeroBadges(d)}
        </span>
        ${this._renderDepartureTime(depTime, "hero")}
        ${
          hasStopsAhead
            ? html`<ha-icon
              class="hero-chevron"
              icon="mdi:chevron-down"
              aria-hidden="true"
            ></ha-icon>`
            : nothing
        }
      </div>
    `;
  }

  /** The estimated departure time beside a countdown (show_departure_time):
   *  the live departure, or the planned one without live data, as the
   *  minute it falls in. A departure running a minute or more late prints
   *  the timetable's time struck through first, the way the trail prints
   *  its arrival times; the strike needs show_delay, the red on top needs
   *  show_delay_colors. */
  private _departureTime(
    d: DepartureAttr,
  ): { eta: StopEta; struck: boolean; label: string } | null {
    const cfg = this._config!;
    if (!cfg.show_departure_time) return null;
    // A run of zero minutes: the departure itself.
    const eta = stopEta(d, 0, Date.now());
    if (!eta) return null;
    const struck = cfg.show_delay && eta.planned !== undefined;
    const lateLabel = struck
      ? this._t("stop_time_late", { time: eta.planned!.clock, n: eta.planned!.late })
      : "";
    const label = [`${this._t("departure_time_title")} ${eta.clock}`, lateLabel]
      .filter(Boolean)
      .join(", ");
    return { eta, struck, label };
  }

  /** The expander's label, which replaces the hero entry's or row's content
   *  for assistive tech: the trail action first, then what the row shows
   *  that the label would otherwise hide. The trail rows do the same. */
  private _expanderLabel(action: string, shown: Array<string | null | undefined>): string {
    return [action, ...shown].filter(Boolean).join(" · ");
  }

  private _renderDepartureTime(
    time: ReturnType<WienerLinienAustriaCard["_departureTime"]>,
    variant: "hero" | "row",
  ): TemplateResult | typeof nothing {
    if (!time) return nothing;
    const { eta, struck, label } = time;
    return html`<span class=${`dep-time dep-time--${variant}`}>
      ${
        struck && variant === "hero"
          ? // A row leaves the struck time out: its red time and the delay
            // beside the direction already say it, and a pair would widen the
            // cell and push that row's platform out of line with the others.
            html`<s class="dep-time-planned" aria-hidden="true">${eta.planned!.clock}</s>`
          : nothing
      }
      <time
        class=${classMap({
          "dep-time-clock": true,
          late: struck && this._config!.show_delay_colors,
        })}
        datetime=${eta.iso}
        title=${label}
        aria-hidden="true"
        >${eta.clock}</time
      >
      <span class="sr-only">${label}</span>
    </span>`;
  }

  /** The pills after a hero entry's direction: platform, timetable-only,
   *  step-free and air-conditioned, each only when it applies and (for the
   *  last two) the user turned it on. */
  private _renderHeroBadges(d: DepartureAttr): TemplateResult {
    const cfg = this._config!;
    const platform = cfg.show_platform && d.platform ? d.platform : null;
    const flag = (cls: string, title: string, icon: string): TemplateResult => html`<span
      class=${cls}
      role="img"
      aria-label=${title}
      title=${title}
    >
      <ha-icon icon=${icon} aria-hidden="true"></ha-icon>
    </span>`;
    return html`
      ${
        platform
          ? html`<span class="hero-platform"
            >${this._t(platformLabelKey(d.type))} ${platform}</span
          >`
          : nothing
      }
      ${
        d.timetable
          ? html`<span class="hero-timetable" title=${this._t("timetable_title")}>
            <ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon>
            ${this._t("timetable_only")}
          </span>`
          : nothing
      }
      ${
        cfg.show_accessibility && d.barrier_free === true
          ? flag("hero-a11y", this._t("barrier_free_title"), "mdi:wheelchair-accessibility")
          : cfg.show_accessibility && d.barrier_free === false
            ? flag(
                "hero-a11y-no",
                this._t("not_barrier_free_title"),
                "mdi:wheelchair-accessibility",
              )
            : nothing
      }
      ${
        d.cooling && cfg.show_cooling
          ? flag("hero-cooling", this._t("cooling_title"), "mdi:snowflake")
          : nothing
      }
    `;
  }

  private _renderHeroPanelForEntry(
    d: DepartureAttr,
    entityId: string,
  ): TemplateResult | typeof nothing {
    const { hasStopsAhead, rowKey, expanded, panelId } = this._expandState(d, entityId, "hero");
    if (!hasStopsAhead) return nothing;
    return this._renderStopsAheadPanel(
      "hero",
      d.stops_ahead!,
      panelId,
      expanded,
      d.line || "?",
      rowKey,
      entityId,
      d,
    );
  }

  /**
   * The expandable stops-ahead panel, in both places it appears.
   *
   * The hero panel is a `<div>` and the row panel a `<li>` (the row list
   * is a `<ul>`, so the panel has to be a list item to stay valid) — that
   * is the ONLY difference, and it is why this isn't a single template.
   * Everything else, including the ARIA wiring, is computed once above
   * the branch: the two used to be separate methods, which is how an
   * accessibility or expand-state fix could land on one panel and quietly
   * miss the other.
   */
  private _renderStopsAheadPanel(
    variant: "hero" | "row",
    stops: NonNullable<DepartureAttr["stops_ahead"]>,
    panelId: string,
    expanded: boolean,
    currentLine: string,
    rowKey: string,
    entityId: string,
    dep: DepartureAttr,
  ): TemplateResult {
    const base = variant === "hero" ? "hero-detail" : "dep-row-detail";
    const cls = classMap({ [base]: true, expanded });
    const hidden = expanded ? "false" : "true";
    const body = html`
      <div class="${base}-inner">
        ${this._renderStopsAheadInner(
          stops,
          currentLine,
          rowKey,
          entityId,
          this._stopTimes(dep, entityId, expanded),
        )}
      </div>
    `;
    // A closed panel is folded to no height, not removed, so its +N and
    // notice buttons would stay in the tab order: focus would land on
    // controls nobody can see and scroll the card to them. `inert` takes
    // them out, for the keyboard and for assistive tech alike.
    return variant === "hero"
      ? html`<div
          class=${cls}
          id=${panelId}
          role="region"
          aria-hidden=${hidden}
          ?inert=${!expanded}
        >
          ${body}
        </div>`
      : html`<li class=${cls} id=${panelId} role="region" aria-hidden=${hidden} ?inert=${!expanded}>
          ${body}
        </li>`;
  }

  /**
   * Scheme polarity for `--wl-accent-text` (see utils/color.ts). Follows
   * HA's own theme rather than light-dark() / prefers-color-scheme, both
   * of which read the OS and would pick the wrong branch for a dark HA
   * theme on a light-mode desktop — same call the flap card makes for
   * .flap--light. Tri-state on purpose: `undefined` before themes have
   * loaded yields no token, so the hueless `:host` fallback stands
   * instead of us guessing a polarity.
   */
  private _colorScheme(): "dark" | "light" | undefined {
    return colorSchemeOf(this.hass);
  }

  /**
   * Accent-as-text colour for one departure row's OWN line.
   *
   * `.station` sets `--wl-accent-text` from the hero lead, and every row
   * inherits it — so a row at Jetzt painted the hero line's colour rather
   * than its own. Invisible until two lines are at Jetzt at once, where
   * both countdowns came out the same hue.
   *
   * Returns null when the polarity isn't known yet — there the station
   * leaves the token unset too, so the hueless `:host` default already
   * stands for every row. An accent the clamp can't resolve (the neutral
   * `var(--primary-color)`) falls back to that same default explicitly:
   * "unset" would mean inheriting the hero's hue, which is the bug.
   */
  private _rowAccentText(accent: string): string | null {
    const scheme = this._colorScheme();
    if (scheme === undefined) return null;
    return accentTextColor(accent, scheme) ?? NEUTRAL_ACCENT_TEXT;
  }

  private _renderRow(
    d: DepartureAttr,
    entityId: string,
    rowIndex = 0,
  ): TemplateResult | TemplateResult[] {
    const overrides = this._config!.line_colors;
    const lineColors = lineColorsFor(this.hass, entityId);
    const line = d.line || "?";
    const badgeStyle = chipPalette(line, overrides, lineColors);
    // The row's decisions live in utils/row-state.ts (pure, unit-tested);
    // only the label text is built here, because it needs `_t()`.
    const {
      countdown: cd,
      signedDelay,
      cdState,
      hasFlags,
      platform: rowPlatform,
    } = deriveRowState(d, {
      showDelayColors: this._config!.show_delay_colors,
      showAccessibility: this._config!.show_accessibility,
      showCooling: this._config!.show_cooling,
      showPlatform: this._config!.show_platform,
    });

    const showA11y = this._config!.show_accessibility;
    const showCooling = this._config!.show_cooling;

    const cdLabel = cd === null ? "—" : cd <= 0 ? this._t("now") : `${cd} ${this._t("min")}`;
    const delayText =
      this._config!.show_delay && signedDelay !== null && signedDelay >= 1
        ? signedDelay === 1
          ? this._t("delay_singular")
          : this._t("delay_plural", { n: signedDelay })
        : "";

    // Only `now` reads --wl-accent-text inside a row, so only `now` needs
    // the override — late/early carry their own semantic tokens. Same
    // ladder as the badge beside it, so the countdown and the badge can
    // never disagree about which line this row is.
    const nowColor = cdState === "now" ? this._rowAccentText(badgeStyle.background) : null;

    const typeIcon = this._config!.show_type_icon ? lineTypeIcon(d.type) : null;

    // Stops-ahead expandability: an empty list means "we matched but you
    // are at the terminus" — still no panel, no chevron. A truncated list
    // (head + ellipsis + terminus) renders the same affordance as a full
    // short list.
    const { hasStopsAhead, rowKey, expanded, panelId, ariaLabel } = this._expandState(
      d,
      entityId,
      "row",
    );
    const depTime = this._departureTime(d);

    const rowClasses = {
      "dep-row": true,
      expandable: hasStopsAhead,
      expanded,
    };

    const rowTpl = html`
      <li
        class=${classMap(rowClasses)}
        style=${`--row-i: ${rowIndex};${nowColor ? ` --wl-accent-text: ${nowColor};` : ""}${
          // Colours the connector stub that joins the badge to the trail
          // below. colorForLine() is chipPalette().background, so this is
          // the same value the panel resolves for the trail itself.
          hasStopsAhead ? ` --stops-ahead-line: ${badgeStyle.background};` : ""
        }`}
        role=${hasStopsAhead ? "button" : nothing}
        tabindex=${hasStopsAhead ? "0" : nothing}
        aria-expanded=${hasStopsAhead ? (expanded ? "true" : "false") : nothing}
        aria-controls=${hasStopsAhead ? panelId : nothing}
        aria-label=${
          hasStopsAhead
            ? this._expanderLabel(ariaLabel, [cdLabel, delayText, depTime?.label])
            : nothing
        }
        @click=${() => hasStopsAhead && this._toggleRow(rowKey)}
        @keydown=${(ev: KeyboardEvent) =>
          this._onExpanderKeydown(ev, hasStopsAhead, () => this._toggleRow(rowKey))}
      >
        <div class="line-badge" style=${styleMap(badgeStyle)}>${line}</div>
        <div class="towards">
          ${
            typeIcon
              ? html`<ha-icon class="type-icon" icon=${typeIcon} aria-hidden="true"></ha-icon>`
              : nothing
          }
          <div class="towards-rows">
            <span class="towards-name">${deText(d.towards)}</span>${
              delayText ? html`<span class="delay">${delayText}</span>` : nothing
            }${
              d.timetable
                ? html`<span class="timetable-note" title=${this._t("timetable_title")}
                  ><ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon
                  >${this._t("timetable_only")}</span
                >`
                : nothing
            }
          </div>
        </div>
        ${
          rowPlatform || hasFlags
            ? html`<span class="row-end">
              ${
                rowPlatform
                  ? html`<span class="row-platform"
                    >${this._t(platformLabelKey(d.type))} ${rowPlatform}</span
                  >`
                  : nothing
              }
              ${
                hasFlags
                  ? html`<span class="row-flags">
                    ${
                      d.traffic_jam
                        ? html`<ha-icon
                          class="disturbance"
                          icon="mdi:alert-circle"
                          role="img"
                          aria-label=${this._t("disturbance_title")}
                          title=${this._t("disturbance_title")}
                        ></ha-icon>`
                        : nothing
                    }
                    ${
                      showA11y && d.barrier_free === true
                        ? html`<ha-icon
                          class="a11y"
                          icon="mdi:wheelchair-accessibility"
                          role="img"
                          aria-label=${this._t("barrier_free_title")}
                          title=${this._t("barrier_free_title")}
                        ></ha-icon>`
                        : showA11y && d.barrier_free === false
                          ? html`<span
                            class="a11y-no"
                            role="img"
                            aria-label=${this._t("not_barrier_free_title")}
                            title=${this._t("not_barrier_free_title")}
                          >
                            <ha-icon icon="mdi:wheelchair-accessibility" aria-hidden="true"></ha-icon>
                          </span>`
                          : nothing
                    }
                    ${
                      showCooling && d.cooling
                        ? html`<ha-icon
                          class="cooling"
                          icon="mdi:snowflake"
                          role="img"
                          aria-label=${this._t("cooling_title")}
                          title=${this._t("cooling_title")}
                        ></ha-icon>`
                        : nothing
                    }
                  </span>`
                  : nothing
              }
            </span>`
            : html`<span></span>`
        }
        <!-- Conditional spread avoids classMap({ "": true }) when cdState is "". -->
        ${
          depTime
            ? // One grid cell either way: the clock stacks under the countdown,
              // so the platform and the delay beside it stay where they were.
              html`<div class="row-time">
              <div class=${classMap({ countdown: true, ...(cdState ? { [cdState]: true } : {}) })}>${cdLabel}</div>
              ${this._renderDepartureTime(depTime, "row")}
            </div>`
            : html`<div class=${classMap({ countdown: true, ...(cdState ? { [cdState]: true } : {}) })}>${cdLabel}</div>`
        }
        ${
          hasStopsAhead
            ? html`<ha-icon
              class="row-chevron"
              icon="mdi:chevron-down"
              aria-hidden="true"
            ></ha-icon>`
            : nothing
        }
      </li>
    `;

    if (!hasStopsAhead) {
      return rowTpl;
    }

    return [
      rowTpl,
      this._renderStopsAheadPanel(
        "row",
        d.stops_ahead!,
        panelId,
        expanded,
        line,
        rowKey,
        entityId,
        d,
      ),
    ];
  }

  private _renderStopAhead(
    s: NonNullable<DepartureAttr["stops_ahead"]>[number],
    idx: number,
    rowKey: string,
    overrides: Record<string, string>,
    lineColors: LineColorsMap,
    // undefined: the trail shows no times. null: it does, but not for this
    // stop, so the column stays and the names keep their alignment.
    eta?: StopEta | null,
    // The trail's departure runs late and delays are shown: a time is the
    // timetable's arrival struck through, then the expected one.
    struck = false,
    // The timetable has the train going through here without a call.
    skip: StopSkip | null = null,
    // Wiener Linien's notice saying why, where one does.
    stationNotice: StationNotice | null = null,
  ): TemplateResult {
    // Inline lines (always shown next to the station name): U-Bahn and
    // S-Bahn at any time, plus night lines (N-prefix + digit) WHEN
    // they're actually running. Outside the night window the N-chips
    // fold back into the +N toggle so the daytime trail stays compact.
    // Night window per `_isNightlineHour`.
    //
    // `stops_ahead_modes` filters BEFORE the split, so hiding a category
    // removes it from the inline chips and the +N panel alike — a user who
    // switches off "Metro" means the U-chips, which are the inline half.
    //
    // A station the train goes through gets none: nobody changes there.
    const allowedModes = this._config!.stops_ahead_modes;
    const allLines = skip
      ? []
      : (s.lines ?? []).filter((l) => allowedModes.includes(transferModeOf(l)));
    const nightActive = this._isNightlineHour();
    const inlineLines: string[] = [];
    const otherLines: string[] = [];
    for (const l of allLines) {
      if (/^[US]\d/.test(l) || (nightActive && /^N\d/.test(l))) {
        inlineLines.push(l);
      } else {
        otherLines.push(l);
      }
    }
    const transferKey = this._transferKey(rowKey, idx);
    const transfersExpanded = this._expandedTransfers.has(transferKey);
    // The notice unfolds under a skipped stop. Its key is the transfers'
    // key: a skipped stop has no transfers to open, so the two never meet.
    const works = skip && stationNotice?.text ? parseWorksNotice(stationNotice.text) : null;
    const hasNotice = !!works && (works.paras.length > 0 || works.facts.length > 0);
    const noticeOpen = hasNotice && this._expandedNotices.has(transferKey);
    const noticeId = `wl-stop-notice-${transferKey.replace(/[^\w-]/g, "_")}`;
    const stopClasses = {
      "stops-ahead-stop": true,
      terminus: !!s.is_terminus,
      skipped: !!skip,
      "transfers-expanded": transfersExpanded,
      "notice-expanded": noticeOpen,
      // A time slot in front of the name; set below, once it is known.
      timed: false,
    };
    const skipLabel = skip
      ? skip.next
        ? this._t("stop_skipped_until_time", { time: viennaClockAt(skip.next) })
        : skip.until
          ? this._t("stop_skipped_until", {
              date: skipUntilText(skip.until, this._lang(), Date.now()),
            })
          : this._t("stop_skipped")
      : "";

    const metroChips = inlineLines.length
      ? html`<span class="stops-ahead-metros">
          ${inlineLines.map(
            (line) => html`<span
              class="stops-ahead-line-chip"
              style=${styleMap(chipPalette(line, overrides, lineColors))}
              >${line}</span
            >`,
          )}
        </span>`
      : nothing;

    const otherToggle = otherLines.length
      ? html`<button
          type="button"
          class="stops-ahead-other-toggle"
          aria-expanded=${transfersExpanded ? "true" : "false"}
          aria-label=${this._t(
            transfersExpanded ? "stops_ahead_other_hide" : "stops_ahead_other_show",
            { count: otherLines.length, stop: s.name },
          )}
          @click=${(ev: MouseEvent) => {
            // Keep the click off the stop row's own toggle, which would undo it.
            ev.stopPropagation();
            this._toggleTransfers(transferKey);
          }}
        >
          <span class="stops-ahead-other-count">+${otherLines.length}</span>
          <ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
        </button>`
      : nothing;

    const otherPanel =
      otherLines.length && transfersExpanded
        ? html`<div class="stops-ahead-others">
            ${otherLines.map(
              (line) => html`<span
                class="stops-ahead-line-chip stops-ahead-line-chip--other"
                style=${styleMap(chipPalette(line, overrides, lineColors))}
                >${line}</span
              >`,
            )}
          </div>`
        : nothing;

    // When the stop has transfers to other lines (`otherLines`), a click
    // anywhere on its row opens them: a larger target on touch than the
    // small +N button. The button stays the one control for the keyboard
    // and for assistive tech. The row itself takes no button role: it holds
    // that button (and the notice one), and as a button it would be a second
    // tab stop per stop for the same action.
    const rowClickable = otherLines.length > 0;
    const lateLabel = eta?.planned
      ? this._t("stop_time_late", { time: eta.planned.clock, n: eta.planned.late })
      : "";
    const etaLabel = eta
      ? [`${this._t("stop_time_title")} ${eta.clock}`, lateLabel].filter(Boolean).join(", ")
      : "";
    // Late is the strike and the second time, and red only on top of that
    // (show_delay_colors), the way the row's countdown treats the colour.
    const expected = eta
      ? html`<time
          class=${classMap({
            "stops-ahead-time": true,
            late: !!eta.planned && this._config!.show_delay_colors,
          })}
          datetime=${eta.iso}
          title=${etaLabel}
          >${eta.clock}</time
        >`
      : nothing;
    stopClasses.timed = eta !== undefined;
    const time =
      eta === undefined
        ? nothing
        : eta === null
          ? html`<span
              class=${classMap({ "stops-ahead-time": true, "stops-ahead-time--pair": struck })}
              aria-hidden="true"
            ></span>`
          : struck && eta.planned
            ? html`<span class="stops-ahead-times">
                <s class="stops-ahead-time stops-ahead-time--planned" aria-hidden="true"
                  >${eta.planned.clock}</s
                >
                ${expected}
                <span class="sr-only">${lateLabel}</span>
              </span>`
            : expected;

    return html`
      <li class=${classMap(stopClasses)}>
        <div
          class=${classMap({ "stops-ahead-row": true, expandable: rowClickable })}
          @click=${
            rowClickable
              ? (ev: MouseEvent) => {
                  ev.stopPropagation();
                  this._toggleTransfers(transferKey);
                }
              : nothing
          }
        >
          <span class="stops-ahead-dot" aria-hidden="true"></span>
          ${time}
          <span class="stops-ahead-name">${deText(s.name)}</span>
          ${
            !skip
              ? nothing
              : hasNotice
                ? html`<button
                    type="button"
                    class="stops-ahead-skip stops-ahead-skip--more"
                    aria-expanded=${noticeOpen ? "true" : "false"}
                    aria-controls=${noticeId}
                    @click=${(ev: MouseEvent) => {
                      ev.stopPropagation();
                      this._expandedNotices = toggleInSet(this._expandedNotices, transferKey);
                    }}
                  >
                    <span>${skipLabel}</span>
                    <span class="sr-only">, ${this._t("stop_notice")}</span>
                    <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
                  </button>`
                : html`<span class="stops-ahead-skip">${skipLabel}</span>`
          }
          ${metroChips} ${otherToggle}
        </div>
        ${otherPanel}
        ${noticeOpen && works ? this._renderStopNotice(works, noticeId) : nothing}
      </li>
    `;
  }

  /** Wiener Linien's works notice under a station the line goes through:
   *  what is being done, then its labelled parts (Zeitraum, Maßnahmen,
   *  Ersatz, Hinweis). German whatever the dashboard's language, as the
   *  feed has no other; plain text bindings, never markup. */
  private _renderStopNotice(works: WorksNotice, id: string): TemplateResult {
    return html`
      <div class="stops-ahead-notice" id=${id} lang="de">
        <p class="sr-only" lang=${this._lang()}>${this._t("stop_notice")}</p>
        ${works.heading ? html`<p class="stops-ahead-notice-heading">${works.heading}</p>` : nothing}
        ${works.paras.map((para) => html`<p>${para}</p>`)}
        ${
          works.facts.length
            ? html`<dl class="stops-ahead-notice-facts">
                ${works.facts.map(
                  (fact) => html`<div class="alert-fact">
                    <dt>${fact.label}</dt>
                    <dd>${fact.value}</dd>
                  </div>`,
                )}
              </dl>`
            : nothing
        }
      </div>
    `;
  }

  private _toggleTransfers(key: string): void {
    this._expandedTransfers = toggleInSet(this._expandedTransfers, key);
  }

  // Daily envelope ~23:55–05:15 captures the first/last NightLine bus
  // spread across all routes. Evaluated in Europe/Vienna unconditionally:
  // Wiener Linien NightLine service hours are a fixed property of the
  // Vienna transit network, not of the viewer or the HA host. The
  // browser TZ (`Date.getHours()`), and even `hass.config.time_zone`,
  // would all be wrong for a traveller abroad, an HA Companion WebView
  // reporting a device TZ, or an HA instance whose server TZ isn't
  // Vienna — in every such case the buses still run on Vienna's clock.
  private _isNightlineHour(): boolean {
    if (this._nightlineHourMemo !== null) return this._nightlineHourMemo;
    const parts = _nightlineHourFormatter("Europe/Vienna").formatToParts(new Date());
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    const minutesIntoDay = hour * 60 + minute;
    const result = minutesIntoDay >= 23 * 60 + 55 || minutesIntoDay <= 5 * 60 + 15;
    this._nightlineHourMemo = result;
    return result;
  }

  // Single source of truth for the cross-render row identity. The stable id
  // uses `time_planned` so panels stay open across polls (countdown ticks
  // every minute and would re-key the row, snapping the panel closed).
  // The hero, hero-companion and row-list paths all key by exactly this
  // tuple — drift here used to desync expand-state across surfaces.
  private _rowKey(d: DepartureAttr, entityId: string): string {
    const stableId = d.time_planned ?? `cd${d.countdown}`;
    return `${entityId}|${d.line}|${d.direction}|${d.towards ?? ""}|${stableId}`;
  }

  // Per-surface DOM id for the stops-ahead panel. Keyed on time_planned
  // (countdown mutates every minute and would break aria-controls
  // mid-tick). hero / row variants get different prefixes so an in-page
  // anchor can target either surface.
  private _panelId(d: DepartureAttr, entityId: string, prefix: "hero" | "row"): string {
    const safeEid = safeDomId(entityId);
    const suffix = prefix === "hero" ? "wl-hero-stopsahead" : "wl-stopsahead";
    const stableId = (d.time_planned ?? `cd${d.countdown}`).replace(/[^a-z0-9_-]/gi, "_");
    return `${suffix}-${safeEid}-${d.line}-${d.direction}-${stableId}`;
  }

  private _toggleRow(key: string): void {
    this._expandedRows = toggleInSet(this._expandedRows, key);
  }

  /** Composite key for the per-stop "show transfers" toggle inside an
   *  expanded panel. Symmetric with `_rowKey` — every read + write goes
   *  through this so the `|`-delimited grammar lives in one place. */
  private _transferKey(rowKey: string, stopIndex: number): string {
    return `${rowKey}|${stopIndex}`;
  }

  /**
   * Platform-native map intent. RFC 5870 + Android Intent extensions.
   * Encoded into the QR so phone scanners hand off to whichever maps
   * app the user has set as their default — Apple Maps on iOS,
   * Google Maps / OsmAnd / Organic Maps on Android, Magic Earth, etc.
   * No vendor preference baked in. Falls back to the HTTPS OSM URL
   * when we don't have lat/lon (the QR scanner will open the browser).
   */
  private _stopGeoUri(
    stopName: string | undefined,
    lat: number | null | undefined,
    lon: number | null | undefined,
  ): string | null {
    if (typeof lat !== "number" || typeof lon !== "number") return null;
    const label = stopName ? `(${encodeURIComponent(stopName)})` : "";
    return `geo:${lat},${lon}?q=${lat},${lon}${label}`;
  }

  private _toggleQrFor(entityId: string): void {
    this._qrOpenFor = this._qrOpenFor === entityId ? null : entityId;
  }

  /** Same 0fr↔1fr grid-template-rows trick as `.dep-row-detail` /
   *  `.stops-ahead-detail` so the panel animates to its intrinsic
   *  height. */
  private _renderQrPanel(
    entityId: string,
    title: string,
    qrTarget: string,
    motIcon: string,
    expanded: boolean,
  ): TemplateResult {
    const panelId = `wl-qr-${safeDomId(entityId)}`;
    const dialogTitle = this._t("qr_dialog_title");
    const hint = this._t("qr_dialog_hint");
    return html`
      <div
        class=${classMap({ "qr-panel": true, expanded })}
        id=${panelId}
        role="region"
        aria-hidden=${expanded ? "false" : "true"}
        aria-label="${dialogTitle}: ${title}"
      >
        <div class="qr-panel-inner">
          <div
            class="qr-panel-body"
            role="button"
            tabindex=${expanded ? "0" : "-1"}
            aria-label=${this._t("qr_dialog_close")}
            @click=${() => this._toggleQrFor(entityId)}
            @keydown=${(ev: KeyboardEvent) =>
              this._onExpanderKeydown(ev, true, () => this._toggleQrFor(entityId))}
          >
            <div
              class="qr-canvas"
              role="img"
              aria-label="${dialogTitle}: ${title}"
              data-qr-text=${qrTarget}
              data-qr-icon=${motIcon}
            ></div>
            <p class="qr-panel-hint">${hint}</p>
          </div>
        </div>
      </div>
    `;
  }

  // ------------------------------------------------------------------
  // Dev-mode panel — opt-in via `?wl_debug=1` query string or a sticky
  // `localStorage.wl_debug = "1"` so the panel is intentional, not
  // accidentally exposed to anyone whose HA host happens to share a
  // hostname with the developer's box.
  // ------------------------------------------------------------------

  private _isDevMode(): boolean {
    // Read live, not cached: both reads are cheap, and a per-instance
    // cache would miss a mid-session `localStorage`/URL flip while the
    // card instance persists (HA reuses card instances across dashboard
    // edit/exit cycles without a page reload).
    try {
      const search = window.location.search || "";
      if (search.includes("wl_debug=1")) return true;
      if (window.localStorage?.getItem("wl_debug") === "1") return true;
    } catch (err) {
      console.warn("[wiener-linien-austria-card] dev-mode probe failed (SSR/restricted ctx?)", err);
    }
    return false;
  }

  private _renderDevModePanel(): TemplateResult | typeof nothing {
    if (!this._isDevMode()) return nothing;
    return html`
      <div class="dev-strip">
        <span class="dev-strip-label">${this._t("devmode_title")}</span>
        <button type="button" @click=${this._devTestTraffic}>${this._t("devmode_traffic_btn")}</button>
        <button type="button" @click=${this._devTestElevator}>${this._t("devmode_elevator_btn")}</button>
        <button type="button" @click=${this._devTestEscalator}>${this._t("devmode_escalator_btn")}</button>
        <button
          type="button"
          aria-expanded=${this._devPaletteOpen ? "true" : "false"}
          @click=${this._devTogglePalette}
        >
          ${this._t("devmode_colors_btn")}
        </button>
        <button type="button" class="dev-strip-clear" @click=${this._devClear}>
          ${this._t("devmode_clear_btn")}
        </button>
      </div>
      ${this._devPaletteOpen ? this._renderDevPalette() : nothing}
    `;
  }

  // ------------------------------------------------------------------
  // Dev-mode palette panel — every accent the card can be handed, run
  // through accentTextColor() for BOTH schemes at once, on BOTH accented
  // surfaces the countdown actually lands on: the hero block's 12% plate
  // and the station's 6% radial wash. Rendered against HA's stock card
  // backgrounds rather than the live theme, so one screenshot covers
  // both themes without toggling anything.
  // ------------------------------------------------------------------

  /** HA stock card backgrounds — the reference grounds the panel measures against. */
  private static readonly DEV_GROUNDS = { dark: "#1c1c1c", light: "#ffffff" } as const;

  /** Accent surfaces defined in card-styles.ts, as (label, accent share). */
  private static readonly DEV_SURFACES = [
    { label: "hero", ratio: 0.12 },
    { label: "row", ratio: 0.06 },
  ] as const;

  /**
   * The distinct published palette plus the two edge cases that motivated
   * the clamp — pure black (Badner Bahn) and pure white. Live GTFS colours
   * not in this list are appended at render time, so a new line shows up
   * here the day it appears in the feed.
   */
  private static readonly DEV_PALETTE: ReadonlyArray<{
    readonly label: string;
    readonly hex: string;
  }> = [
    { label: "U1", hex: "#E3000F" },
    { label: "U2", hex: "#A862A4" },
    { label: "U3", hex: "#EF7C00" },
    { label: "U4", hex: "#319F49" },
    { label: "U6", hex: "#9D6830" },
    { label: "Tram", hex: "#C00808" },
    { label: "Bus", hex: "#0A295D" },
    { label: "Nightline", hex: NIGHTLINE_BG },
    { label: "Badner Bahn", hex: "#000000" },
    { label: "Weiß", hex: "#FFFFFF" },
  ];

  /** Fixture first, then any live GTFS colour the fixture doesn't already cover. */
  private _devPaletteEntries(): ReadonlyArray<{
    label: string;
    hex: string;
    live: boolean;
  }> {
    const entries = WienerLinienAustriaCard.DEV_PALETTE.map((e) => ({
      ...e,
      live: false,
    }));
    const seen = new Set(entries.map((e) => e.hex.toUpperCase()));
    const live = mergeLineColorsMaps(
      this.hass,
      (this._config?.entities ?? []).map((s) => s.entity),
    );
    for (const [line, colors] of Object.entries(live)) {
      if (!colors?.bg) continue;
      const hex = `#${colors.bg}`.toUpperCase();
      if (seen.has(hex)) continue;
      seen.add(hex);
      entries.push({ label: line, hex, live: true });
    }
    return entries;
  }

  private _renderDevPalette(): TemplateResult {
    return html`
      <div class="dev-palette">
        ${this._devPaletteEntries().map((entry) => this._renderDevPaletteRow(entry))}
      </div>
    `;
  }

  private _renderDevPaletteRow(entry: {
    label: string;
    hex: string;
    live: boolean;
  }): TemplateResult {
    return html`
      <div class="dev-pal-row">
        <div class="dev-pal-id">
          <span class="dev-pal-badge" style="background: ${entry.hex};">${entry.label}</span>
          <code>${entry.hex.toUpperCase()}${entry.live ? " ·live" : ""}</code>
        </div>
        ${(["dark", "light"] as const).map((scheme) => {
          const text = accentTextColor(entry.hex, scheme);
          const ground = WienerLinienAustriaCard.DEV_GROUNDS[scheme];
          return html`
            <div class="dev-pal-scheme" style="background: ${ground};">
              <span class="dev-pal-scheme-label">${scheme}</span>
              ${WienerLinienAustriaCard.DEV_SURFACES.map((surface) => {
                const plate = mixOver(entry.hex, ground, surface.ratio) ?? ground;
                const ratio = text ? contrastRatio(text, plate) : null;
                const pass = ratio !== null && ratio >= 4.5;
                return html`
                  <div class="dev-pal-chip" style="background: ${plate};">
                    <span
                      class="dev-pal-word"
                      style=${text ? `color: ${text};` : nothing}
                      >${this._t("now")}</span
                    >
                    <span class="dev-pal-ratio ${pass ? "pass" : "fail"}">
                      ${ratio === null ? "—" : ratio.toFixed(2)}
                    </span>
                    <span class="dev-pal-surface">${surface.label}</span>
                  </div>
                `;
              })}
              <code class="dev-pal-out">${(text ?? "—").toUpperCase()}</code>
            </div>
          `;
        })}
      </div>
    `;
  }

  private _devTogglePalette = (): void => {
    this._devPaletteOpen = !this._devPaletteOpen;
  };

  private _randomFrom<T>(arr: readonly T[]): T | null {
    if (arr.length === 0) return null;
    // Length-guarded: `arr[idx]` is definitely `T`, but
    // `noUncheckedIndexedAccess` widens any computed-index read to
    // `T | undefined`. Cast at the boundary so callers don't pay for
    // a synthetic `?? null` they can never observe.
    const idx = Math.floor(Math.random() * arr.length);
    return arr[idx] as T;
  }

  // Successive clicks walk through the payload SHAPES the notice renderer
  // has to survive, rather than injecting the same entry repeatedly. Each
  // variant is modelled on a real trafficInfoList entry — including the
  // malformed ones, which are the whole point: 4 of the 10 live entries
  // carrying HTML glue their facts onto the preceding sentence with no
  // separator, and that path is otherwise unreachable in dev.
  private _devTrafficVariant = 0;
  private _devElevatorVariant = 0;

  /** `descriptionHTML` fixtures, keyed to what each one exercises. */
  private static readonly DEV_TRAFFIC_SHAPES: ReadonlyArray<{
    readonly label: string;
    readonly html: (line: string, towards: string) => string;
  }> = [
    {
      // Well-formed multi-paragraph notice — the U3 Bauarbeiten shape.
      // Date duration (calendar icon) + construction reason (excavator).
      label: "Bauarbeiten",
      html: (line, towards) =>
        `<p>Die Linie ${line} fährt derzeit nicht Richtung ${towards}.</p><p><br></p>` +
        `<p>Weichen Sie ersatzweise auf die Linien E3, 46 und 49 aus.</p><p><br></p>` +
        `<p>Voraussichtliche Dauer: 31. August.</p><p><br></p>` +
        `<p>Grund: Bauarbeiten im Bereich zwischen Westbahnhof U und Hütteldorfer Straße U.</p>`,
    },
    {
      // Everything glued into one paragraph, no space after the colon or
      // the periods — the 43/31/U4 shape. Exercises heading detach AND
      // fact splitting in a single line.
      label: "Run-on (ungetrennt)",
      html: (line) =>
        `<p>Linie ${line}:Betrieb nur zwischen Schottentor U und Dornbach. ` +
        `Weichen Sie ersatzweise auf die Linie 43A aus.Voraussichtliche Dauer: ` +
        `31.07.2026.Grund: Gleisbauarbeiten im Bereich Dornbacher Straße.</p>`,
    },
    {
      // Several per-line sections — the 5/12/37/38/40/41/42 shape, the
      // case the headings exist for.
      label: "Mehrere Linien",
      html: (line) =>
        `<p>Linie ${line}:</p>` +
        `<p>Kein Betrieb zwischen Lerchenfelder Straße und Franz-Josefs-Bahnhof S.</p>` +
        `<p>Betrieb zwischen Westbahnhof S U und Lerchenfelder Straße.</p>` +
        `<p>Linie 12:</p>` +
        `<p>Betrieb nur zwischen Hillerstraße und Franz-Josefs-Bahnhof S.</p>` +
        `<p>Linien 40, 41, 42:</p>` +
        `<p>Kein Betrieb. Die Außenäste werden von den Linien 37 und 38 übernommen.</p>` +
        `<p>Die Störung dauert voraussichtlich bis Ende August.</p>`,
    },
    {
      // Clock-only duration (clock icon, not calendar) + accident reason.
      label: "Unfall, Uhrzeit",
      html: (line) =>
        `<p>Linie ${line}:</p><p>Unregelmäßige Intervalle in beiden Richtungen.</p>` +
        `<p>Voraussichtliche Dauer: 11:30 Uhr.</p>` +
        `<p>Grund: Verkehrsunfall im Bereich Gersthofer Straße 140.</p>`,
    },
    {
      // Reason matching no category — must fall back to the neutral
      // circled "i" rather than guessing a pictogram.
      label: "Unbekannter Grund",
      html: (line) =>
        `<p>Linie ${line}:</p><p>Es kommt zu Verzögerungen im Betrieb.</p>` +
        `<p>Voraussichtliche Dauer: Ende August.</p>` +
        `<p>Grund: Vorübergehend nicht näher bekannte Ursache.</p>`,
    },
  ];

  private _devTestTraffic = (): void => {
    const stops = this._resolveStops();
    const pool: DepartureAttr[] = [];
    for (const s of stops) {
      for (const d of this._attrs(s.entity).departures ?? []) {
        if (d.line && d.towards) pool.push(d);
      }
    }
    const pick = this._randomFrom(pool);
    const line = pick?.line || "U?";
    const towards = pick?.towards || "Unbekannt";
    const now = new Date();
    const shapes = WienerLinienAustriaCard.DEV_TRAFFIC_SHAPES;
    const shape = shapes[this._devTrafficVariant % shapes.length]!;
    this._devTrafficVariant += 1;
    const markup = shape.html(line, towards);
    this._debugTraffic = [
      ...this._debugTraffic,
      {
        name: `DEBUG-T-${Date.now()}`,
        title: `${line}: ${shape.label}`,
        // Plain-text twin of the HTML, mirroring the feed: `description`
        // is the same prose with the tags removed.
        description: markup
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim(),
        description_html: markup,
        location: "Debug-Stelle",
        related_lines: [line],
        time_start: new Date(now.getTime() - 30 * 60_000).toISOString(),
        time_end: new Date(now.getTime() + 3 * 60 * 60_000).toISOString(),
        time_created: new Date(now.getTime() - 30 * 60_000).toISOString(),
        time_last_update: now.toISOString(),
        status: "active",
      },
    ];
  };

  private _devTestElevator = (): void => {
    const stops = this._resolveStops();
    const pick = this._randomFrom(stops);
    if (!pick) return;
    const attrs = this._attrs(pick.entity);
    const station = attrs.stop_name || pick.entity;
    const deps = attrs.departures ?? [];
    // Pull both fields off ONE departure — two independent draws would
    // happily pair the line "U6" with a "towards" from a U1 row,
    // producing nonsense in the dev-mode preview banner.
    const sample = this._randomFrom(deps);
    const anyLine = sample?.line || "";
    const towards = sample?.towards || "Unbekannt";
    const now = new Date();
    // Location strings use " - " between path segments in every live
    // entry; the variants cover three, two and — the case with no
    // separator at all — one segment, alongside the three reason
    // categories the pictogram has to distinguish.
    const shapes: ReadonlyArray<{ description: string; reason: string }> = [
      {
        description: `${anyLine || "U3"} Mittelbahnsteig - Zwischengeschoss Zugang ${station} - Ausgang ${station}`,
        reason: "Aufzug ist wegen Bauarbeiten bis 03.08.2026 außer Betrieb!",
      },
      {
        description: `${anyLine || "U6"} Bahnsteig Richtung ${towards} - Ausgang ${station}`,
        reason: "An der Instandsetzung wird bereits gearbeitet.",
      },
      {
        // No " - " anywhere: the single-segment path, plus a reason that
        // matches no category and must land on the neutral fallback icon.
        description: `Ausgang ${station}`,
        reason: "Der Aufzug steht aus nicht näher bekannter Ursache still.",
      },
    ];
    const shape = shapes[this._devElevatorVariant % shapes.length]!;
    this._devElevatorVariant += 1;
    this._debugElevator = [
      ...this._debugElevator,
      {
        __debug_entity: pick.entity,
        name: `DEBUG-E-${Date.now()}`,
        station,
        description: shape.description,
        reason: shape.reason,
        status: "außer Betrieb",
        related_lines: anyLine ? [anyLine] : [],
        time_start: new Date(now.getTime() - 45 * 60_000).toISOString(),
        time_end: new Date(now.getTime() + 4 * 60 * 60_000).toISOString(),
      },
    ];
  };

  /** Escalator outages as the feed words them (2026-11-14): one up, one
   *  switched either way with its extra sentence, and one only announced. */
  private _devEscalatorVariant = 0;
  private _devTestEscalator = (): void => {
    const pick = this._randomFrom(this._resolveStops());
    if (!pick) return;
    const station = this._attrs(pick.entity).stop_name || pick.entity;
    const now = Date.now();
    const hour = 60 * 60_000;
    const shapes: ReadonlyArray<{
      direction: NonNullable<ElevatorInfoAttr["direction"]>;
      description: string;
      reason: string;
      startIn: number;
    }> = [
      {
        direction: "up",
        description: `Fahrtreppe fährt in Aufwärtsrichtung vom Bahnsteig an die Oberfläche Ausgang ${station}.`,
        reason: "An der Instandsetzung wird bereits gearbeitet.",
        startIn: -hour,
      },
      {
        direction: "both",
        description: `Diese Anlage wird betriebsabhängig auf- oder abwärts geschaltet.\nFahrtreppe fährt in Auf/Abwärtsrichtung vom Bahnsteig in das Zwischengeschoß.`,
        reason: "FAHRTREPPENERNEUERUNG Voraussichtlich bis 21.12.2026 außer Betrieb!",
        startIn: -hour,
      },
      {
        direction: "down",
        description: "Fahrtreppe fährt in Abwärtsrichtung vom Zwischengeschoß zum Bahnsteig.",
        reason: "Geplante Wartung wird durchgeführt.",
        startIn: 30 * hour,
      },
    ];
    const shape = shapes[this._devEscalatorVariant % shapes.length]!;
    this._devEscalatorVariant += 1;
    this._debugEscalator = [
      ...this._debugEscalator,
      {
        __debug_entity: pick.entity,
        name: `DEBUG-F-${now}`,
        station,
        direction: shape.direction,
        description: shape.description,
        reason: shape.reason,
        status: "außer Betrieb",
        time_start: new Date(now + shape.startIn).toISOString(),
        time_end: new Date(now + shape.startIn + 4 * hour).toISOString(),
      },
    ];
  };

  private _devClear = (): void => {
    this._debugTraffic = [];
    this._debugElevator = [];
    this._debugEscalator = [];
    this._devPaletteOpen = false;
  };

  static override styles = cardStyles;
}
