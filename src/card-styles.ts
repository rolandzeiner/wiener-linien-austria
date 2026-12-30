import { css } from "lit";

// Tile-card visual language. Token-driven, container-query-paced.
// Per-station accent is piped in via inline `style="--wl-accent: …;"` on
// `.station`, so every accented SURFACE (icon-tile tint, line badge, alert
// surface, the radial wash) reads from one prop.
//
// Accented TEXT reads from `--wl-accent-text` instead — the GTFS palette is
// a set of background colours and several of them are illegible as glyphs.
// See `accentTextColor()` in utils/color.ts, which computes it. Two props,
// split by role: if a declaration sets `color`, it wants the text token.
//
// The focus ring is deliberately NOT on either — it uses `--primary-color`
// so it stays a consistent, theme-owned affordance rather than shifting hue
// per station.
//
// Webfonts (WL Sans / WL Sans Condensed / WL Mono) are NOT declared here —
// `registerWlFonts()` injects them on `document.head` instead, and the card
// just references the families by name. See font-face.ts for why Shadow DOM
// cannot hold them, and www/fonts/NOTICE.md for provenance + licence.
export const cardStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    container-name: wlcard;

    /* Brand accent inherits HA's primary. Per-station accent override
       lands inline on .station via style="--wl-accent: …;". */
    --wl-accent: var(--primary-color);

    /* The .line-badge box, as one authoritative pair. The badge derives
       its min-width from these rather than declaring its own, so the
       token can never disagree with the element it describes — the
       departure trail aligns its stroke to the badge's right border and
       any drift between the two shows up as a misaligned connector.
       No line label is wide enough to beat the 2.4em min-width, so
       every badge is exactly --wl-badge-width across. */
    --wl-badge-pad-x: 8px;
    --wl-badge-width: calc(0.85rem * 2.4 + var(--wl-badge-pad-x) * 2);

    /* Trail geometry. All of it lives on :host rather than on .dep-list,
       because BOTH trails read it: the departure list and the hero. That
       is not cosmetic tidying — a token declared on .dep-list is simply
       absent inside .hero, so any calc() referencing it there is invalid
       at computed-value time and the whole declaration is dropped. That
       silently cost the hero its connector once already: the trail fell
       back to flush-left while the corner-squaring rule, which contains
       no var(), still applied to the opposite corner.

       --stops-ahead-name-gap is the dot-to-station-name gap; the
       departure row reads it to line its direction text up with the stop
       names below. --wl-row-pad-left is where a badge's left border
       falls, derived rather than picked: the trail can't sit further
       left than half a dot without .stops-ahead needing negative
       padding, which would slide the dots off the line, so the badge
       moves to the trail instead of the reverse. */
    --stops-ahead-dot-size: 10px;
    --stops-ahead-line-width: 2px;
    --stops-ahead-name-gap: var(--ha-space-2, 8px);
    --wl-row-pad-left: calc(
      var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2
    );

    /* Text-safe companion to --wl-accent. GTFS route_color is a
       *background* colour — Wiener Linien ships 0A295D for city buses
       and 000000 for the Badner Bahn, both fine behind white badge text
       and both around 1.19:1 when painted *as* text on a dark card.
       Anything colouring glyphs reads from this token; backgrounds keep
       using --wl-accent directly.

       The lightness-clamped value lands inline on .station alongside
       --wl-accent, computed in accentTextColor() (utils/color.ts) —
       not in CSS, because the relative-colour declaration that did the
       clamp until v1.7.3 mis-resolved on older embedded WebViews and
       @supports cannot probe it (issue #95). This declaration is the
       fallback for the cases the helper declines: no theme polarity
       yet, or an accent it can't resolve (the neutral
       var(--primary-color)). Legible but hueless, never invisible. */
    --wl-accent-text: var(--primary-text-color);

    /* Semantic state tokens layered over HA's official semantic palette
       so theme authors can recolour the whole portfolio in one place;
       hard-coded fallbacks for older HA versions. */
    --wl-rt:      var(--success-color, #43a047);
    --wl-warning: var(--warning-color, #ffa000);
    --wl-error:   var(--error-color,   #db4437);
    --wl-info:    var(--info-color,    #1565c0);
    /* The state colours as words. HA's own values are made for icons and
       fills: as text on a stock light card the warning amber measures
       2.0:1, the success green 3.3:1 and the error red 4.3:1 (4.0:1 on the
       dark card), all short of the 4.5:1 text needs. Mixed with the body
       text colour they keep their hue and darken on a light theme, lighten
       on a dark one. Measured on HA's stock cards and on the tinted hero:
       amber 5.3:1 light and 10.4:1 dark, red 6.6:1 and 5.5:1, green 5.2:1
       and 6.9:1. Icons, fills and tints keep the plain tokens. */
    --wl-warning-text: color-mix(in srgb, var(--wl-warning) 50%, var(--primary-text-color));
    --wl-error-text:   color-mix(in srgb, var(--wl-error) 70%, var(--primary-text-color));
    --wl-rt-text:      color-mix(in srgb, var(--wl-rt) 70%, var(--primary-text-color));
    /* The quiet grey for a tinted surface (the hero, a notice, a pill). On
       the card's own ground the theme's secondary colour reaches 4.8:1; on
       those tints it measures 3.3 to 4.4:1. Stepped 30% towards the body
       colour it holds 5:1 or more there, in light and dark. */
    --wl-quiet-on-tint: color-mix(in srgb, var(--secondary-text-color) 70%, var(--primary-text-color));
    /* ISA / ISO 7001 accessibility blue (Pantone 285 C). Kept on its
       own token — separate from --wl-info — so the wheelchair pill
       always renders in the standards-correct colour, while themes can
       still override if they need to. */
    --wl-a11y:    #0072CE;
    /* Air conditioning. Deliberately NOT --wl-info: comfort is not a
       standards-defined accessibility guarantee.
       4.84:1 behind the white glyph, past the 4.5:1 AA text bar and well
       past the 3:1 of SC 1.4.11 that governs an icon. Brighter cyans
       look fresher and fail it — #00B8CC is 2.41:1 — so raising the
       lightness here means giving up the white glyph.
       It shares its hue with --wl-a11y (both 207deg), differing only in
       saturation and lightness, so the two badges deliberately read as a
       matched pair rather than as contrasting colours. WCAG 1.4.1 is
       satisfied by the glyph shapes, not by the fills. */
    --wl-cooling: #3276AE;
    /* The ground under the not-step-free strike: the card's own surface,
       which the rows sit on and the hero badge paints itself. */
    --wl-strike-ground: var(--ha-card-background, var(--card-background-color, #fff));

    /* Spacing / radius / sizing — layered over the HA Design System
       so the card moves with HA when tokens evolve. Values match
       linz-linien-austria so a stacked dashboard reads as one
       family. */
    --wl-radius-sm: var(--ha-border-radius-sm, 4px);
    --wl-radius-md: var(--ha-border-radius-md, 8px);
    --wl-radius-lg: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px));
    /* These names were wrong until v1.7.6 and nothing complained: var()
       on a token HA does not define is not an error, it just resolves to
       the fallback. So the card ran entirely on its own literals while
       looking theme-aware — which is how --ha-spacing-3 came to mean
       14px on one line and 12px on the next.

       Verified against the frontend's src/resources/theme/core.globals.ts:
         --ha-space-N          4px grid, 1…20   (was --ha-spacing-N)
         --ha-font-size-*      xs 10 / s 12 / m 14 / l 16 / xl 20px.
                               typography.globals.ts sets the root to
                               font-size:14px, so -m is 1rem, NOT 0.875 —
                               do the rem maths at 14px or just write px.
         --ha-border-radius-*  sm 4 / md 8 / lg 12 / xl 16 / pill / circle
                                                (was --ha-radius-*)
         --ha-animation-duration-*  none 1 / instant 75 / fast 150 /
                                    normal 250 / slow 350ms
                                                (was --ha-transition-duration-*)
       There is no easing token — --ha-transition-easing-standard never
       existed either, so easings are now named directly.

       Fallbacks are kept and now match the token they stand in for.
       Adopting a new --ha-* token means checking core.globals.ts first;
       a typo here is invisible. */
    --wl-pad-x:     var(--ha-space-4, 16px);
    --wl-pad-y:     var(--ha-space-3, 12px);
    --wl-row-gap:   var(--ha-space-3, 12px);
    --wl-tile-size: 40px;
    --wl-metric-size: 2.25rem;
  }

  ha-card {
    overflow: hidden;
  }
  /* Fill the grid cell the dashboard hands us. A sections view puts a fixed
     pixel height on the cell wrapper when rows is numeric (the user causes
     that by dragging the row handle) and styles nothing inside it. :host is
     display: block, so it is ha-card's containing block and the two
     declarations only work as a pair: without the host's, ha-card's 100%
     computes to auto and the card paints over the card beneath it.
     Gated on the layout HA sets on the card ("grid" in a sections view and
     its edit dialog, "panel" in a panel view), as Mushroom and HA's tile
     card do. The add-card picker sets none and centres each preview in a
     tile as tall as the tallest preview in its row; an ungated 100% would
     stretch the card down to it. */
  :host([layout="grid"]),
  :host([layout="panel"]) {
    block-size: 100%;
  }
  :host([layout="grid"]) ha-card,
  :host([layout="panel"]) ha-card {
    block-size: 100%;
  }
  /* A cell with a set row count: the content scrolls inside the card
     instead of being cut off at the cell's edge. The tabs
     stay put above it. */
  ha-card.fixed-height {
    display: flex;
    flex-direction: column;
  }
  ha-card.fixed-height > .wrap {
    flex: 1 1 auto;
    min-block-size: 0;
    overflow-y: auto;
    /* Room for a focus ring (2px at a 2px offset) when focus scrolls a
       control into view. The controls' own scroll-margin does the same,
       but not for one inside an open trail, whose panel clips as well. */
    scroll-padding-block: 4px;
  }

  .wrap {
    display: flex;
    flex-direction: column;
    gap: var(--wl-row-gap);
    padding: var(--wl-pad-y) var(--wl-pad-x);
  }

  /* Tabs sit flush with the card edge — direct child of <ha-card>, not
     inside .wrap. Three active cues (colour + weight + inset underline)
     so the active tab reads without colour vision. */
  /* The strip is split in two: .tabs scrolls horizontally on its own,
     .tab-actions stays pinned outside that scroller so the buttons
     don't drift off-screen with a long tab list. */
  .tabbar {
    display: flex;
    /* Only .wrap gives way in a cell with a set row count. */
    flex: none;
    align-items: stretch;
    height: 44px;
    padding: 0 14px;
    border-bottom: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
  }
  /* Holds the scroller and the two arrows laid over its ends. The arrows
     are absolutely positioned, so one appearing never changes the width
     the tabs get and nothing re-flows while scrolling. */
  .tabs-viewport {
    /* The arrow's own width is fully clear, so its chevron never sits on
       top of letters; the fade runs from there to --wl-tab-fade. */
    --wl-tab-clear: 26px;
    --wl-tab-fade: 56px;
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
  }
  .tabs {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
    /* The fade is the "more this way" signal; it only exists on a side
       that hides tabs. A 0px stop is a hard edge, i.e. no fade. */
    --wl-clear-start: 0px;
    --wl-clear-end: 0px;
    --wl-fade-start: 0px;
    --wl-fade-end: 0px;
    mask-image: linear-gradient(
      to right,
      transparent 0,
      transparent var(--wl-clear-start),
      #000 var(--wl-fade-start),
      #000 calc(100% - var(--wl-fade-end)),
      transparent calc(100% - var(--wl-clear-end)),
      transparent 100%
    );
  }
  .fade-start .tabs {
    --wl-clear-start: var(--wl-tab-clear);
    --wl-fade-start: var(--wl-tab-fade);
  }
  .fade-end .tabs {
    --wl-clear-end: var(--wl-tab-clear);
    --wl-fade-end: var(--wl-tab-fade);
  }
  .tabs:dir(rtl) {
    mask-image: linear-gradient(
      to left,
      transparent 0,
      transparent var(--wl-clear-start),
      #000 var(--wl-fade-start),
      #000 calc(100% - var(--wl-fade-end)),
      transparent calc(100% - var(--wl-clear-end)),
      transparent 100%
    );
  }
  .tab-scroll {
    position: absolute;
    top: 50%;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: var(--secondary-text-color);
    cursor: pointer;
    opacity: 0;
    pointer-events: none;
    transform: translateY(-50%);
    transition: opacity var(--ha-animation-duration-fast, 150ms) ease, background-color var(--ha-animation-duration-fast, 150ms) ease, color var(--ha-animation-duration-fast, 150ms) ease;
  }
  .tab-scroll--start {
    inset-inline-start: -6px;
  }
  .tab-scroll--end {
    inset-inline-end: -6px;
  }
  .tab-scroll.visible {
    opacity: 1;
    pointer-events: auto;
  }
  .tab-scroll:hover {
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    color: var(--primary-text-color);
  }
  .tab-scroll ha-icon {
    --mdc-icon-size: 20px;
    display: flex;
  }
  .tab-scroll--start ha-icon:dir(rtl),
  .tab-scroll--end ha-icon:dir(rtl) {
    transform: scaleX(-1);
  }
  .tabs::-webkit-scrollbar {
    display: none;
  }
  .tab-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 2px;
    flex: 0 0 auto;
    padding-left: 8px;
  }
  /* Two 32px buttons + the 2px gap. Held even when the active stop has
     no coordinates and the QR button drops out, so switching tabs never
     re-flows the tab widths. */
  .tab-actions.reserved {
    min-width: 66px;
  }
  .tab-actions .icon-action {
    width: 32px;
    height: 32px;
  }
  .tab-actions .icon-action ha-icon {
    --mdc-icon-size: 18px;
  }
  .tab {
    flex: 1 0 auto;
    min-width: 0;
    padding: 0 12px;
    background: none;
    border: none;
    color: var(--secondary-text-color);
    font-family: inherit;
    font-size: 0.85rem;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    transition: color var(--ha-animation-duration-fast, 150ms) ease, box-shadow var(--ha-animation-duration-fast, 150ms) ease;
  }
  .tab:hover {
    color: var(--primary-text-color);
  }
  .tab.active {
    color: var(--primary-color);
    font-weight: var(--ha-font-weight-bold, 700);
    box-shadow: inset 0 -2px 0 var(--primary-color);
  }

  /* Per-station section. Inline --wl-accent on this element drives the
     icon-tile tint, line-badge fallback, alert tints, and CTA fill —
     and the atmospheric radial wash below. */
  .station {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--wl-row-gap);
    /* Soft radial wash from the top-left in the station's line accent.
       Picks up the per-station --wl-accent automatically, adds depth
       without competing with user themes. Tuned conservatively (6%
       opacity, 70% radius) so it reads as a tint rather than a tile —
       theme-agnostic atmosphere, frontend-design audit. */
    background-image: radial-gradient(
      ellipse 80% 70% at top left,
      color-mix(in srgb, var(--wl-accent) 6%, transparent),
      transparent 70%
    );
  }
  .station + .station {
    margin-top: var(--wl-row-gap);
    padding-top: var(--wl-row-gap);
    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
  }

  /* Header: square accent tile (left), title block (centre), circular
     icon-action (right). Mirrors HA's hui-tile-card composition. */
  .head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .icon-tile {
    width: var(--wl-tile-size);
    height: var(--wl-tile-size);
    border-radius: var(--wl-radius-md);
    background: color-mix(in srgb, var(--wl-accent) 18%, transparent);
    color: var(--wl-accent-text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    forced-color-adjust: none;
  }
  .icon-tile ha-icon {
    --mdc-icon-size: 22px;
  }
  .title-block {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
  }
  .title {
    margin: 0;
    font-size: var(--ha-font-size-m, 14px);
    font-weight: 600;
    color: var(--primary-text-color);
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .subtitle {
    margin: 2px 0 0;
    font-size: 0.75rem;
    color: var(--secondary-text-color);
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .head-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }
  .icon-action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    flex: 0 0 auto;
    /* The QR toggle is a <button>, the maps link an <a>: without this
       reset the button keeps its UA padding and the two boxes disagree,
       so the round hover surface stops being a circle centred on the
       glyph. */
    padding: 0;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: transparent;
    color: var(--secondary-text-color);
    text-decoration: none;
    border: none;
    cursor: pointer;
    transition: background-color var(--ha-animation-duration-fast, 150ms) ease, color var(--ha-animation-duration-fast, 150ms) ease;
  }
  .icon-action:hover {
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
    color: var(--primary-text-color);
  }
  /* Same inline-baseline correction as .hero-a11y: ha-icon is
     inline-level, so the ha-svg-icon inside it sits on a text baseline
     and reserves descender space below the glyph. Inside a round
     button that lifts the icon above true centre and the hover circle
     reads as misaligned. Sizing ha-icon as a flex box of exactly the
     glyph's size removes the line box, and with it the offset. */
  .icon-action ha-icon {
    --mdc-icon-size: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--mdc-icon-size);
    height: var(--mdc-icon-size);
  }

  /* Hero block — Linz-Linien-aligned layout: tinted background, big
     countdown on the left, line-badge + direction column on the right.
     Matches linz-linien-austria so a stacked dashboard reads as one
     visual family. The per-station --wl-accent (set inline on .station)
     drives the tint and the big-number colour; the row beside lists
     the next departure's line, direction, platform, and a realtime
     pill if applicable. */
  /* Everything inside these reads the theme's secondary colour for its
     quiet text; on their tints that is --wl-quiet-on-tint (see :host). */
  .hero,
  .alert,
  .row-platform,
  .stops-ahead-other-toggle {
    --secondary-text-color: var(--wl-quiet-on-tint);
  }
  .hero {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: var(--ha-space-3, 12px);
    /* Named so the hero connector stub can bridge it, and so the item
       margins below can reuse the one value. */
    --wl-hero-row-gap: 6px;
    /* Spacing lives on the items, NOT on the track gap. An expandable
       entry always emits a .hero-detail panel; collapsed, that panel is
       a zero-height grid row, so a row-gap would apply above AND below
       it and leave two gaps between the entries it separates, while an
       entry without stops_ahead emits no panel and got one. Two heroes
       on the same dashboard then measured differently.

       A negative margin on the panel does NOT fix this: a margin changes
       an item's contribution to its own track, never the fixed space
       the grid inserts between tracks. Only removing the gap does. This
       is the same reason .dep-list spaces its rows with padding and
       borders rather than a gap. */
    row-gap: 0;
    align-items: center;
    /* Cosmetics (background, padding, radius) live on .hero-host so
       the tinted surface visually contains both the grid and any
       expanded stops_ahead panel below. The .hero grid itself just
       does layout — entries + their panels live in column 2 in
       interleaved row order so each panel sits directly below its
       trigger entry; .hero-time pins to row 1 of column 1 and stays
       vertically centred against the first entry regardless of
       which panels expand below. */
  }
  .hero > .hero-time {
    grid-column: 1;
    grid-row: 1;
    /* The metric (2.5rem on wide cards) is taller than an entry, so it
       sized grid row 1 and left the first entry reading ~7px further
       from the second than every other pair in the trail. Symmetric
       negative margins cancel its own height, so it contributes nothing
       to the row while the glyphs stay put: they overflow equally up
       into hero-host's padding and down into column 1, which is empty
       on every row below. Nothing clips them — ha-card is the only
       overflow: hidden ancestor and it wraps the whole card.

       Not height: 0 — this is a baseline flex line, and collapsing the
       box makes its content hang below the box rather than stay centred
       on it — which dropped the countdown well under the badge on a
       one-entry hero, where there was no second row to disguise it.
       Margins shrink the box's footprint without moving its content.
       Halving --wl-metric-size slightly over-shrinks (the line box can
       exceed the font size), and over-shrinking is the safe direction:
       the row falls back to entry height and the box stays centred. */
    align-self: center;
    margin-block: calc(var(--wl-metric-size) / -2);
    /* Optical correction. Centring the BOX is not centring the INK:
       wl-sans-bold (TeX Gyre Heros, 1000 upm) declares hhea ascent 1125
       / descent -307 and leaves USE_TYPO_METRICS off, so browsers use
       those. Under line-height: 1 that puts the baseline 0.909em below
       the line-box top, and the ink of "Jetzt" (yMax 729, yMin -12)
       centres 0.0505em BELOW the box centre — about 2px low at 2.5rem,
       which is what a one-entry hero shows plainly. Digits measure
       0.047em to 0.0545em, so one constant covers every value the
       metric renders. A transform rather than a margin: it must not
       feed back into row sizing. */
    translate: 0 calc(var(--wl-metric-size) * -0.05);
  }
  .hero > .hero-entry {
    grid-column: 2;
  }
  /* Every entry but the first carries the gap above it. A closed panel
     between two entries adds nothing, so the spacing is identical
     whether or not the stop has trail data. */
  .hero > .hero-entry ~ .hero-entry {
    margin-top: var(--wl-hero-row-gap);
  }
  /* Detail panel spans both columns so its dot column starts at the
     hero-host's left padding — long station names get the full inner
     width to render before they need to truncate. */
  .hero > .hero-detail {
    grid-column: 1 / -1;
  }
  .hero-time {
    display: flex;
    align-items: baseline;
    gap: 4px;
    color: var(--wl-accent-text);
  }
  .hero-min {
    font-family: "WL Sans", var(--ha-font-family-body, system-ui), sans-serif;
    font-size: var(--wl-metric-size);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1;
    letter-spacing: -0.5px;
  }
  .hero-unit {
    font-size: var(--ha-font-size-m, 1rem);
    font-weight: 600;
    color: var(--secondary-text-color);
  }
  /* hero-host carries the cosmetics (background, padding, radius)
     so the tinted surface wraps both the .hero grid and any
     expanded stops_ahead panels in one continuous block. */
  .hero-host {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding: var(--ha-space-3, 12px) var(--wl-pad-x);
    background: color-mix(in srgb, var(--wl-accent) 12%, transparent);
    border-radius: var(--wl-radius-lg);
  }
  /* One line: the time and the chevron never wrap. A flat wrapping row
     broke from its end, so a late departure's second time pushed the
     chevron alone onto a line of its own. Now only .hero-label wraps:
     when the name and the pills don't fit beside each other, the pills
     go under the name. A size container so the struck time can leave a
     narrow entry (see .dep-time-planned); the card's own width says
     little here, because the "Jetzt" column takes its share of it. */
  .hero-entry {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    container: wlhero / inline-size;
  }
  /* Direction plus pills, filling whatever the badge, the time and the
     chevron leave over. */
  .hero-label {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    flex: 1 1 0;
    min-width: 0;
  }
  .hero-entry.expandable {
    cursor: pointer;
    user-select: none;
    border-radius: 6px;
    /* Containing block for the connector stub (wide cards only). */
    position: relative;
  }
  /* The dep-row version leans on .type-icon's own margin-right for its
     spacing; .hero-entry is a flex row with its own gap, so the margin
     would double up. */
  .hero-entry .type-icon {
    margin-right: 0;
  }
  .hero-chevron {
    --mdc-icon-size: 18px;
    color: var(--secondary-text-color);
    margin-left: auto;
    flex-shrink: 0;
    /* will-change promotes the chevron to its own composite layer so
       the rotation animates on the GPU instead of triggering a layout
       pass that nudges flex siblings during the transition. */
    will-change: transform;
    transition: transform
      var(--ha-animation-duration-fast, 150ms)
 ease;
  }
  .hero-entry.expanded .hero-chevron {
    transform: rotate(180deg);
  }
  /* Hero-side collapsible panel — same 0fr↔1fr trick as
     .dep-row-detail so the trail animates to intrinsic height. The
     entry itself reuses the same .stops-ahead inner styling. */
  .hero-detail {
    display: grid;
    grid-template-rows: 0fr;
    transition:
      grid-template-rows 0.24s ease,
      margin-top 0.24s ease;
    /* Closed, this panel is a zero-height row that must cost nothing —
       .hero carries no row-gap (see there), so it doesn't. Open, it
       buys its own gap below the entry it belongs to; the entry after
       it already carries one. Transitioned with grid-template-rows so
       the gap grows with the panel instead of snapping at frame one,
       and so the connector stub (which reaches exactly one gap past the
       entry's bottom edge) always meets the trail's top. */
  }
  .hero-detail-inner {
    overflow: hidden;
    min-height: 0;
  }
  .hero-detail.expanded {
    grid-template-rows: 1fr;
    margin-top: var(--wl-hero-row-gap);
  }
  .hero-direction {
    font-weight: 500;
    color: var(--primary-text-color);
    /* Single-line ellipsis. Long Wiener Linien direction names like
       "Floridsdorf, U-Bahn-Station" otherwise wrap onto a 2nd or 3rd
       line and inflate the hero's vertical footprint. min-width: 0 is
       required for text-overflow: ellipsis to work inside flex.

       Basis auto, the name's own width: when the name and the pills
       don't fit side by side, the pills wrap under the name before the
       name loses a letter. (A flexible basis with an 8em floor did that
       too, but held 8em even for a shorter name such as "Simmering",
       so the row wrapped long before it was full.) */
    flex: 1 1 auto;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .hero-platform {
    font-size: var(--ha-font-size-xs, 10px);
    font-weight: 500;
    color: var(--primary-text-color);
    font-variant-numeric: tabular-nums;
    padding: 2px 8px;
    border-radius: 999px;
    background: color-mix(
      in srgb,
      var(--primary-text-color) 10%,
      transparent
    );
  }
  /* Planned S-Bahn departure: the countdown runs off the timetable, not a
     live feed. Text rather than an icon-only badge, because "no live data"
     is the one thing here nobody can guess from a glyph. Secondary text
     colour: it qualifies the time, it isn't a warning. */
  .hero-timetable {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--ha-font-size-xs, 10px);
    font-weight: 500;
    color: var(--secondary-text-color);
    white-space: nowrap;
    padding: 2px 8px;
    border-radius: 999px;
    background: color-mix(
      in srgb,
      var(--primary-text-color) 10%,
      transparent
    );
  }
  .hero-timetable ha-icon {
    --mdc-icon-size: 12px;
    display: flex;
  }
  /* Hero status flags — icon-only badges on the next departure, each
     rendered only when its condition holds AND the user enabled it
     (show_accessibility / show_cooling).
     Sized rather than padded: 2px/6px padding around a 16px glyph
     resolves to 20x28, so the previous border-radius:999px produced a
     lozenge, not the circle it reads as at a glance. A fixed 24px box
     keeps both badges identical whatever glyph sits inside. */
  .hero-a11y,
  .hero-a11y-no,
  .hero-cooling {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    border-radius: 50%;
    flex-shrink: 0;
    forced-color-adjust: none;
    color: #fff;
  }
  .hero-a11y {
    background: var(--wl-a11y);
  }
  /* Comfort flag, rendered only with show_cooling on. Same circle and
     the same white glyph as .hero-a11y so a row carrying both reads as
     one set; only the fill differs. */
  .hero-cooling {
    background: var(--wl-cooling);
  }
  /* A vehicle with steps. Outlined in the warning text colour on the
     card's own surface: a blue disc says step-free at a glance, so this
     one must not be blue at all. The solid surface, not the hero's
     tint, is what lets the strike's gap below match its ground. */
  .hero-a11y-no {
    position: relative;
    box-sizing: border-box;
    border: 1.5px solid currentColor;
    background: var(--wl-strike-ground);
    color: var(--wl-warning-text);
    forced-color-adjust: auto;
  }
  /* ha-icon is inline-level by default, so the ha-svg-icon inside it sits
     on a text baseline and reserves descender space underneath. Inside a
     24px circle that lifts the glyph a couple of pixels above true centre
     — visible on a shape this small. Making ha-icon a flex box of exactly
     the glyph's size removes the line box, and with it the offset. */
  .hero-a11y ha-icon,
  .hero-a11y-no ha-icon,
  .hero-cooling ha-icon {
    --mdc-icon-size: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
  }

  /* Alerts: traffic + elevator items use the same expandable surface. */
  .alert-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .alert {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 10px 12px;
    border-radius: var(--wl-radius-md);
    background: color-mix(in srgb, var(--wl-warning) 12%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wl-warning) 22%, transparent);
    font-size: 0.85rem;
    cursor: pointer;
    user-select: none;
    forced-color-adjust: none;
  }
  .alert.no-detail {
    cursor: default;
  }
  .alert > ha-icon {
    --mdc-icon-size: 18px;
    color: var(--wl-warning);
    flex-shrink: 0;
    margin-top: 1px;
  }
  .alert-body {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
    flex: 1;
  }
  .alert-summary {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
  }
  /* A flex item stops shrinking at its longest word, and at the narrowest
     cell "Hauptstraße" in bold is wider than the row: let it shrink, and
     break inside a word only when the word alone doesn't fit. */
  .alert-title {
    min-width: 0;
    overflow-wrap: anywhere;
    font-weight: 600;
    color: var(--primary-text-color);
  }

  /* Lift location rendered as the path it is — "U3 Mittelbahnsteig ›
     Ausgang Schlachthausgasse › Ausgang Hainburger Weg". The separator is
     decorative and aria-hidden; the row's aria-label still carries the
     original unsegmented string, so the accessible name is unchanged. */
  .lift-path {
    display: inline;
  }
  .lift-path-sep {
    margin: 0 5px;
    color: var(--secondary-text-color);
    font-weight: 400;
  }
  /* An escalator's place follows its bold kind label in running text. */
  .outage-where {
    font-weight: 400;
  }
  /* "Geplant ab …" under the title of an outage that hasn't begun. The row
     comes after what is out now and steps back: nothing is out yet. */
  .alert-meta.outage-planned {
    display: flex;
    gap: 4px;
    margin-top: 2px;
  }
  .outage-planned ha-icon {
    --mdc-icon-size: 14px;
  }
  .alert.planned > ha-icon:first-child {
    color: var(--secondary-text-color);
  }
  /* Reason line with its category pictogram. flex-start keeps the icon on
     the first line when the reason wraps to several. */
  .lift-reason {
    display: flex;
    align-items: flex-start;
    gap: 6px;
  }
  /* The feed shouts some reasons as one long word
     ("FAHRTREPPENERNEUERUNG"), wider than a narrow card: let the span
     shrink and break inside the word. */
  .lift-reason span {
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .lift-reason ha-icon {
    --mdc-icon-size: 16px;
    flex-shrink: 0;
    margin-top: 1px;
    color: var(--wl-accent-text);
  }
  .alert-lines {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .alert-line-badge {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 0.78rem;
    font-weight: var(--ha-font-weight-bold, 700);
    color: #fff;
    background: var(--primary-color);
    forced-color-adjust: none;
  }
  /* Modern reveal: 0fr ↔ 1fr animates to intrinsic height without
     clipping multi-line traffic descriptions. */
  .alert-detail {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.24s ease;
  }
  .alert-detail > .alert-detail-inner {
    overflow: hidden;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .alert.expanded .alert-detail {
    grid-template-rows: 1fr;
  }
  /* Disruption body. utils/traffic-notice.ts recovers the structure the
     operator writes in prose but never marks up — per-line headings,
     statements, and the trailing labelled facts — so the layout can do
     what the <p> soup can't: let someone scan for their own line, or for
     the reason, without reading the whole notice. */
  .alert-desc {
    color: var(--secondary-text-color);
    line-height: 1.45;
  }
  .alert-desc p {
    margin: 0 0 8px;
  }
  .alert-desc p:last-child {
    margin-bottom: 0;
  }

  /* "Linie 43:" / "Linien 40, 41, 42:" — the section header of a per-line
     block. Signage-style: uppercase, tracked out. A notice
     covering seven tram lines is unreadable without these.

     Only rendered when a notice has two or more — a lone heading segments
     nothing and merely restates the line the alert's badge already names,
     so _renderTrafficNotice drops it. */
  /* No accent rule down the side: the caps, weight and tracking already mark
     this as a heading, and the bar painted the station's accent — its lead
     line's colour, which on this card means "this line" — next to a heading
     naming other lines. Flush left, so the
     per-line blocks share one edge with the prose under them. */
  .alert-desc-heading {
    margin: 14px 0 6px;
    color: var(--primary-text-color);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    line-height: 1.3;
  }
  /* No leading gap when the notice opens with a heading. */
  .alert-desc-heading:first-child {
    margin-top: 0;
  }

  /* Labelled facts (Grund / Voraussichtliche Dauer). Pulled out of the
     prose flow and set as label→value pairs above the timing meta row, so
     the two most-asked questions — why, and until when — are findable at
     a glance instead of buried in the last sentence. */
  .alert-facts {
    display: grid;
    gap: 4px 10px;
    margin: 10px 0 0;
    padding-top: 8px;
    border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
  }
  /* Label column sizes to its own text — no minimum. A floor here padded
     the short label ("Grund") out to a width set by nothing in particular,
     which reads as a stray gap rather than as alignment. Rows size
     independently on purpose: with two facts of very different label
     lengths, a shared column would push every value out to the width of
     "Voraussichtliche Dauer". */
  .alert-fact {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 10px;
    align-items: baseline;
  }
  .alert-fact dt {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--secondary-text-color);
    font-size: 0.68rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    line-height: 1.5;
    white-space: nowrap;
  }
  /* Pictogram for the reason category (excavator, ambulance, …) and the
     date/time distinction. Decorative — the label text beside it already
     names the field, so it carries aria-hidden and adds nothing for a
     screen reader. Sized off the label rather than the body text so it
     stays subordinate to the value. */
  .alert-fact dt ha-icon {
    --mdc-icon-size: 14px;
    flex-shrink: 0;
    color: var(--wl-accent-text);
  }
  .alert-fact dd {
    margin: 0;
    color: var(--primary-text-color);
  }
  /* Narrow cards can't hold a label column beside "Voraussichtliche
     Dauer" — stack instead of letting the value squeeze to two words a
     line. Matches the 360px breakpoint the rest of the card uses. */
  @container wlcard (inline-size < 360px) {
    .alert-fact {
      grid-template-columns: 1fr;
      gap: 0;
    }
  }
  .alert-meta {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    color: var(--secondary-text-color);
    font-size: 0.78rem;
    font-variant-numeric: tabular-nums;
  }
  .alert-location-chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }
  .alert-location-chip ha-icon {
    --mdc-icon-size: 14px;
    color: var(--secondary-text-color);
  }
  .alert-chevron {
    margin-left: auto;
    --mdc-icon-size: 20px;
    color: var(--secondary-text-color);
    transition: transform var(--ha-animation-duration-fast, 150ms) ease;
    flex-shrink: 0;
  }
  .alert.expanded .alert-chevron {
    transform: rotate(180deg);
  }

  /* Departure rows: rack-style repeated unit. Soft accent surface so the
     section reads as a single coherent block rather than a row of
     dividers. */
  /* Snap the badge box to whole pixels. Unrounded it is 48.64px
     (0.85rem × 2.4 + 16px at a 16px root), which leaves both the badge's
     right border and the trail aligned to it on a fractional x. The
     row's connector stub and the panel's segments resolve to the same
     coordinate but sit in different containing blocks, so the browser
     rounds their edges independently and the stub paints a device pixel
     wider than the line it continues.

     Rounding the token alone is not enough — that moves the trail off a
     badge which is still 48.64px, which is the misalignment this
     replaced. Because .line-badge derives its min-width from the same
     token, snapping here moves the badge and the trail together: badge
     48px, right border and stroke both landing on 52px.

     Guarded because a failing round() would make the token invalid at
     computed-value time, cascading into both the badge's min-width and
     --wl-trail-x. */
  @supports (width: round(down, 1px, 1px)) {
    :host {
      --wl-badge-width: round(
        down,
        calc(0.85rem * 2.4 + var(--wl-badge-pad-x) * 2),
        1px
      );
    }
  }
  .dep-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    /* x of the trail's stroke centre, measured from a row's left edge.
       The open row's connector stub, the trail's line and its dots all
       derive from this one value, which is what guarantees they meet.

       The stroke sits flush inside one of the badge's vertical borders,
       so it reads as that border carrying on downwards: the left one on
       narrow cards, where the trail stays at the card's edge and long
       station names keep their full width, and the right one once the
       container-query override further down has room to indent it.
       Either way the stroke is inside the badge's footprint, which is
       what lets the stub emerge from under the badge.

       --wl-badge-width (on :host) is exact rather than approximate:
       nothing resets box-sizing in this shadow root, so .line-badge is
       content-box, and it derives its min-width from that same token.
       Kept in rem, not em, so nothing re-resolves against a
       descendant's own font-size. */
    /* The .dep-row grid's column gap, named so the direction cell can
       subtract it when aligning itself to the stop names. */
    --wl-dep-col-gap: var(--ha-space-2, 8px);
    --wl-trail-x: calc(var(--stops-ahead-dot-size) / 2);
  }
  .dep-row {
    display: grid;
    grid-template-columns: max-content 1fr auto auto auto;
    align-items: center;
    gap: var(--wl-dep-col-gap);
    /* Symmetric: the old right-hand 2px matched nothing and left every
       row sitting 2px left of centre in its container. */
    padding: var(--ha-space-2, 8px) var(--wl-row-pad-left);
    border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
    transition: background-color
      var(--ha-animation-duration-fast, 150ms)
 ease;
  }
  .dep-row:last-child {
    border-bottom: none;
  }
  /* Soft tint on hover so brushing the cursor across the list reads
     as interactive without flashing. Mirrors the Linz card. The
     prefers-reduced-motion block at the bottom of this stylesheet
     neutralises the transition for users who opt out. */
  .dep-row:hover {
    background: color-mix(
      in srgb,
      var(--primary-text-color) 4%,
      transparent
    );
  }
  /* When the row carries a stops_ahead panel, the entire row becomes a
     button-like surface. Cursor and user-select cues mirror the alert
     pattern (.alert) so the affordance is consistent across the card. */
  .dep-row.expandable {
    cursor: pointer;
    user-select: none;
    /* Containing block for the open row's connector stub below. */
    position: relative;
    /* Divider moves to the trailing .dep-row-detail (which an expandable
       row always emits, expanded or not) so the rule falls BELOW the
       stops-ahead trail: the trail reads as part of this departure and
       the line separates it from the next one. */
    border-bottom: none;
  }
  .row-chevron {
    --mdc-icon-size: 18px;
    color: var(--secondary-text-color);
    flex-shrink: 0;
    transition: transform
      var(--ha-animation-duration-fast, 150ms)
 ease;
  }
  .dep-row.expanded .row-chevron {
    transform: rotate(180deg);
  }
  /* Connector stub: bridges the gap between the line-badge and the trail
     in the panel below, so the trail reads as growing out of the badge
     rather than floating under it. It spans from the row's vertical
     centre to the row's bottom edge, and .line-badge (z-index 1) paints
     over the upper half — that way the stub appears to start exactly at
     the badge's bottom edge without hard-coding the badge's height. The
     panel's own line starts at its top edge, which is flush against the
     row's bottom, so the two form one continuous stroke. */
  .dep-row.expanded::after {
    content: "";
    position: absolute;
    left: calc(var(--wl-trail-x) - var(--stops-ahead-line-width) / 2);
    top: 50%;
    bottom: 0;
    width: var(--stops-ahead-line-width);
    background: var(--stops-ahead-line, var(--primary-color));
  }
  /* Square off the badge corner the trail leaves from, so the stroke
     reads as continuing out of the badge rather than sliding past a
     rounded edge. Which corner that is follows --wl-trail-x: a
     flush-left trail leaves from the badge's leading edge, an indented
     one from its trailing edge (flipped in the wide-card override). */
  .dep-row.expanded .line-badge {
    border-bottom-left-radius: 0;
  }
  /* Detail panel: sibling <li> rendered immediately below an expandable
     .dep-row. The 0fr ↔ 1fr trick mirrors .alert-detail and animates to
     intrinsic height so the stop list never clips. The panel is always
     in the DOM (inside aria-hidden) so screen readers can step into it
     when expanded; collapse just zeroes the row track. */
  .dep-row-detail {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.24s ease;
    list-style: none;
    /* Carries the divider on behalf of its .dep-row (see above). Applied
       in both states rather than only on .expanded: collapsed the panel
       is zero-height, so the rule lands exactly where the row's own
       border used to sit, and it then travels smoothly with the panel
       instead of snapping between two positions mid-animation. */
    border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
  }
  .dep-row-detail:last-child {
    border-bottom: none;
  }
  .dep-row-detail-inner {
    overflow: hidden;
    min-height: 0;
  }
  .dep-row-detail.expanded {
    grid-template-rows: 1fr;
  }
  /* Metro-map style trail: a vertical line in the line's brand colour
     with one filled dot per stop. Indent matches the row's line-badge
     (min-width 2.4em) + gap (8px) so the line visually descends from
     under the badge. The connecting line is drawn as a 3px-wide pseudo-
     element under the dot column; dots overlap it so they appear "on"
     the line. The terminus stop highlights with a hollow ring + bold
     name to anchor the destination. */
  .stops-ahead {
    --stops-ahead-line: var(--primary-color);
    /* Doubles as the gap between stops and the panel's top padding, so
       a stop's connector segment can bridge either with one offset. */
    --stops-ahead-gap: var(--ha-space-2, 8px);
    list-style: none;
    margin: 0;
    /* Symmetric top and bottom. The old 10px bottom existed to feed the
       removed single stroke's end calculation (bottom: 10px + half a
       dot); with the line drawn per stop it described nothing. */
    padding: var(--stops-ahead-gap) var(--ha-space-2, 8px)
      var(--stops-ahead-gap) 0;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--stops-ahead-gap);
    color: var(--secondary-text-color);
    font-size: 0.85rem;
    line-height: 1.3;
  }
  /* The vertical line, drawn per stop rather than as one stroke down the
     whole list. Each stop carries an upper segment (from the gap above
     down to its own dot) and a lower one (from its dot to its bottom
     edge); the first stop has no upper segment and the last no lower
     one, so the line begins and ends exactly on a dot.

     A single stroke pinned to the list's top and bottom was simpler but
     assumed every stop is one row tall. Expanding the terminus's
     transfer chips makes that entry taller while its dot stays centred
     in it, so the stroke overshot the ring. Segments are measured
     against each stop's own box, so any stop can grow without the ends
     drifting. They sit behind the dots, which carry z-index 1. */
  .stops-ahead-stop:not(:first-child)::before,
  .dep-row-detail .stops-ahead-stop::before,
  .stops-ahead-stop:not(:last-child)::after {
    content: "";
    position: absolute;
    left: calc(var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2);
    width: var(--stops-ahead-line-width);
    background: var(--stops-ahead-line);
    /* Square ends, deliberately. The single stroke this replaced carried
       border-radius: 2px, which only ever rounded the two far ends of a
       list-long bar. On segments a fraction of that length, a 2px radius
       on a 2px-wide bar curves away enough of both ends to read as a
       thinner line than the row's connector stub, and to pinch every
       join into an apparent gap. Butt joins are what make the segments
       read as one stroke. */
  }
  /* Upper segment. In a departure panel the first stop gets one too, so
     the line reaches the panel's top edge and meets the row's connector
     stub — the panel's top padding equals the inter-stop gap, so the
     same offset covers both cases. The hero panel has no stub, so its
     first stop keeps the line starting at the dot. */
  .stops-ahead-stop:not(:first-child)::before,
  .dep-row-detail .stops-ahead-stop::before {
    top: calc(-1 * var(--stops-ahead-gap));
    height: calc(50% + var(--stops-ahead-gap));
  }
  /* Lower segment: runs to the stop's bottom edge, where the next stop's
     upper segment picks it up across the gap. */
  .stops-ahead-stop:not(:last-child)::after {
    top: 50%;
    bottom: 0;
  }
  /* Departure-row trail: driven by --wl-trail-x so it always shares an
     axis with its row's connector stub. Indenting the list is enough —
     the dots and their segments are positioned inside each stop, so they
     follow. Two classes of specificity, so this wins over the wide-card
     override further down without being repeated inside that container
     query. The hero's copy of .stops-ahead is unaffected — it has no
     badge to grow from. */
  .dep-row-detail .stops-ahead {
    padding-left: calc(var(--wl-trail-x) - var(--stops-ahead-dot-size) / 2);
  }
  .stops-ahead-stop {
    position: relative;
    display: flex;
    flex-direction: column;
    /* Owns the space under the name row on its own — .stops-ahead-others
       used to add a further 2px margin-top, so the real gap was 6px and
       you had to find both declarations to know it. */
    gap: var(--ha-space-1, 4px);
    padding-left: calc(
      var(--stops-ahead-dot-size) + var(--stops-ahead-name-gap)
    );
    min-height: var(--stops-ahead-dot-size);
  }
  .stops-ahead-row {
    display: flex;
    align-items: center;
    gap: var(--ha-space-2, 8px);
    min-height: var(--stops-ahead-dot-size);
  }
  /* A stop with transfers to other lines: a click anywhere on its row
     opens them, as the +N button does. Stops with U-Bahn chips only (no
     +N) keep the text cursor, since there is nothing to click. */
  .stops-ahead-row.expandable {
    cursor: pointer;
  }
  .stops-ahead-dot {
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: var(--stops-ahead-dot-size);
    height: var(--stops-ahead-dot-size);
    border-radius: 50%;
    background: var(--stops-ahead-line);
    z-index: 1;
    forced-color-adjust: none;
  }
  /* Estimated arrival at the stop (show_stop_times): the departure's own
     time plus the timetable's minutes to here. Tabular figures and a fixed
     inline size keep the names in one column, also for a stop the timetable
     gave no time for, which renders the element empty. */
  .stops-ahead-time {
    flex: 0 0 auto;
    inline-size: 5ch;
    font-variant-numeric: tabular-nums;
  }
  /* A late departure: the timetable's arrival struck through, then the
     expected one, the way the route card prints a late boarding time. The
     strike and the second time carry the delay; the red comes on top only
     with show_delay_colors. Same mix as the route card's late time: the
     theme's error red alone measures 4.0:1 on a dark card at this size,
     and 15% of the body text lifts it past 4.5:1. */
  .stops-ahead-times {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: baseline;
    gap: var(--ha-space-1, 4px);
  }
  .stops-ahead-time--planned {
    text-decoration-thickness: 1.5px;
  }
  .stops-ahead-time.late {
    color: var(--wl-error-text);
    font-weight: 600;
  }
  /* The slot of a stop without a time on a struck-through trail: as wide
     as the two times its neighbours carry. */
  .stops-ahead-time--pair {
    inline-size: calc(10ch + var(--ha-space-1, 4px));
  }
  /* On a narrow card the struck time gives its room back to the stop
     names; the expected time stays, and so does the spoken delay. */
  @container wlcard (inline-size < 360px) {
    .stops-ahead-time--planned {
      display: none;
    }
    .stops-ahead-time--pair {
      inline-size: 5ch;
    }
  }
  /* Read out, not shown. */
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .stops-ahead-name {
    color: var(--primary-text-color);
    flex: 0 1 auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .stops-ahead-stop.terminus .stops-ahead-name {
    font-weight: 600;
  }
  .stops-ahead-stop.terminus .stops-ahead-dot {
    /* Hollow ring at the terminus, anchoring "this is where you end up". */
    background: var(--card-background-color, var(--ha-card-background, #fff));
    box-shadow: inset 0 0 0 var(--stops-ahead-line-width) var(--stops-ahead-line);
  }
  /* A station the train goes through without a call. Its dot becomes a
     short work-zone capsule on the line, striped like barrier tape in the
     line's own colour: the line runs on through it, and the stop is
     closed. The inner stripes take the card colour, as the terminus ring
     does. 3px stripes stay distinct at 1x on a wall tablet. The name steps
     back to the times' grey; the note keeps the body colour, since it is
     what someone acts on and the grey on a light theme's tinted hero
     measures 4.1:1. */
  .stops-ahead-stop.skipped .stops-ahead-dot {
    left: calc(var(--stops-ahead-dot-size) / 2 - 4px);
    width: 8px;
    height: 20px;
    border-radius: 4px;
    background: repeating-linear-gradient(
      -45deg,
      var(--stops-ahead-line) 0 3px,
      var(--card-background-color, var(--ha-card-background, #fff)) 3px 6px
    );
    box-shadow: inset 0 0 0 1.5px var(--stops-ahead-line);
  }
  .stops-ahead-stop.skipped .stops-ahead-name {
    color: var(--secondary-text-color);
  }
  .stops-ahead-skip {
    flex: 0 0 auto;
    color: var(--primary-text-color);
    font-size: 0.85em;
    white-space: nowrap;
  }
  /* The note as a button, where Wiener Linien's notice says why: the text
     itself is the control, with an ⓘ after it. No pill and no fill: among
     the transfer chips it must still read as a remark about the stop, not
     as another line to change to. 24px tall for a finger (the row itself
     is only as tall as the dot). */
  .stops-ahead-skip--more {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-height: 24px;
    margin: 0;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-size: 0.85em;
    text-align: start;
    cursor: pointer;
  }
  .stops-ahead-skip--more ha-icon {
    --mdc-icon-size: 15px;
    flex-shrink: 0;
    color: var(--secondary-text-color);
  }
  .stops-ahead-stop.notice-expanded .stops-ahead-skip--more ha-icon {
    color: var(--primary-text-color);
  }
  /* With its notice open, the work-zone capsule runs the whole height of
     the stop: the striped stretch of line is as long as the text about it,
     and the notice needs no box or rule of its own to belong to it. The
     text starts in the times' column, like everything else at a stop, in
     the card's notice type, the labels in the small caps the disruption
     facts use. */
  .stops-ahead-stop.skipped.notice-expanded .stops-ahead-dot {
    top: 1px;
    bottom: 1px;
    height: auto;
    transform: none;
  }
  .stops-ahead-notice {
    margin: 0 0 var(--ha-space-2, 8px);
    color: var(--secondary-text-color);
    font-size: 0.85em;
    line-height: 1.45;
    overflow-wrap: anywhere;
  }
  .stops-ahead-notice p {
    margin: 0 0 6px;
  }
  .stops-ahead-notice-heading {
    color: var(--primary-text-color);
    font-weight: 600;
  }
  .stops-ahead-notice-facts {
    display: grid;
    gap: 6px;
    margin: 0;
  }
  /* One column: the labels differ too much in length ("Ersatz",
     "Maßnahmen") for a shared label column in a panel this narrow. */
  .stops-ahead-notice-facts .alert-fact {
    grid-template-columns: 1fr;
    gap: 0;
  }
  /* On a narrow card the note would squeeze the name down to "Neu…",
     which no longer says which station is skipped. There it takes a line
     of its own under the name, after any chips; the stop grows, and its
     segments and capsule follow, as they do for open transfers. Past an
     empty time slot (show_stop_times) it indents by that slot, 5ch of
     the row's type in the note's smaller ch. */
  @container wlcard (inline-size < 360px) {
    .stops-ahead-stop.skipped .stops-ahead-row {
      flex-wrap: wrap;
      row-gap: 0;
    }
    .stops-ahead-stop.skipped .stops-ahead-skip {
      flex-basis: 100%;
      order: 1;
      /* The indent below is padding: without this it comes on top of the
         100 % and the note's box runs that far past the row (41 px at
         324 px, measured on the box 2026-11-15). */
      box-sizing: border-box;
    }
    .stops-ahead-stop.skipped .stops-ahead-time + .stops-ahead-name + .stops-ahead-skip {
      padding-inline-start: calc(5ch / 0.85 + var(--ha-space-2, 8px));
    }
  }
  /* A narrow row has no room for a long run of chips beside the name: at
     240 px Bhf. Meidling's five S-Bahn chips push the +N toggle 57 px out
     of the row. Chips that don't fit beside the name wrap under it, and a
     run wider than the row wraps in itself. A row they fit in is
     unaffected.
     With a time in front there is less room still: the U-Bahn chips take
     the name's whole width ("16:20 [U3] [S45]" with no station). There the
     name keeps at least half the row and the chips sit at the row's end. */
  @container wlcard (inline-size < 360px) {
    .stops-ahead-row {
      flex-wrap: wrap;
      row-gap: 2px;
    }
    /* The child selector lifts this over the base .stops-ahead-metros
       rule, which comes later in the file: a container query adds no
       specificity. */
    .stops-ahead-row > .stops-ahead-metros {
      flex-shrink: 1;
      min-width: 0;
    }
    .stops-ahead-stop.timed .stops-ahead-name {
      flex: 1 0 50%;
    }
    .stops-ahead-stop.timed .stops-ahead-metros {
      margin-inline-start: auto;
    }
    .stops-ahead-stop.timed .stops-ahead-metros + .stops-ahead-other-toggle {
      margin-left: 0;
    }
  }
  /* Transfer-line chips: small pill badges. U-Bahn chips sit inline
     immediately after the station name (always visible, brand-coloured).
     Tram/bus/night transfers sit behind the right-aligned toggle button
     ("+N" with a chevron) and wrap to a second row inside the same
     stop entry when expanded. */
  .stops-ahead-metros {
    display: inline-flex;
    flex-wrap: wrap;
    gap: var(--ha-space-1, 4px);
    flex-shrink: 0;
  }
  .stops-ahead-line-chip {
    display: inline-block;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: var(--ha-font-weight-bold, 700);
    color: #fff;
    background: var(--primary-color);
    line-height: 1.4;
    forced-color-adjust: none;
  }
  /* "+N ▾" toggle button: pill-shaped, neutral background, chevron
     rotates when the non-metro chip group below is expanded. Pinned
     to the right via margin-left:auto. */
  .stops-ahead-other-toggle {
    margin-left: auto;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 1px 4px 1px 6px;
    border: 0;
    border-radius: 999px;
    background: color-mix(
      in srgb,
      var(--secondary-text-color) 14%,
      transparent
    );
    color: var(--secondary-text-color);
    font-size: 0.7rem;
    font-weight: var(--ha-font-weight-bold, 700);
    cursor: pointer;
    flex-shrink: 0;
    line-height: 1.4;
  }
  .stops-ahead-other-toggle ha-icon {
    --mdc-icon-size: 14px;
    transition: transform
      var(--ha-animation-duration-fast, 150ms)
 ease;
  }
  .stops-ahead-stop.transfers-expanded .stops-ahead-other-toggle ha-icon {
    transform: rotate(180deg);
  }
  /* Second-row container for non-metro chips. Wraps freely; sits below
     the station-name row so its width never pushes the layout. */
  .stops-ahead-others {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ha-space-1, 4px);
  }
  /* Non-metro chips render slightly lighter so the inline U-Bahn chips
     stay the dominant signal. */
  .stops-ahead-line-chip--other {
    opacity: 0.92;
  }
  .line-badge {
    /* Paints over the upper half of an open row's connector stub, so the
       stub emerges from the badge's bottom edge. */
    position: relative;
    z-index: 1;
    /* Declared here rather than on the .expanded rule so the corner
       eases back on collapse too. The reduced-motion block at the foot
       of this stylesheet neutralises it for users who opt out. */
    transition: border-radius
      var(--ha-animation-duration-fast, 150ms)
 ease;
    text-align: center;
    font-family: "WL Sans", var(--ha-font-family-body, system-ui), sans-serif;
    font-weight: 700;
    color: #fff;
    border-radius: 6px;
    padding: 3px var(--wl-badge-pad-x);
    min-width: calc(var(--wl-badge-width) - var(--wl-badge-pad-x) * 2);
    font-size: 0.85rem;
    background: var(--primary-color);
    forced-color-adjust: none;
  }
  /* Towards cell: type-icon sits as a sibling of .towards-rows so when
     the delay wraps under the direction name, both rows share the same
     left edge — aligned with the direction's text, not the icon. */
  .towards {
    display: flex;
    align-items: baseline;
    min-width: 0;
    color: var(--primary-text-color);
  }
  .towards-rows {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 6px;
    row-gap: 2px;
    flex: 1 1 auto;
    min-width: 0;
  }
  .towards-name {
    flex: 1 1 auto;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .type-icon {
    --mdc-icon-size: 16px;
    color: var(--secondary-text-color);
    margin-right: 4px;
    vertical-align: 1px;
  }
  /* Sits in the same wrap slot as .delay; see .hero-timetable. */
  .timetable-note {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    color: var(--secondary-text-color);
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .timetable-note ha-icon {
    --mdc-icon-size: 14px;
    display: flex;
  }
  .delay {
    color: var(--wl-warning-text);
    font-size: 0.85rem;
    font-weight: 500;
    white-space: nowrap;
    flex-shrink: 0;
  }
  /* Trailing column container — holds the optional platform pill and
     the optional flags icons in one grid cell. Inline-flex so platform
     sits left of flags (and thus left of the wheelchair icon, per the
     portfolio convention). */
  .row-end {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  /* Platform pill — small, muted, monospace digits so "Steig 7" /
     "Gleis 12" line up visually across rows. Same shape as Linz's
     .row-platform with the wiener-namespace tokens. */
  .row-platform {
    font-size: var(--ha-font-size-xs, 10px);
    color: var(--secondary-text-color);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    padding: 1px 6px;
    border-radius: 4px;
    background: color-mix(
      in srgb,
      var(--secondary-text-color) 12%,
      transparent
    );
  }
  .row-flags {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--secondary-text-color);
  }
  .row-flags ha-icon {
    --mdc-icon-size: 16px;
  }
  .row-flags .disturbance {
    color: var(--wl-warning);
  }
  .row-flags .a11y-no {
    position: relative;
    display: inline-flex;
    color: var(--wl-warning-text);
  }
  /* MDI has no wheelchair-off glyph, so the strike is drawn: one bar
     corner to corner over the wheelchair. It runs close to the figure's
     own arm, so like the -off icons it cuts a gap into the glyph (the
     ring in the ground colour); without one it merges into the arm. */
  .row-flags .a11y-no::after,
  .hero-a11y-no::after {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 2px;
    height: 18px;
    margin: -9px 0 0 -1px;
    border-radius: 1px;
    background: currentColor;
    box-shadow: 0 0 0 1px var(--wl-strike-ground);
    transform: rotate(-45deg);
  }
  .countdown {
    font-family: "WL Sans", var(--ha-font-family-body, system-ui), sans-serif;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    min-width: 50px;
    text-align: right;
    color: var(--secondary-text-color);
    white-space: nowrap;
  }
  /* State colours — Linz parity. now / late / early class lights up
     the countdown so the user catches the schedule deviation at a
     glance without parsing the delay text. The Wiener Linien API does
     not expose a realtime-vs-scheduled distinction, so the live-pulse
     dot Linz uses isn't applicable here — countdowns are coloured
     purely by their delay state. */
  /* .now is per-ROW, not per-station: the row re-declares
     --wl-accent-text from its own line (see _rowAccentText), because the
     value inherited from .station is the hero lead's colour — two lines
     both at Jetzt otherwise paint the same hue. Only this list surface
     resolves per row; the hero and header keep the station accent. */
  .countdown.now   { color: var(--wl-accent-text); }
  .countdown.late  { color: var(--wl-error-text); }
  .countdown.early { color: var(--wl-rt-text); }

  /* Estimated departure time (show_departure_time). In a row it stacks
     under the countdown in the same grid cell, right-aligned with it, so
     nothing to its left moves. The row grows by the clock's line; that is
     the price of switching the option on, and set any tighter the two
     lines read as one cramped block. Quieter than the
     countdown (secondary colour, regular weight), since the minutes stay
     what a glance is for. In the hero it closes the entry, before the
     chevron. A late departure
     prints the timetable's time struck through first, styled like the
     trail's arrival times: the strike and the second time carry the
     delay, the red comes on top only with show_delay_colors, in the same
     mix as .stops-ahead-time.late for contrast. */
  .row-time {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
  }
  .row-time .countdown {
    line-height: 1.2;
  }
  .dep-time {
    display: inline-flex;
    align-items: baseline;
    gap: var(--ha-space-1, 4px);
    flex-shrink: 0;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .dep-time--row {
    font-size: var(--ha-font-size-s, 12px);
    line-height: 1.2;
    color: var(--secondary-text-color);
  }
  .dep-time--hero {
    font-weight: 600;
    color: var(--primary-text-color);
  }
  .dep-time-planned {
    text-decoration-thickness: 1.5px;
  }
  /* A narrow hero entry drops the struck time and gives its room to the
     name; the expected time stays, and so does the spoken delay. 22em
     holds the badge, a name of about ten letters, a platform pill, both
     times and the chevron on one line. */
  @container wlhero (inline-size < 22em) {
    .dep-time-planned {
      display: none;
    }
  }
  .dep-time-clock.late {
    color: var(--wl-error-text);
    font-weight: 600;
  }

  /* Empty / fallback states */
  .empty {
    padding: 18px 0;
    color: var(--secondary-text-color);
    text-align: center;
    font-size: 0.85rem;
  }

  /* Stale-feed empty state: a headline in the same voice as the other
     empty states, then the explanation. Horizontal padding (absent on the
     plain .empty, which is a single short line) keeps the detail sentence
     off the card edge on narrow dashboards. */
  .empty.stale {
    padding: 18px 12px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .empty .empty-title {
    font-weight: 500;
    color: var(--primary-text-color);
  }
  .empty .empty-detail {
    /* 34em keeps the sentence near the 45-75 character measure that
       reads comfortably, without forcing a width on narrow cards. */
    max-width: 34em;
    margin: 0 auto;
    line-height: 1.4;
  }
  .empty .empty-meta {
    font-size: 0.78rem;
    opacity: 0.75;
  }

  /* Partial staleness: some lines at this stop still report, so the board
     renders normally and this note explains the gap rather than replacing
     the list. Deliberately quiet — the departures are the content. */
  .stale-note {
    padding: 4px 0 8px;
    color: var(--secondary-text-color);
    font-size: 0.78rem;
  }

  /* Footer: attribution timestamp / etc. Right-pin via margin-left:auto.
     Lives inside .wrap (which already pads horizontally), so padding
     stays vertical-only. */
  .foot {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 0;
    /* Eat .wrap's flex gap above and bottom padding below, so .foot
       butts up against the last row's bottom edge AND bottoms-out at
       the card edge — matching linz-linien (where .foot is a direct
       ha-card child with no gap above and no padding below). Without
       margin-top, .wrap's --wl-row-gap pushes the divider 12px below
       the last row; without margin-bottom, the timestamp sits 8px +
       --wl-pad-y above the card edge instead of being vertically
       centred between divider and edge. */
    margin-top: calc(-1 * var(--wl-row-gap));
    margin-bottom: calc(-1 * var(--wl-pad-y));
    border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
    font-size: 0.7rem;
    color: var(--secondary-text-color);
  }
  .timestamp {
    margin-left: auto;
  }

  /* Dev-mode strip — visible only with ?wl_debug=1 or localStorage.wl_debug=1 */
  .dev-strip {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    border: 1px dashed var(--secondary-text-color, rgba(0, 0, 0, 0.3));
    border-radius: var(--wl-radius-sm);
    font-size: 0.7rem;
    color: var(--secondary-text-color);
  }
  .dev-strip-label {
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .dev-strip button {
    padding: 4px 10px;
    border-radius: var(--wl-radius-sm);
    border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
    background: transparent;
    color: var(--primary-text-color);
    font-family: inherit;
    font-size: 0.78rem;
    cursor: pointer;
  }
  .dev-strip button:hover {
    opacity: 0.8;
  }
  .dev-strip .dev-strip-clear {
    margin-left: auto;
    color: var(--secondary-text-color);
  }

  /* Dev-mode palette panel. Every row shows one accent resolved for both
     schemes at once, on both accented surfaces the countdown lands on —
     so it deliberately does NOT follow the active theme: the two scheme
     blocks carry HA's stock card backgrounds inline. */
  .dev-palette {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 6px;
    padding: 8px;
    border: 1px dashed var(--secondary-text-color, rgba(0, 0, 0, 0.3));
    border-radius: var(--wl-radius-sm);
    overflow-x: auto;
  }
  .dev-pal-row {
    display: grid;
    grid-template-columns: 8.5rem 1fr 1fr;
    align-items: stretch;
    gap: 6px;
    min-width: 30rem;
  }
  .dev-pal-id {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    min-width: 0;
  }
  .dev-pal-id code {
    font-size: 0.62rem;
    color: var(--secondary-text-color);
  }
  .dev-pal-badge {
    align-self: flex-start;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.68rem;
    font-weight: 700;
    color: #fff;
    forced-color-adjust: none;
  }
  .dev-pal-scheme {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 5px 6px;
    border-radius: var(--wl-radius-sm);
    border: 1px solid rgba(128, 128, 128, 0.35);
  }
  /* Deliberately a plain horizontal label: writing-mode + rotate would
     save a few px but this panel exists to be read on the old WebViews
     that motivated the fix in the first place. */
  .dev-pal-scheme-label {
    font-size: 0.58rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #8a8a8a;
    flex-shrink: 0;
  }
  .dev-pal-chip {
    display: flex;
    align-items: baseline;
    gap: 5px;
    padding: 4px 6px;
    border-radius: 4px;
    min-width: 0;
  }
  .dev-pal-word {
    font-weight: 700;
    font-size: 0.85rem;
    white-space: nowrap;
  }
  .dev-pal-ratio {
    font-size: 0.62rem;
    font-variant-numeric: tabular-nums;
  }
  .dev-pal-ratio.pass {
    color: #4caf50;
  }
  .dev-pal-ratio.fail {
    color: #ff5252;
  }
  .dev-pal-surface {
    font-size: 0.55rem;
    color: #8a8a8a;
  }
  .dev-pal-out {
    margin-left: auto;
    font-size: 0.6rem;
    color: #8a8a8a;
  }

  /* QR icon button — gentle accent tint while the panel is expanded
     so the toggle state reads at a glance, mirroring how dep-row's
     row-chevron flips on expand. */
  .qr-toggle.expanded {
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
    color: var(--primary-text-color);
  }
  /* Inline QR panel — same 0fr↔1fr grid-template-rows trick as
     .dep-row-detail and .stops-ahead-detail so the panel animates to
     its intrinsic height and never clips the canvas mid-transition.
     Sits between the header and the hero so the QR feels like an
     extension of the stop card rather than a modal interruption. */
  .qr-panel {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows 0.24s ease;
  }
  .qr-panel.expanded {
    grid-template-rows: 1fr;
  }
  .qr-panel-inner {
    overflow: hidden;
    min-height: 0;
  }
  .qr-panel-body {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 12px 0 4px;
    cursor: pointer;
  }
  /* Canvas wrapper — qr-creator appends a 220×220 canvas; the white
     plate gives the QR a quiet zone independent of theme background
     so contrast stays clean in dark mode too. */
  .qr-canvas {
    padding: 10px;
    background: #fff;
    border-radius: var(--wl-radius-md);
    line-height: 0;
    forced-color-adjust: none;
  }
  .qr-canvas canvas {
    display: block;
    width: 100%;
    max-width: 220px;
    height: auto;
  }
  .qr-panel-hint {
    margin: 0;
    text-align: center;
    font-size: 0.78rem;
    color: var(--secondary-text-color);
    line-height: 1.4;
    max-width: 280px;
  }

  /* Width steps. The card is its own query container (wlcard on :host),
     and a container never matches its own query: a :host rule in one of
     these blocks is dead, so a token retuned per step goes on ha-card. */
  @container wlcard (inline-size < 360px) {
    .tabs {
      padding: 0 8px;
    }
    .tab {
      padding: 0 8px;
      font-size: 0.8125rem;
    }
    /* At the narrowest a row's direction cell is narrower than "1 Min.
       verspätet": the delay and the timetable note may wrap onto a second
       line instead of running past the row. */
    .delay,
    .timetable-note {
      white-space: normal;
      flex-shrink: 1;
      min-width: 0;
    }
    /* The platform pill and the flags move under the direction, so the
       direction name gets the row's width instead of a single letter. The
       badge, the countdown and the chevron span both lines. */
    .dep-row {
      grid-template-columns: max-content 1fr auto auto;
      row-gap: 2px;
    }
    .dep-row > .line-badge,
    .dep-row > .countdown,
    .dep-row > .row-time,
    .dep-row > .row-chevron {
      grid-row: 1 / span 2;
    }
    .dep-row > .towards {
      grid-column: 2;
      grid-row: 1;
    }
    .dep-row > .row-end,
    .dep-row > .towards + span {
      grid-column: 2;
      grid-row: 2;
      justify-self: start;
    }
    /* With the platform, the wheelchair and the snowflake all switched on,
       that second line is wider than the direction's column and would push
       the chevron past the row. It may wrap instead. */
    .dep-row > .row-end {
      flex-wrap: wrap;
      min-width: 0;
    }
  }

  /* Narrow cards (sidebar dashboards, mobile portrait) — the hero
     stacks "Jetzt"/countdown above the line + towards row so the
     direction name gets the full container width instead of being
     truncated next to a wide "Jetzt". */
  @container wlcard (inline-size < 420px) {
    .hero {
      display: flex;
      flex-direction: column;
      align-items: stretch;
      /* No gap here either — flex spaces a zero-height closed panel
         exactly the way grid does. The item margins carry it. */
    }
    /* The negative margins above are a grid-row-sizing fix. Here the
       hero is a flex column, the countdown is its own stacked line, and
       it must take its natural footprint and full width back — left as
       is, the margins would pull the entry below up into it. Selector is
       kept at .hero > .hero-time: a container query adds no specificity,
       so a bare .hero-time would lose to the base rule. */
    .hero > .hero-time {
      align-self: stretch;
      /* Stacked above the first entry, so it buys the gap the entry's
         own ~ rule doesn't give it (that rule skips the first entry). */
      margin-block: 0 var(--wl-hero-row-gap);
    }
  }

  @container wlcard (inline-size > 480px) {
    .icon-tile ha-icon {
      --mdc-icon-size: 24px;
    }
    /* Wide enough to afford the metro-map indent. The stroke's right
       edge sits flush with the badge's right border (hence the half
       line-width back-off), so with that corner squared off the line
       reads as the border itself continuing downwards rather than as a
       separate stroke starting near it. Narrow cards keep the
       flush-left layout for readability of long station names. Moving
       the token moves the stub, the line and the dots together. */
    .dep-list {
      --wl-trail-x: calc(
        var(--wl-row-pad-left) + var(--wl-badge-width) -
          var(--stops-ahead-line-width) / 2
      );
    }
    /* Nudge the direction text onto the same axis as the stop names
       below it. The grid puts this cell at badge + column-gap; a stop
       name sits at the dot column + its name gap, and the dot column is
       inset from the badge's right border by half a dot less half the
       stroke. The difference is what's added back here — 6px at the
       default tokens. Wide cards only: on narrow ones the trail runs
       flush left, so the stop names are far to the LEFT of the direction
       and closing the gap would drag this text under the badge. */
    .towards {
      margin-left: calc(
        var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2 +
          var(--stops-ahead-name-gap) - var(--wl-dep-col-gap)
      );
    }
    /* Trail is indented out here, so it leaves the badge's trailing
       edge — square that corner instead of the leading one. */
    .dep-row.expanded .line-badge {
      border-bottom-left-radius: 6px;
      border-bottom-right-radius: 0;
    }
    /* Hero trail gets the same badge connector as a departure row, but
       only at this width: .hero-detail moves into grid column 2 here
       (below), so it finally shares a left edge with .hero-entry and
       therefore with the badge that starts it. Narrow cards span the
       panel across both columns for station-name width, which puts its
       left edge left of the badge entirely — nothing to connect to, and
       the narrow hero is deliberately left exactly as it was before the
       connector existed. */
    .hero {
      /* Leading edge, not trailing. A departure row can afford to indent
         its trail out to the badge's right border because the row is a
         grid and the stop names get the whole 1fr column back. The hero
         panel is a single column under a much larger metric, so pushing
         the trail a badge-width right just eats station-name space for
         symmetry nobody asked for. Flush left it is — same value the
         narrow departure list uses. */
      --wl-hero-trail-x: calc(var(--stops-ahead-dot-size) / 2);
    }
    /* Shifts the badge's left border onto the stroke, rather than the
       stroke onto the border — the trail can't go further left without
       negative padding. Same trick, and same 4px, as .dep-row. */
    .hero-entry {
      padding-left: var(--wl-row-pad-left);
      /* The first entry shares its grid row with .hero-time, which is far
         taller than a badge. Under the grid's align-items: center that
         entry's own box is only badge-height, floating mid-row — so a
         stub measured from its bottom edge stopped short of the panel by
         half the height difference, and only ever on the first entry.
         Stretching the box to fill the row puts its bottom edge where the
         row actually ends; the flex content inside stays centred, so the
         badge does not move and top: 50% is still its centre.

         Since .hero-time's negative margins cancel its footprint this
         is a no-op in practice — row 1 is now entry-height like the
         rest. Kept as a guard so the stub still lands correctly if
         anything ever makes row 1 taller than its entry again. */
      align-self: stretch;
    }
    .hero-detail .stops-ahead {
      padding-left: calc(
        var(--wl-hero-trail-x) - var(--stops-ahead-dot-size) / 2
      );
    }
    /* First stop gets an upper segment so the line reaches the panel's
       top edge and meets the stub. Outside this query the hero's first
       stop deliberately has none. */
    .hero-detail .stops-ahead-stop::before {
      content: "";
      position: absolute;
      left: calc(
        var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2
      );
      width: var(--stops-ahead-line-width);
      background: var(--stops-ahead-line);
      top: calc(-1 * var(--stops-ahead-gap));
      height: calc(50% + var(--stops-ahead-gap));
    }
    /* Runs from the badge's centre — .line-badge paints over the upper
       half — down past the grid's row gap to the panel below. Assumes
       .hero-entry has not wrapped; at this width it is a single line. */
    .hero-entry.expanded::after {
      content: "";
      position: absolute;
      left: calc(
        var(--wl-hero-trail-x) - var(--stops-ahead-line-width) / 2
      );
      top: 50%;
      bottom: calc(-1 * var(--wl-hero-row-gap));
      width: var(--stops-ahead-line-width);
      background: var(--stops-ahead-line, var(--primary-color));
    }
    /* Left corner: the hero trail leaves the badge's leading edge, not
       its trailing one. */
    .hero-entry.expanded .line-badge {
      border-bottom-left-radius: 0;
    }
    .hero > .hero-detail {
      grid-column: 2;
    }
  }

  /* Accessibility primitives — verbatim from the project spec. */
  .tab:focus-visible,
  .alert:focus-visible,
  .dep-row.expandable:focus-visible,
  .hero-entry.expandable:focus-visible,
  .qr-panel-body:focus-visible,
  .icon-action:focus-visible,
  a:focus-visible,
  button:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
    border-radius: 6px;
  }
  /* A tab fills the strip's height and the QR surface its panel, and both
     parents clip (the strip scrolls sideways, the panel animates its
     height): a ring outside the box would be cut off, so it sits inside. */
  .tab:focus-visible,
  .qr-panel-body:focus-visible {
    outline-offset: -2px;
  }
  /* In a fixed-height cell the content scrolls, and a control that stops
     within the ring's 4px of the visible edge counts as fully in view, so
     focus wouldn't scroll and the edge would cut its ring. The margin makes
     focus bring the ring into view as well. */
  .tab,
  .alert,
  .dep-row.expandable,
  .hero-entry.expandable,
  .icon-action,
  a,
  button {
    scroll-margin-block: 4px;
  }
  /* …except the round icon buttons, which would otherwise take a
     rounded-rect ring around a circular surface. */
  .icon-action:focus-visible {
    border-radius: 50%;
  }
  @media (forced-colors: active) {
    .tab-scroll {
      color: ButtonText;
    }
    .icon-tile,
    .line-badge,
    .alert,
    .dep-row {
      forced-color-adjust: none;
      outline: 1px solid CanvasText;
    }
  }

  /* First-paint stagger (frontend-design audit) — subtle cascading
     reveal on initial mount. Each departure row inlines its
     position-in-list via style="--row-i: N"; the keyframe runs once
     forwards. Capped at 6 rows so long lists don't take ages to
     settle. The motion-reduce catch-all below collapses the
     animation duration to 0.01ms, leaving the end-state visible
     instantly for users who opt out. */
  @keyframes wlRowReveal {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }
  .dep-row,
  .hero-host {
    animation: wlRowReveal 360ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
    animation-delay: calc(min(var(--row-i, 0), 6) * 55ms);
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
