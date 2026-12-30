// @vitest-environment happy-dom

// Component-level coverage for the three departure-board card entrypoints.
// The route card and its editor have their own suite, route-card.test.ts.
//
// These three files were 6,568 lines when this suite was added — the entire
// user-visible surface of the integration — and until this test existed not
// one of them was ever loaded by the suite. That is worse than it sounds: v8 coverage instruments only what a
// run imports, so the cards were not merely uncovered, they were absent from
// the coverage report altogether, and the headline percentage was computed
// over a denominator that excluded the largest files in the tree.
//
// Deliberately thin, in the same spirit as editor-smoke.test.ts. It pins the
// invariants that are load-bearing, silent when broken, and cheap to assert:
//
//   * each card is defined under the tag Lovelace looks up, and self-registers
//     in window.customCards so the "Add card" picker can find it
//   * setConfig rejects the shapes Lovelace should show an error card for,
//     and accepts the shapes the editors emit
//   * each card renders against a populated hass without throwing
//   * each card renders against an empty/missing entity without throwing —
//     the state a dashboard is in for the first seconds after a restart
//
// The HA components the cards host (ha-card, ha-icon, ha-alert) are never
// defined. An unknown element is inert in the DOM and Lit renders straight
// through it, which is why this costs a docblock rather than a test harness.

import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import "./wiener-linien-austria-card.js";
import "./wiener-linien-austria-retro-card.js";
import "./wiener-linien-austria-flap-card.js";

import type { HomeAssistant } from "./types.js";
import { sorted } from "./utils.js";
import { formatTime } from "./utils/time.js";

interface CardElement extends HTMLElement {
  hass: HomeAssistant | undefined;
  setConfig(config: Record<string, unknown>): void;
  getCardSize(): number;
  updateComplete: Promise<unknown>;
}

const ENTITY = "sensor.westbahnhof_abfahrten";

const MODERN = "wiener-linien-austria-card";
const RETRO = "wiener-linien-austria-retro-card";
const FLAP = "wiener-linien-austria-flap-card";

/** A stop mid-service: two lines, both directions, colours and alerts. */
function busyHass(): HomeAssistant {
  return {
    language: "de",
    themes: { darkMode: false },
    localize: (key: string) => key,
    states: {
      [ENTITY]: {
        entity_id: ENTITY,
        state: "3",
        attributes: {
          stop_name: "Westbahnhof",
          diva: 60200959,
          server_time: "2026-09-09T16:35:58.000+0200",
          line_colors: { U3: { bg: "EF7C00", fg: "FFFFFF" } },
          lines_at_stop: ["U3", "52"],
          departures: [
            {
              line: "U3",
              direction: "H",
              towards: "Simmering",
              type: "ptMetro",
              countdown: 3,
              time_planned: "2026-09-09T16:38:00.000+0200",
              time_real: "2026-09-09T16:38:30.000+0200",
              realtime: true,
              barrier_free: true,
              traffic_jam: false,
            },
            {
              line: "52",
              direction: "R",
              towards: "Baumgarten",
              type: "ptTram",
              countdown: 7,
              time_planned: "2026-09-09T16:42:00.000+0200",
              time_real: null,
              realtime: false,
              barrier_free: false,
              traffic_jam: false,
            },
          ],
          traffic_info: [],
          elevator_info: [],
        },
      },
    },
  };
}

/** The state a dashboard holds for the first seconds after an HA restart. */
function emptyHass(): HomeAssistant {
  return {
    language: "de",
    themes: { darkMode: false },
    localize: (key: string) => key,
    states: {},
  };
}

/** Each card with a config its own normaliser accepts, and a fragment its
 *  own rendering is expected to produce (matched against whitespace-stripped
 *  shadow text). Retro is the single-stop card, so its config shape is flat.
 *
 *  The fragments differ per card because the cards genuinely render
 *  differently, and pretending otherwise produces a test that fails for
 *  reasons unrelated to correctness:
 *    * the retro card is a bare LED panel and renders no station name at
 *      all by default, so "Westbahnhof" is absent there and present in the
 *      other two;
 *    * the flap card renders every glyph twice — the current and the next
 *      face of each split-flap tile — so its board text for line U3 is
 *      "U U 3 3", not "U3".
 */
const CARDS: ReadonlyArray<readonly [string, Record<string, unknown>, string]> = [
  [MODERN, { type: `custom:${MODERN}`, entities: [{ entity: ENTITY }] }, "U3"],
  [RETRO, { type: `custom:${RETRO}`, entity: ENTITY }, "U3"],
  [FLAP, { type: `custom:${FLAP}`, entities: [{ entity: ENTITY }] }, "UU33"],
];

async function mount(
  tag: string,
  hass: HomeAssistant | undefined,
  config: Record<string, unknown>,
): Promise<CardElement> {
  const el = document.createElement(tag) as CardElement;
  document.body.appendChild(el);
  el.hass = hass;
  el.setConfig(config);
  await el.updateComplete;
  return el;
}

const shadow = (el: CardElement): ShadowRoot => {
  const root = el.shadowRoot;
  if (!root) throw new Error("card rendered no shadow root");
  return root;
};

beforeEach(() => {
  document.body.innerHTML = "";
});

describe("custom element registration", () => {
  it.each(CARDS)("%s is defined", (tag) => {
    expect(customElements.get(tag)).toBeTypeOf("function");
  });

  it("every card self-registers in window.customCards", () => {
    // The only thing that puts a card in the dashboard's "Add card" picker.
    // It happens at import time, so a bundling change that tree-shakes the
    // side effect away is silent — the card still works if you hand-write
    // the YAML, and is undiscoverable if you don't.
    const registered = (window as unknown as { customCards?: Array<{ type: string }> }).customCards;
    expect(registered).toBeDefined();
    const types = new Set((registered ?? []).map((c) => c.type));
    for (const [tag] of CARDS) {
      expect(types).toContain(tag);
    }
  });

  it.each([
    [MODERN, { entities: ["sensor.b"] }],
    [RETRO, { entity: "sensor.b" }],
    [FLAP, { entities: ["sensor.b"] }],
  ])("the picker suggests %s for a stop sensor, not for a route sensor", (tag, config) => {
    const entry = (
      window as unknown as {
        customCards: Array<{
          type: string;
          getEntitySuggestion: (h: HomeAssistant, e: string) => unknown;
        }>;
      }
    ).customCards.find((c) => c.type === tag)!;
    const platform = "wiener_linien_austria";
    const hass = {
      states: {},
      entities: {
        "sensor.b": { platform, translation_key: "stop" },
        "sensor.route": { platform, translation_key: "route" },
      },
    } as unknown as HomeAssistant;
    expect(entry.getEntitySuggestion(hass, "sensor.b")).toEqual({
      config: { type: `custom:${tag}`, ...config },
    });
    expect(entry.getEntitySuggestion(hass, "sensor.route")).toBeNull();
  });

  it.each([
    [MODERN, "entities", ["sensor.b"], []],
    [RETRO, "entity", "sensor.b", ""],
    [FLAP, "entity", "sensor.b", undefined],
  ])("a new %s starts with a stop the dashboard doesn't show yet", (tag, key, value, none) => {
    const Card = customElements.get(tag) as unknown as {
      getStubConfig(h: HomeAssistant, unused?: string[]): Record<string, unknown>;
    };
    const attributes = { diva: 1, next_by_line: {}, departures: [] };
    const hass = {
      states: { "sensor.a": { attributes }, "sensor.b": { attributes } },
    } as unknown as HomeAssistant;
    expect(Card.getStubConfig(hass, ["sensor.b", "light.x"])[key]).toEqual(value);
    expect(Card.getStubConfig({ states: {} })[key]).toEqual(none);
  });
});

describe("setConfig validation", () => {
  it.each(CARDS)("%s rejects a non-object config", (tag) => {
    const el = document.createElement(tag) as CardElement;
    expect(() => el.setConfig(undefined as never)).toThrow(/config must be an object/);
  });

  it.each(CARDS)("%s rejects a non-string entity", (tag) => {
    // Lovelace surfaces the throw verbatim under hui-error-card, which is
    // the whole reason all three validate shape rather than failing silent.
    const el = document.createElement(tag) as CardElement;
    expect(() => el.setConfig({ type: `custom:${tag}`, entity: 42 })).toThrow(/'entity'/);
  });

  it("the modern card requires an entity; retro and flap do not", () => {
    // A deliberate divergence, not drift, and worth pinning because it
    // looks like an inconsistency to anyone reading the three setConfigs
    // side by side. The retro and flap cards accept a config with no
    // entity because that is the entity picker's stub state and their
    // editors have to be able to load on it (see the comment above the
    // check in wiener-linien-austria-retro-card.ts). The modern card has
    // no such stub state, so a config naming nothing is a user error.
    const modern = document.createElement(MODERN) as CardElement;
    expect(() => modern.setConfig({ type: `custom:${MODERN}` })).toThrow(
      /'entities' \(array\) or legacy 'entity'/,
    );

    for (const tag of [RETRO, FLAP]) {
      const el = document.createElement(tag) as CardElement;
      expect(() => el.setConfig({ type: `custom:${tag}` })).not.toThrow();
    }
  });

  it.each(CARDS)("%s accepts the shape its editor emits", (tag, config) => {
    const el = document.createElement(tag) as CardElement;
    expect(() => el.setConfig(config)).not.toThrow();
  });
});

describe("rendering", () => {
  it.each(CARDS)("%s renders a populated stop", async (tag, config, expected) => {
    const el = await mount(tag, busyHass(), config);
    const root = shadow(el);
    expect(root.childElementCount).toBeGreaterThan(0);
    const rendered = (root.textContent ?? "").replace(/\s+/g, "");
    expect(rendered).toContain(expected);
  });

  it.each(CARDS)("%s renders when the entity is missing", async (tag, config) => {
    // Not a hypothetical: between HA start and the integration's first
    // successful poll, every dashboard holding one of these cards is in
    // exactly this state. Throwing here replaces the card with a red box.
    const el = await mount(tag, emptyHass(), config);
    expect(shadow(el).childElementCount).toBeGreaterThan(0);
  });

  it.each(CARDS)(
    "%s shows the stop once a missing entity reappears",
    async (tag, config, expected) => {
      // #125: the modern card cached the empty result of that first render
      // and its hass filter kept rejecting every later tick, so it stayed on
      // "no sensors found" until the page was reloaded.
      const el = await mount(tag, emptyHass(), config);
      el.hass = busyHass();
      await el.updateComplete;
      const rendered = (shadow(el).textContent ?? "").replace(/\s+/g, "");
      expect(rendered).toContain(expected);
    },
  );

  it.each(CARDS)("%s renders before hass is ever set", async (tag, config) => {
    const el = document.createElement(tag) as CardElement;
    document.body.appendChild(el);
    el.setConfig(config);
    await el.updateComplete;
    expect(el.shadowRoot).not.toBeNull();
  });

  it.each(CARDS)("%s reports a positive card size", async (tag, config) => {
    const el = await mount(tag, busyHass(), config);
    expect(el.getCardSize()).toBeGreaterThan(0);
  });

  it("the retro card blames the line filter, not the direction, on a both-directions board", async () => {
    // With no per-line override, a board set to every direction filters
    // nothing by direction, so an empty result comes from the line filter.
    // Reading "both" as a value to compare each departure against matched
    // nothing, which sent every empty both-directions board to "wrong
    // direction" instead.
    const el = await mount(RETRO, busyHass(), {
      type: `custom:${RETRO}`,
      entity: ENTITY,
      lines: ["U6"],
      direction: "both",
    });
    const empty = shadow(el).querySelector(".retro-empty");
    expect(empty?.textContent?.trim()).toBe("Keine Abfahrten für diese Linie");
  });

  it("the retro card blames the direction when a picked line only runs the other way", async () => {
    // The U3 runs only towards Simmering (H) here, but the board wants it R.
    // The 52 still running must not turn that into "wrong line".
    const el = await mount(RETRO, busyHass(), {
      type: `custom:${RETRO}`,
      entity: ENTITY,
      lines: ["U3"],
      direction: "both",
      line_directions: { U3: "R" },
    });
    const empty = shadow(el).querySelector(".retro-empty");
    expect(empty?.textContent?.trim()).toBe("Keine Abfahrten in dieser Richtung");
  });
});

/** The stop sensor after a failed update: HA publishes no attributes beyond
 *  the friendly name, exactly what every board shows during an API outage. */
function unavailableHass(): HomeAssistant {
  const hass = emptyHass();
  hass.states[ENTITY] = {
    entity_id: ENTITY,
    state: "unavailable",
    attributes: { friendly_name: "Westbahnhof Abfahrten" },
  };
  return hass;
}

describe("missing sensor", () => {
  const OTHER = "sensor.praterstern_abfahrten";

  /** The configured stop is gone (renamed sensor, removed entry) while
   *  another Wiener Linien sensor still exists: the state in which the
   *  cards used to swap in that other stop without saying so. */
  function otherStopHass(): HomeAssistant {
    const h = busyHass();
    const stop = h.states[ENTITY]!;
    const [first] = stop.attributes.departures as Array<Record<string, unknown>>;
    delete h.states[ENTITY];
    h.states[OTHER] = {
      ...stop,
      entity_id: OTHER,
      attributes: {
        ...stop.attributes,
        stop_name: "Praterstern",
        // What findWienerLinienEntities keys on; the busy fixture leaves it
        // out because nothing else reads it.
        next_by_line: {},
        lines_at_stop: ["71"],
        departures: [{ ...first, line: "71", towards: "Zentralfriedhof" }],
      },
    };
    return h;
  }

  const warning = (el: CardElement) =>
    [...shadow(el).querySelectorAll('ha-alert[alert-type="warning"]')].map(
      (a) => a.textContent ?? "",
    );
  const rendered = (el: CardElement) => (shadow(el).textContent ?? "").replace(/\s+/g, "");

  it.each([
    [MODERN, { type: `custom:${MODERN}`, entities: [{ entity: ENTITY }] }, "71"],
    [RETRO, { type: `custom:${RETRO}`, entity: ENTITY }, "71"],
    [FLAP, { type: `custom:${FLAP}`, entities: [{ entity: ENTITY }] }, "7711"],
  ])("%s names the missing sensor instead of showing another stop", async (tag, config, other) => {
    const el = await mount(tag, otherStopHass(), config);
    const alerts = warning(el);
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toContain(`Entität nicht verfügbar: ${ENTITY}`);
    // Neither the other stop's board nor the "nothing picked" prompt,
    // which would contradict the warning.
    expect(rendered(el)).not.toContain(other);
    expect(rendered(el)).not.toContain("KeineHaltestelleausgewählt");
  });

  it.each([
    [MODERN, "U3"],
    [FLAP, "UU33"],
  ])("%s keeps the stops it has and warns about each one it hasn't", async (tag, expected) => {
    const h = busyHass();
    const el = await mount(tag, h, {
      type: `custom:${tag}`,
      entities: [{ entity: ENTITY }, { entity: OTHER }, { entity: "sensor.gone_abfahrten" }],
    });
    expect(warning(el)).toEqual([
      expect.stringContaining(OTHER),
      expect.stringContaining("sensor.gone_abfahrten"),
    ]);
    expect(rendered(el)).toContain(expected);
  });

  it.each([
    [RETRO, { type: `custom:${RETRO}` }, "71"],
    // The flap card reads its rows from the configured stops, so the
    // auto-picked sensor fills only the station band.
    [FLAP, { type: `custom:${FLAP}` }, "Praterstern"],
  ])("%s still shows the first sensor while nothing is picked", async (tag, config, expected) => {
    // The picker's stub state, not a missing sensor: the preview has to
    // show something, and there is no id to warn about.
    const el = await mount(tag, otherStopHass(), config);
    expect(warning(el)).toHaveLength(0);
    expect(rendered(el)).toContain(expected);
  });

  it.each(CARDS)("%s drops the warning once the sensor is back", async (tag, config, expected) => {
    const el = await mount(tag, otherStopHass(), config);
    expect(warning(el)).toHaveLength(1);
    el.hass = busyHass();
    await el.updateComplete;
    expect(warning(el)).toHaveLength(0);
    expect(rendered(el)).toContain(expected);
  });
});

describe("lift and escalator outages", () => {
  // The escalator texts and the lift announced for a later night are from
  // the live feed on 2026-11-14.
  const LIFT = {
    name: "ftazS_711",
    station: "Keplerplatz",
    description: "U1 Mittelbahnsteig - Ausgang Keplerplatz",
    reason: "An der Instandsetzung wird bereits gearbeitet.",
  };
  const LIFT_PLANNED = {
    name: "ftazS_37",
    station: "Josefstädter Straße",
    description: "U6 Bahnsteig Richtung Siebenhirten - Ausgang Neulerchenfelder Straße",
    reason: "An der Instandsetzung wird bereits gearbeitet.",
    time_start: "2099-11-16T20:45:00.000+0100",
    time_end: "2099-11-17T00:45:00.000+0100",
  };
  const ESCALATOR_UP = {
    name: "ftazS_759",
    station: "Enkplatz",
    direction: "up",
    description:
      "Fahrtreppe fährt in Aufwärtsrichtung vom Bahnsteig an die Oberfläche Ausgang Simmeringer Hauptstraße.",
    reason: "An der Instandsetzung wird bereits gearbeitet.",
  };
  const ESCALATOR_BOTH = {
    name: "ftazS_760",
    station: "Enkplatz",
    direction: "both",
    description:
      "Diese Anlage wird betriebsabhängig auf- oder abwärts geschaltet.\nFahrtreppe fährt in Auf/Abwärtsrichtung vom Bahnsteig in das Zwischengeschoß.",
    reason: "",
  };

  function outageHass(): HomeAssistant {
    const hass = busyHass();
    Object.assign(hass.states[ENTITY]!.attributes, {
      elevator_info: [LIFT_PLANNED, LIFT],
      escalator_info: [ESCALATOR_UP, ESCALATOR_BOTH],
    });
    return hass;
  }
  const titles = (el: CardElement): string[] =>
    [...shadow(el).querySelectorAll(".alert-title")].map((t) =>
      (t.textContent ?? "").replace(/\s+/g, " ").trim(),
    );
  const icons = (el: CardElement): Array<string | null> =>
    [...shadow(el).querySelectorAll(".alert > ha-icon:first-child")].map((i) =>
      i.getAttribute("icon"),
    );

  it("leaves escalators out until their switch is on", async () => {
    const el = await mount(MODERN, outageHass(), CARDS[0]![1]);
    expect(icons(el)).toEqual(["mdi:elevator-passenger-off", "mdi:elevator-passenger-off"]);
  });

  it("lets a lift's path wrap after each separator, not inside a word", async () => {
    const el = await mount(MODERN, outageHass(), CARDS[0]![1]);
    const seps = [...shadow(el).querySelectorAll(".lift-path-sep")];
    expect(seps).toHaveLength(2);
    // The separator's gap is margin, not whitespace: without the <wbr>
    // "Mittelbahnsteig›Ausgang" is one unbreakable run and a narrow cell
    // splits it mid-word.
    expect(seps.map((sep) => sep.nextSibling?.nodeName)).toEqual(["WBR", "WBR"]);
  });

  it("lists escalators after the lifts, with the direction as icon and label", async () => {
    const el = await mount(MODERN, outageHass(), {
      ...CARDS[0]![1],
      show_escalator_info: true,
    });
    expect(titles(el)).toEqual([
      "U1 Mittelbahnsteig›Ausgang Keplerplatz",
      "Rolltreppe aufwärts vom Bahnsteig an die Oberfläche Ausgang Simmeringer Hauptstraße",
      "Rolltreppe auf- und abwärts vom Bahnsteig in das Zwischengeschoß",
      "U6 Bahnsteig Richtung Siebenhirten›Ausgang Neulerchenfelder Straße",
    ]);
    expect(icons(el)).toEqual([
      "mdi:elevator-passenger-off",
      "mdi:escalator-up",
      "mdi:escalator",
      "mdi:elevator-passenger-off",
    ]);
    // The feed's other sentence is in the detail, not lost.
    expect(shadow(el).querySelector(".alert-detail .alert-desc p")?.textContent).toBe(
      "Diese Anlage wird betriebsabhängig auf- oder abwärts geschaltet.",
    );
  });

  it("says an announced outage is planned, and puts it last", async () => {
    const el = await mount(MODERN, outageHass(), CARDS[0]![1]);
    const rows = [...shadow(el).querySelectorAll(".alert")];
    expect(rows.map((row) => row.classList.contains("planned"))).toEqual([false, true]);
    expect(rows[1]!.querySelector(".outage-planned")?.textContent?.trim()).toBe(
      `Geplant ab ${formatTime(LIFT_PLANNED.time_start, "de")}`,
    );
    expect(formatTime(LIFT_PLANNED.time_start, "de")).toMatch(/^\d{2}\.11\., 20:45$/);
    expect(rows[0]!.querySelector(".outage-planned")).toBeNull();
  });

  it("shows escalators alone when the lifts are switched off", async () => {
    const el = await mount(MODERN, outageHass(), {
      ...CARDS[0]![1],
      show_elevator_info: false,
      show_escalator_info: true,
    });
    expect(icons(el)).toEqual(["mdi:escalator-up", "mdi:escalator"]);
  });
});

describe("lost connection", () => {
  // An outage used to read as "Keine Abfahrten verfügbar", which is what an
  // empty stop says too, so a dead API looked like a broken install.
  it("the modern card says the connection is down, and that nothing needs doing", async () => {
    const el = await mount(MODERN, unavailableHass(), CARDS[0]![1]);
    const empty = shadow(el).querySelector(".empty");
    expect(empty?.querySelector(".empty-title")?.textContent?.trim()).toBe(
      "Keine Verbindung zu den Wiener Linien",
    );
    expect(empty?.querySelector(".empty-detail")?.textContent).toContain("Du musst nichts tun");
    expect(empty?.getAttribute("role")).toBe("status");
  });

  it("the retro card says the connection is down", async () => {
    const el = await mount(RETRO, unavailableHass(), CARDS[1]![1]);
    const empty = shadow(el).querySelector(".retro-empty");
    expect(empty?.textContent?.trim()).toBe("Keine Verbindung");
  });

  it("an empty board with failing polls says so instead of Betriebsschluss", async () => {
    // A board that emptied while the API was down still carries the
    // server_time of its last answer, which would otherwise read as
    // end of service.
    const hass = busyHass();
    const attrs = hass.states[ENTITY]!.attributes;
    attrs.departures = [];
    attrs.connection_lost_since = "2026-10-21T14:30:00+00:00";
    const el = await mount(RETRO, hass, CARDS[1]![1]);
    expect(shadow(el).querySelector(".retro-empty")?.textContent?.trim()).toBe("Keine Verbindung");
  });

  it("the modern card flags a frozen board above its departures", async () => {
    const hass = busyHass();
    hass.states[ENTITY]!.attributes.connection_lost_since = "2026-10-21T14:30:00+00:00";
    const el = await mount(MODERN, hass, CARDS[0]![1]);
    const note = shadow(el).querySelector(".stale-note");
    expect(note?.textContent).toContain("Keine Verbindung zu den Wiener Linien seit");
    expect(shadow(el).querySelector(".dep-list")).not.toBeNull();
  });

  it("the flap card says the connection is down", async () => {
    const el = await mount(FLAP, unavailableHass(), CARDS[2]![1]);
    const empty = shadow(el).querySelector(".flap-empty");
    expect(empty?.textContent?.trim()).toBe("Keine Verbindung");
  });
});

describe("first poll after a restart", () => {
  // The sensor exists before its first answer: available, with no
  // server_time. Neither end of service nor an outage is true yet.
  function loadingHass(): HomeAssistant {
    const hass = busyHass();
    const entity = hass.states[ENTITY]!;
    hass.states[ENTITY] = {
      ...entity,
      state: "unknown",
      attributes: { ...entity.attributes, departures: [], server_time: null },
    };
    return hass;
  }

  it.each(CARDS)("%s says the departures are loading", async (tag, config) => {
    const el = await mount(tag, loadingHass(), config);
    const text = shadow(el).textContent ?? "";
    expect(text).toContain("Abfahrten werden geladen …");
    expect(text).not.toContain("Betriebsschluss");
    expect(text).not.toContain("Keine Verbindung");
  });
});

describe("language switch", () => {
  // A profile language switch hands every card a new hass whose states are
  // unchanged; the re-render gates used to skip it and keep the old text.
  it.each([
    [MODERN, 0, "Can't reach Wiener Linien"],
    [RETRO, 1, "No connection"],
    [FLAP, 2, "No connection"],
  ] as const)("%s repaints in the new language", async (tag, i, english) => {
    const hass = unavailableHass();
    const el = await mount(tag, hass, CARDS[i]![1]);
    el.hass = { ...hass, language: "en" };
    await el.updateComplete;
    expect(shadow(el).textContent).toContain(english);
  });
});

/** A stop with a live U3 on either side of a planned S-Bahn train. */
function timetableHass(): HomeAssistant {
  const hass = busyHass();
  const attrs = hass.states[ENTITY]!.attributes;
  const [u3] = attrs.departures as Array<Record<string, unknown>>;
  attrs.departures = [
    u3,
    {
      line: "S2",
      direction: "R",
      towards: "Wolkersdorf",
      type: "ptTrainS",
      countdown: 5,
      time_planned: "2026-09-09T16:40:00+02:00",
      time_real: null,
      realtime: false,
      barrier_free: false,
      traffic_jam: false,
      platform: "4",
      timetable: true,
    },
    { ...u3, countdown: 9, time_planned: "2026-09-09T16:44:00.000+0200" },
  ];
  return hass;
}

describe("step-free-only filter", () => {
  // busyHass: the U3 is step-free, the 52 is not.
  const lines = (el: CardElement): string => (shadow(el).textContent ?? "").replace(/\s+/g, "");

  it("hides the departures that aren't step-free", async () => {
    const el = await mount(MODERN, busyHass(), {
      type: `custom:${MODERN}`,
      entities: [{ entity: ENTITY }],
      show_accessibility: true,
      accessibility_only: true,
    });
    expect(lines(el)).toContain("Simmering");
    expect(lines(el)).not.toContain("Baumgarten");
  });

  it("hides nothing once the step-free icon it needs is switched off", async () => {
    // The editor greys the filter out then; it used to go on filtering.
    const el = await mount(MODERN, busyHass(), {
      type: `custom:${MODERN}`,
      entities: [{ entity: ENTITY }],
      show_accessibility: false,
      accessibility_only: true,
    });
    expect(lines(el)).toContain("Simmering");
    expect(lines(el)).toContain("Baumgarten");
  });
});

describe("step-free marks", () => {
  // busyHass: the U3 is step-free, the 52 has steps (issue #135).
  const config = (on: boolean): Record<string, unknown> => ({
    type: `custom:${MODERN}`,
    entities: [{ entity: ENTITY }],
    show_accessibility: on,
  });

  it("strikes through the wheelchair on a vehicle with steps", async () => {
    const el = await mount(MODERN, busyHass(), config(true));
    const root = shadow(el);
    // The U3 leads, so it is the hero; the 52 is the first list row.
    expect(root.querySelector(".hero-a11y")).not.toBeNull();
    const no = root.querySelector<HTMLElement>(".row-flags .a11y-no");
    expect(no?.getAttribute("aria-label")).toBe("Nicht barrierefrei");
    expect(no?.querySelector("ha-icon")?.getAttribute("icon")).toBe("mdi:wheelchair-accessibility");
  });

  it("marks neither way when the toggle is off", async () => {
    const el = await mount(MODERN, busyHass(), config(false));
    const root = shadow(el);
    expect(root.querySelector(".hero-a11y, .hero-a11y-no, .a11y, .a11y-no")).toBeNull();
  });

  it("marks neither way when Wiener Linien don't say", async () => {
    const hass = busyHass();
    for (const d of hass.states[ENTITY]!.attributes.departures as Array<Record<string, unknown>>)
      d.barrier_free = null;
    const el = await mount(MODERN, hass, config(true));
    const root = shadow(el);
    expect(root.querySelector(".hero-a11y, .hero-a11y-no, .a11y, .a11y-no")).toBeNull();
  });

  it("puts the outlined badge on a hero vehicle with steps", async () => {
    const hass = busyHass();
    const deps = hass.states[ENTITY]!.attributes.departures as Array<Record<string, unknown>>;
    deps[0]!.barrier_free = false;
    const el = await mount(MODERN, hass, config(true));
    const badge = shadow(el).querySelector(".hero-a11y-no");
    expect(badge?.getAttribute("title")).toBe("Nicht barrierefrei");
    expect(shadow(el).querySelector(".hero-a11y")).toBeNull();
  });
});

describe("tab strip", () => {
  it("renders inert scroll arrows while the tabs fit", async () => {
    const hass = busyHass();
    hass.states["sensor.second"] = {
      ...hass.states[ENTITY]!,
      entity_id: "sensor.second",
      attributes: { ...hass.states[ENTITY]!.attributes, stop_name: "Taubstummengasse" },
    };
    const el = await mount(MODERN, hass, {
      type: `custom:${MODERN}`,
      layout: "tabs",
      entities: [{ entity: ENTITY }, { entity: "sensor.second" }],
    });
    const root = shadow(el);
    const arrows = [...root.querySelectorAll<HTMLButtonElement>(".tab-scroll")];
    expect(arrows).toHaveLength(2);
    for (const arrow of arrows) {
      // A pointer shortcut only: keyboard users move through the tablist.
      expect(arrow.getAttribute("tabindex")).toBe("-1");
      expect(arrow.getAttribute("aria-hidden")).toBe("true");
      // happy-dom has no layout, so the strip reports no overflow.
      expect(arrow.classList.contains("visible")).toBe(false);
    }
    expect(root.querySelector(".tabs-viewport")!.className).not.toContain("fade");
    const tabs = root.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(tabs[1]!.getAttribute("title")).toBe("Taubstummengasse");
  });
});

describe("planned S-Bahn rows", () => {
  it("the modern card labels the timetable row and only that row", async () => {
    const el = await mount(MODERN, timetableHass(), CARDS[0]![1]);
    const root = shadow(el);
    const marks = root.querySelectorAll(".timetable-note, .hero-timetable");
    expect(marks).toHaveLength(1);
    expect(marks[0]!.textContent?.trim()).toBe("nur Fahrplan");
    expect(marks[0]!.getAttribute("title")).toBe("Fahrplanzeit, keine Echtzeitdaten");
  });

  it("the retro card marks the row and says so in its label", async () => {
    // The retro board defaults to direction H and paints only two rows;
    // filter it to the S2 towards R so the planned row is on it.
    const el = await mount(RETRO, timetableHass(), {
      ...CARDS[1]![1],
      line: "S2",
      direction: "R",
    });
    const root = shadow(el);
    expect(root.querySelectorAll(".retro-timetable")).toHaveLength(1);
    const labels = [...root.querySelectorAll(".retro-row")].map((row) =>
      row.getAttribute("aria-label"),
    );
    expect(labels.filter((label) => label?.includes("keine Echtzeitdaten"))).toHaveLength(1);
  });

  it("the flap card marks the row with a cream-faced tile", async () => {
    const el = await mount(FLAP, timetableHass(), CARDS[2]![1]);
    const root = shadow(el);
    const tiles = root.querySelectorAll(".flap-tile--pictogram-plain");
    expect(tiles).toHaveLength(1);
    expect(tiles[0]!.getAttribute("aria-label")).toBe("Fahrplanzeit, keine Echtzeitdaten");
  });
});

describe("tab-scoped alert banner", () => {
  const OTHER = "sensor.taubstummengasse_abfahrten";

  /** Two stops, each carrying one disruption the other has nothing to do
   *  with. The banner sits above the tab panel, so nothing but the render
   *  scoping keeps them apart. */
  function twoStopHass(): HomeAssistant {
    const base = busyHass();
    const westbahnhof = base.states[ENTITY]!;
    westbahnhof.attributes.traffic_info = [
      { name: "W1", title: "U3: Verspätungen", description: "", related_lines: ["U3"] },
    ];
    base.states[OTHER] = {
      ...westbahnhof,
      entity_id: OTHER,
      attributes: {
        ...westbahnhof.attributes,
        stop_name: "Taubstummengasse",
        traffic_info: [
          { name: "T1", title: "U1: Gleisschaden", description: "", related_lines: ["U1"] },
        ],
      },
    };
    return base;
  }

  const alertBadges = (el: CardElement): string[] =>
    [...shadow(el).querySelectorAll(".alert-line-badge")].map((n) => n.textContent?.trim() ?? "");

  const tabsConfig = {
    type: `custom:${MODERN}`,
    layout: "tabs",
    show_traffic_info: true,
    entities: [{ entity: ENTITY }, { entity: OTHER }],
  };

  it("shows only the open tab's disruptions", async () => {
    const el = await mount(MODERN, twoStopHass(), tabsConfig);
    // The title drops the line list its badge already carries, so the line
    // is asserted on the badge and the fault on the title.
    expect(alertBadges(el)).toEqual(["U3"]);
    const text = shadow(el).textContent ?? "";
    expect(text).toContain("Verspätungen");
    // The bug this pins: the banner is rendered outside the tab panel, so
    // it used to pool traffic_info across every configured stop and
    // announce a Taubstummengasse fault under the Westbahnhof tab.
    expect(text).not.toContain("Gleisschaden");
  });

  it("moves selection and focus with the arrow, Home and End keys", async () => {
    const el = await mount(MODERN, twoStopHass(), tabsConfig);
    const press = async (index: number, key: string): Promise<void> => {
      const tab = shadow(el).querySelectorAll<HTMLElement>('[role="tab"]')[index]!;
      tab.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      await el.updateComplete;
      await el.updateComplete;
    };
    const selected = (): string[] =>
      [...shadow(el).querySelectorAll('[role="tab"]')].map((t) => t.getAttribute("aria-selected")!);
    const focused = (): string | null | undefined =>
      shadow(el).activeElement?.getAttribute("title");

    await press(0, "ArrowRight");
    expect(selected()).toEqual(["false", "true"]);
    expect(focused()).toBe("Taubstummengasse");

    // Wraps past either end rather than dead-ending.
    await press(1, "ArrowRight");
    expect(selected()).toEqual(["true", "false"]);
    await press(0, "ArrowLeft");
    expect(selected()).toEqual(["false", "true"]);

    await press(1, "Home");
    expect(selected()).toEqual(["true", "false"]);
    await press(0, "End");
    expect(selected()).toEqual(["false", "true"]);
  });

  it("follows the tab the reader switches to", async () => {
    const el = await mount(MODERN, twoStopHass(), tabsConfig);
    const tabs = shadow(el).querySelectorAll<HTMLElement>('[role="tab"]');
    expect(tabs.length).toBe(2);
    tabs[1]!.click();
    await el.updateComplete;
    expect(alertBadges(el)).toEqual(["U1"]);
    const text = shadow(el).textContent ?? "";
    expect(text).toContain("Gleisschaden");
    expect(text).not.toContain("Verspätungen");
  });

  it("badges a line-less stop notice with its inferred lines", async () => {
    const hass = busyHass();
    hass.states[ENTITY]!.attributes.traffic_info = [
      {
        name: "R483-0",
        title: "Rettungseinsatz",
        description: "Betrieb ab Eichenstraße",
        related_lines: [],
        inferred_lines: ["6", "18"],
        category: "stoerungkurz",
      },
      {
        name: "R401-106",
        title: "Fahrtbehinderung",
        description: "",
        related_lines: ["6"],
        inferred_lines: ["18"],
        category: "stoerungkurz",
      },
    ];
    const el = await mount(MODERN, hass, { ...tabsConfig, entities: [{ entity: ENTITY }] });
    const badges = [...shadow(el).querySelectorAll(".alert-lines")].map((row) =>
      [...row.querySelectorAll(".alert-line-badge")].map((b) => b.textContent),
    );
    // Upstream's own lines win whenever it published any.
    expect(badges).toEqual([["6", "18"], ["6"]]);
  });

  it("pools every stop's disruptions in stacked layout", async () => {
    // Stacked shows all stops at once, so one shared banner is correct.
    const el = await mount(MODERN, twoStopHass(), {
      ...tabsConfig,
      layout: "stacked",
    });
    expect(alertBadges(el)).toEqual(["U3", "U1"]);
    const text = shadow(el).textContent ?? "";
    expect(text).toContain("Verspätungen");
    expect(text).toContain("Gleisschaden");
  });
});

// ---------------------------------------------------------------------------
// stops_ahead_modes — which transfer categories get a chip in the trail.
// ---------------------------------------------------------------------------

/** One stop with a transfer from each of the six categories. `43` is the
 *  tram, `WLB` the Badner Bahn, `13A` the city bus, `N38` the NightLine. */
function trailHass(): HomeAssistant {
  return {
    language: "de",
    themes: { darkMode: false },
    localize: (key: string) => key,
    states: {
      [ENTITY]: {
        entity_id: ENTITY,
        state: "1",
        attributes: {
          stop_name: "Westbahnhof",
          diva: 60200959,
          server_time: "2026-09-09T16:35:58.000+0200",
          line_colors: {},
          lines_at_stop: ["U3"],
          departures: [
            {
              line: "U3",
              direction: "H",
              towards: "Simmering",
              type: "ptMetro",
              countdown: 3,
              time_planned: "2026-09-09T16:38:00.000+0200",
              time_real: "2026-09-09T16:38:30.000+0200",
              realtime: true,
              stops_ahead: [
                {
                  name: "Zieglergasse",
                  lines: ["U3", "S45", "43", "WLB", "13A", "N38"],
                },
              ],
            },
          ],
          traffic_info: [],
          elevator_info: [],
        },
      },
    },
  };
}

/** Inline chip labels plus the count behind the `+N` toggle.
 *
 *  The two are read together because only the inline half is deterministic:
 *  U- and S-chips always sit inline, while a NightLine moves between inline
 *  and the `+N` panel depending on Vienna's clock (`_isNightlineHour`), and
 *  the `+N` panel's own chips only enter the DOM once expanded. Their SUM is
 *  stable at any hour, which is what makes `total` safe to assert on. */
function trailChips(el: CardElement): { inline: string[]; total: number } {
  const root = shadow(el);
  const inline = [...root.querySelectorAll(".stops-ahead-line-chip")].map(
    (n) => n.textContent?.trim() ?? "",
  );
  const counter = root.querySelector(".stops-ahead-other-count");
  const other = counter ? Number(counter.textContent?.replace("+", "") ?? "0") : 0;
  return { inline, total: inline.length + other };
}

async function mountTrail(modes?: unknown): Promise<CardElement> {
  return mount(MODERN, trailHass(), {
    type: `custom:${MODERN}`,
    entities: [{ entity: ENTITY }],
    ...(modes === undefined ? {} : { stops_ahead_modes: modes }),
  });
}

describe("the flap board's station band", () => {
  it("lets a double name break after its slash", async () => {
    const hass = busyHass();
    hass.states[ENTITY]!.attributes.stop_name = "Neubaugasse/Neustiftgasse";
    const el = await mount(FLAP, hass, { ...CARDS[2]![1], show_station_name: true });
    expect(shadow(el).querySelector(".flap-header__station")?.textContent).toBe(
      "Neubaugasse/\u200BNeustiftgasse",
    );
  });
});

describe("the departure list's role", () => {
  it("is a list while its rows are plain rows", async () => {
    const el = await mount(MODERN, busyHass(), CARDS[0]![1]);
    expect(shadow(el).querySelector(".dep-list")?.getAttribute("role")).toBe("list");
  });

  // A row with a trail is a button, which a list may not hold.
  it("is a labelled group once a row is a button", async () => {
    const hass = busyHass();
    for (const d of hass.states[ENTITY]!.attributes.departures as Array<Record<string, unknown>>) {
      d["stops_ahead"] = [{ name: "Zieglergasse" }, { name: "Neubaugasse", is_terminus: true }];
    }
    const el = await mount(MODERN, hass, CARDS[0]![1]);
    const list = shadow(el).querySelector(".dep-list");
    expect(list?.querySelector('li[role="button"]')).not.toBeNull();
    expect(list?.getAttribute("role")).toBe("group");
    expect(list?.getAttribute("aria-label")).toBe("Kommende Abfahrten");
  });
});

describe("stops_ahead_modes", () => {
  it("chips every category when the key is absent", async () => {
    const { inline, total } = trailChips(await mountTrail());
    expect(total).toBe(6);
    expect(inline).toContain("U3");
    expect(inline).toContain("S45");
  });

  // The inline U/S chips and the `+N` panel are two halves of one list, so a
  // filter applied to only the panel would leave these visible — the bug this
  // pins is "metro off, U-chip still there".
  it("drops the U-chips when metro is off", async () => {
    const { inline, total } = trailChips(
      await mountTrail(["sbahn", "tram", "badner", "bus", "night"]),
    );
    expect(total).toBe(5);
    expect(inline).not.toContain("U3");
    expect(inline).toContain("S45");
  });

  it("drops the S-chips when sbahn is off", async () => {
    const { inline, total } = trailChips(
      await mountTrail(["metro", "tram", "badner", "bus", "night"]),
    );
    expect(total).toBe(5);
    expect(inline).not.toContain("S45");
    expect(inline).toContain("U3");
  });

  // The Badner Bahn used to fall into `tram`, so this is the case that pins
  // the split: hiding trams must leave the WLB chip alone, and vice versa.
  it("hides the Badner Bahn without touching the trams", async () => {
    const { total } = trailChips(await mountTrail(["metro", "sbahn", "tram", "bus", "night"]));
    expect(total).toBe(5);
  });

  it("hides the trams without touching the Badner Bahn", async () => {
    const { total } = trailChips(await mountTrail(["metro", "sbahn", "badner", "bus", "night"]));
    expect(total).toBe(5);
  });

  it("keeps only metro and S-Bahn when every other category is off", async () => {
    const { inline, total } = trailChips(await mountTrail(["metro", "sbahn"]));
    expect(total).toBe(2);
    expect(sorted(inline)).toEqual(["S45", "U3"]);
  });

  it("renders no chip and no +N toggle when every category is off", async () => {
    const el = await mountTrail([]);
    expect(trailChips(el)).toEqual({ inline: [], total: 0 });
    expect(shadow(el).querySelector(".stops-ahead-other-toggle")).toBeNull();
  });

  it("opens the +N panel without collapsing the trail, and relabels the toggle", async () => {
    const el = await mountTrail(["tram", "bus"]);
    const root = shadow(el);
    const departureRow = root.querySelector<HTMLElement>("[aria-controls]")!;
    departureRow.click();
    await el.updateComplete;
    expect(departureRow.getAttribute("aria-expanded")).toBe("true");
    const shown = root.querySelector(".stops-ahead-other-toggle")!.getAttribute("aria-label");

    root.querySelector<HTMLElement>(".stops-ahead-other-toggle")!.click();
    await el.updateComplete;

    const others = [...root.querySelectorAll(".stops-ahead-others .stops-ahead-line-chip")];
    expect(others.map((n) => n.textContent?.trim())).toEqual(["43", "13A"]);
    const toggle = root.querySelector(".stops-ahead-other-toggle")!;
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(toggle.getAttribute("aria-label")).not.toBe(shown);
    expect(departureRow.getAttribute("aria-expanded")).toBe("true");
  });

  it("opens the +N panel from anywhere on the stop's row", async () => {
    const el = await mountTrail(["tram", "bus"]);
    const stopRow = shadow(el).querySelector<HTMLElement>(".stops-ahead-row")!;
    stopRow.click();
    await el.updateComplete;
    expect(shadow(el).querySelector(".stops-ahead-others")).not.toBeNull();
    expect(stopRow.querySelector(".stops-ahead-other-toggle")?.getAttribute("aria-expanded")).toBe(
      "true",
    );
  });

  // Folded shut, the trail is still in the DOM: without `inert` its buttons
  // take focus where nobody sees them.
  it("keeps a closed trail's buttons out of the tab order", async () => {
    const el = await mountTrail(["tram", "bus"]);
    const root = shadow(el);
    const panel = root.querySelector<HTMLElement>(".hero-detail, .dep-row-detail")!;
    expect(panel.querySelector("button")).not.toBeNull();
    expect(panel.hasAttribute("inert")).toBe(true);
    root.querySelector<HTMLElement>("[aria-controls]")!.click();
    await el.updateComplete;
    expect(panel.hasAttribute("inert")).toBe(false);
  });

  // The +N button is the control. A row that is a button too holds a button
  // inside a button and gives every stop two tab stops for one action.
  it("leaves the +N button as the stop row's only control", async () => {
    const el = await mountTrail(["tram", "bus"]);
    const stopRow = shadow(el).querySelector<HTMLElement>(".stops-ahead-row.expandable")!;
    expect(stopRow.getAttribute("role")).toBeNull();
    expect(stopRow.getAttribute("tabindex")).toBeNull();
    expect(stopRow.getAttribute("aria-label")).toBeNull();
    expect(stopRow.querySelectorAll("button")).toHaveLength(1);
  });

  // The stop itself is not a transfer — hiding every category must not empty
  // the trail, only strip it of chips.
  it("still renders the stop name when every category is off", async () => {
    const el = await mountTrail([]);
    const names = [...shadow(el).querySelectorAll(".stops-ahead-name")].map((n) =>
      n.textContent?.trim(),
    );
    expect(names).toContain("Zieglergasse");
  });
});

// ---------------------------------------------------------------------------
// show_departure_time — estimated departure beside the countdown.
// ---------------------------------------------------------------------------

describe("show_departure_time", () => {
  // Planned 16:38:00, leaving 16:38:30 live: half a minute is not late.
  async function mountDeparture(
    config: Record<string, unknown> = {},
    timeReal?: string,
  ): Promise<CardElement> {
    const hass = trailHass();
    if (timeReal) {
      (
        hass.states[ENTITY]!.attributes as { departures: Array<{ time_real: string }> }
      ).departures[0]!.time_real = timeReal;
    }
    return mount(MODERN, hass, {
      type: `custom:${MODERN}`,
      entities: [{ entity: ENTITY }],
      show_departure_time: true,
      ...config,
    });
  }

  const texts = (el: CardElement, selector: string): string[] =>
    [...shadow(el).querySelectorAll(selector)].map((n) => n.textContent?.trim() ?? "");

  it("shows no time while the option is off", async () => {
    const el = await mountDeparture({ show_departure_time: false });
    expect(shadow(el).querySelector(".dep-time")).toBeNull();
    expect(shadow(el).querySelector(".row-time")).toBeNull();
  });

  it("puts the live departure in the hero, as the minute it falls in", async () => {
    const el = await mountDeparture();
    expect(texts(el, ".dep-time--hero time")).toEqual(["16:38"]);
    const time = shadow(el).querySelector(".dep-time--hero time");
    expect(time?.getAttribute("datetime")).toBe("2026-09-09T14:38:00.000Z");
    expect(texts(el, ".dep-time--hero .sr-only")).toEqual(["Voraussichtliche Abfahrt 16:38"]);
    expect(shadow(el).querySelector(".dep-time-planned")).toBeNull();
  });

  it("stacks the time under the countdown of a row", async () => {
    const el = await mountDeparture({ show_hero_metric: false });
    const cell = shadow(el).querySelector(".dep-row .row-time");
    expect(cell?.firstElementChild?.classList.contains("countdown")).toBe(true);
    expect(cell?.lastElementChild?.classList.contains("dep-time--row")).toBe(true);
    expect(cell?.querySelector(".dep-time--row time")?.textContent?.trim()).toBe("16:38");
  });

  it("leaves the struck time out of a late row, but says it", async () => {
    const el = await mountDeparture({ show_hero_metric: false }, "2026-09-09T16:40:30.000+0200");
    expect(shadow(el).querySelector(".dep-time--row s")).toBeNull();
    expect(texts(el, ".dep-time--row time.late")).toEqual(["16:40"]);
    expect(texts(el, ".dep-time--row .sr-only")).toEqual([
      "Voraussichtliche Abfahrt 16:40, geplant 16:38, 2 min später",
    ]);
  });

  // An expandable row or hero entry is a button whose label replaces its
  // content for assistive tech, so what it shows has to be in the label.
  it("reads the countdown and the time out on an expandable row", async () => {
    const el = await mountDeparture({ show_hero_metric: false });
    expect(shadow(el).querySelector(".dep-row")?.getAttribute("aria-label")).toBe(
      "Streckenverlauf für U3 Richtung Simmering anzeigen · 3 Min · 1 Min. verspätet · Voraussichtliche Abfahrt 16:38",
    );
  });

  it("reads the time out on an expandable hero entry", async () => {
    const el = await mountDeparture({}, "2026-09-09T16:40:30.000+0200");
    expect(shadow(el).querySelector(".hero-entry")?.getAttribute("aria-label")).toBe(
      "Streckenverlauf für U3 Richtung Simmering anzeigen · Voraussichtliche Abfahrt 16:40, geplant 16:38, 2 min später",
    );
  });

  it("reads the countdown out on an expandable row with the time switched off", async () => {
    const el = await mountDeparture({ show_hero_metric: false, show_departure_time: false });
    expect(shadow(el).querySelector(".dep-row")?.getAttribute("aria-label")).toBe(
      "Streckenverlauf für U3 Richtung Simmering anzeigen · 3 Min · 1 Min. verspätet",
    );
  });

  it("strikes the timetable's time through on a late departure", async () => {
    const el = await mountDeparture({}, "2026-09-09T16:40:30.000+0200");
    expect(texts(el, ".dep-time--hero s.dep-time-planned")).toEqual(["16:38"]);
    expect(texts(el, ".dep-time--hero time")).toEqual(["16:40"]);
    expect(shadow(el).querySelectorAll(".dep-time-clock.late")).toHaveLength(1);
    expect(texts(el, ".dep-time--hero .sr-only")).toEqual([
      "Voraussichtliche Abfahrt 16:40, geplant 16:38, 2 min später",
    ]);
  });

  it("prints only the expected time with delays switched off", async () => {
    const el = await mountDeparture({ show_delay: false }, "2026-09-09T16:40:30.000+0200");
    expect(shadow(el).querySelector(".dep-time-planned")).toBeNull();
    expect(texts(el, ".dep-time--hero time")).toEqual(["16:40"]);
    expect(shadow(el).querySelectorAll(".dep-time-clock.late")).toHaveLength(0);
  });

  it("strikes through without the red when only the colours are off", async () => {
    const el = await mountDeparture({ show_delay_colors: false }, "2026-09-09T16:40:30.000+0200");
    expect(texts(el, ".dep-time--hero s.dep-time-planned")).toEqual(["16:38"]);
    expect(shadow(el).querySelectorAll(".dep-time-clock.late")).toHaveLength(0);
  });
});

// ---------------------------------------------------------------------------
// show_stop_times — estimated arrival beside each stop of the trail.
// ---------------------------------------------------------------------------

type CallWS = NonNullable<HomeAssistant["callWS"]>;

/** The trail stop with three stops ahead and a `callWS` to ask for their run
 *  times. The U3 leaves at 16:38:30 live. */
function timesHass(callWS: CallWS, timeReal?: string): HomeAssistant {
  const hass = trailHass();
  const departure = (
    hass.states[ENTITY]!.attributes as {
      departures: Array<{ stops_ahead: unknown; time_real: string }>;
    }
  ).departures[0]!;
  departure.stops_ahead = [
    { name: "Zieglergasse" },
    { name: "Neubaugasse", lines: ["13A"] },
    { name: "Simmering", is_terminus: true },
  ];
  if (timeReal) departure.time_real = timeReal;
  return { ...hass, callWS };
}

function runTimesAnswer(
  runTimes: Record<string, Record<string, number>>,
  noStop?: Record<string, Record<string, string | null>>,
  calling?: Record<string, Record<string, unknown>>,
  notices?: Record<string, Record<string, { title: string; text: string }>>,
): unknown {
  return {
    diva: 60200959,
    fetched_at: "2026-09-09T14:30:00+00:00",
    valid_until: "2099-01-01T00:00:00+00:00",
    run_times: runTimes,
    ...(noStop ? { no_stop: noStop } : {}),
    ...(calling ? { calling } : {}),
    ...(notices ? { notices } : {}),
  };
}

async function mountTimes(
  callWS: CallWS,
  config: Record<string, unknown> = { show_stop_times: true },
): Promise<CardElement> {
  return mount(MODERN, timesHass(callWS), {
    type: `custom:${MODERN}`,
    entities: [{ entity: ENTITY }],
    ...config,
  });
}

/** Let the ask resolve and the render it triggers finish. */
async function settle(el: CardElement): Promise<void> {
  for (let i = 0; i < 5; i += 1) {
    await Promise.resolve();
    await el.updateComplete;
  }
}

async function openTrail(el: CardElement): Promise<void> {
  shadow(el).querySelector<HTMLElement>("[aria-controls]")?.click();
  await settle(el);
}

const stopTimes = (el: CardElement): string[] =>
  [...shadow(el).querySelectorAll(".stops-ahead-time")].map((n) => n.textContent?.trim() ?? "");

describe("show_stop_times", () => {
  const U3 = { Zieglergasse: 2, Neubaugasse: 3 };
  const asked = (callWS: CallWS): number =>
    (callWS as unknown as { mock: { calls: unknown[] } }).mock.calls.length;

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("asks nothing and shows no times while the option is off", async () => {
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "U3|H": U3 }));
    const el = await mountTimes(callWS, {});
    await openTrail(el);
    expect(callWS).not.toHaveBeenCalled();
    expect(stopTimes(el)).toEqual([]);
  });

  it("asks nothing until a trail is opened", async () => {
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "U3|H": U3 }));
    const el = await mountTimes(callWS);
    await settle(el);
    expect(callWS).not.toHaveBeenCalled();
  });

  it("asks once for the stop when a trail opens, and adds the minutes to the live departure", async () => {
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "U3|H": U3 }));
    const el = await mountTimes(callWS);
    await openTrail(el);

    expect(callWS).toHaveBeenCalledTimes(1);
    expect(callWS).toHaveBeenCalledWith({
      type: "wiener_linien_austria/run_times",
      diva: 60200959,
      line: "U3",
      direction: "H",
    });
    // 16:38:30 + 2 min and + 3 min, seconds cut off. The terminus has no run
    // time in the answer and keeps an empty slot, so the names stay aligned.
    expect(stopTimes(el)).toEqual(["16:40", "16:41", ""]);
    const time = shadow(el).querySelector("time.stops-ahead-time");
    expect(time?.getAttribute("datetime")).toBe("2026-09-09T14:40:00.000Z");
    expect(time?.getAttribute("title")).toBe("Voraussichtliche Ankunft 16:40");
  });

  it("asks by the route's direction where the feed's code contradicts the platform", async () => {
    // The Badner Bahn's live rows: H on the platform its trains leave R from.
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "U3|R": U3 }));
    const hass = timesHass(callWS);
    (
      hass.states[ENTITY]!.attributes as { departures: Array<{ route_direction?: string }> }
    ).departures[0]!.route_direction = "R";
    const el = await mount(MODERN, hass, {
      type: `custom:${MODERN}`,
      entities: [{ entity: ENTITY }],
      show_stop_times: true,
    });
    await openTrail(el);

    expect(callWS).toHaveBeenCalledWith(expect.objectContaining({ direction: "R" }));
    expect(stopTimes(el)).toEqual(["16:40", "16:41", ""]);
  });

  it("answers later renders and reopened trails from what it holds", async () => {
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "U3|H": U3 }));
    const el = await mountTimes(callWS);
    await openTrail(el);
    await openTrail(el); // close
    await openTrail(el); // reopen
    el.hass = timesHass(callWS); // the next poll
    await settle(el);

    expect(callWS).toHaveBeenCalledTimes(1);
    expect(stopTimes(el)).toEqual(["16:40", "16:41", ""]);
  });

  it("leaves the time readable on a stop with a +N button", async () => {
    // The row has no label of its own, which would replace its content for
    // a screen reader: the time is read as it stands, the button says what
    // it opens.
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "U3|H": U3 }));
    const el = await mountTimes(callWS);
    await openTrail(el);
    const row = shadow(el).querySelector(".stops-ahead-row.expandable");
    expect(row?.getAttribute("aria-label")).toBeNull();
    expect(row?.querySelector("time")?.getAttribute("title")).toBe(
      "Voraussichtliche Ankunft 16:41",
    );
    expect(row?.querySelector("button")?.getAttribute("aria-label")).toBe(
      "1 weitere Linien bei Neubaugasse anzeigen",
    );
  });

  it("drops the time column for a line the answer doesn't know", async () => {
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({ "52|R": { Baumgarten: 9 } }));
    const el = await mountTimes(callWS);
    // Before the answer the column is held open, empty.
    expect(stopTimes(el)).toEqual(["", "", ""]);
    await openTrail(el);
    expect(stopTimes(el)).toEqual([]);
    // Asked about once, not on every render that follows.
    el.hass = timesHass(callWS);
    await settle(el);
    expect(callWS).toHaveBeenCalledTimes(1);
  });

  it("keeps the trail without times when the ask fails, and doesn't ask again right away", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const callWS = vi.fn().mockRejectedValue({ code: "upstream", message: "api_timeout" });
    const el = await mountTimes(callWS);
    await openTrail(el);

    expect(stopTimes(el)).toEqual([]);
    expect(shadow(el).querySelectorAll(".stops-ahead-name")).toHaveLength(3);
    expect(warn).toHaveBeenCalledTimes(1);
    el.hass = timesHass(callWS);
    await settle(el);
    expect(asked(callWS)).toBe(1);
  });

  it("asks nothing for a row whose direction the command doesn't take", async () => {
    const callWS = vi.fn().mockResolvedValue(runTimesAnswer({}));
    const hass = timesHass(callWS);
    (
      hass.states[ENTITY]!.attributes as { departures: Array<{ direction: string }> }
    ).departures[0]!.direction = "";
    const el = await mount(MODERN, hass, {
      type: `custom:${MODERN}`,
      entities: [{ entity: ENTITY }],
      show_stop_times: true,
    });
    await openTrail(el);
    expect(callWS).not.toHaveBeenCalled();
    expect(stopTimes(el)).toEqual([]);
  });
});

describe("show_stop_times on a station the train goes through", () => {
  // The timetable has no call at Neubaugasse: its run times skip it.
  const U3 = { Zieglergasse: 2, Simmering: 6 };
  const skipped = (el: CardElement): string[] =>
    [...shadow(el).querySelectorAll(".stops-ahead-stop.skipped .stops-ahead-name")].map(
      (n) => n.textContent?.trim() ?? "",
    );
  const notes = (el: CardElement): string[] =>
    [...shadow(el).querySelectorAll(".stops-ahead-skip")].map((n) => n.textContent?.trim() ?? "");

  it("says the train doesn't stop there, and until when where a notice says", async () => {
    const callWS = vi
      .fn()
      .mockResolvedValue(
        runTimesAnswer({ "U3|H": U3 }, { "U3|H": { Neubaugasse: "2099-12-31T23:59:00+01:00" } }),
      );
    const el = await mountTimes(callWS);
    await openTrail(el);

    expect(skipped(el)).toEqual(["Neubaugasse"]);
    // Another year than this one, so the date carries it.
    expect(notes(el)).toEqual(["Kein Halt bis 31.12.2099"]);
    // No time there; the slot stays so the names keep their column.
    expect(stopTimes(el)).toEqual(["16:40", "", "16:44"]);
    // Nobody changes where the train doesn't stop: the 13A behind +1 goes,
    // and with it the row's button, so the note is read as it stands.
    const row = shadow(el).querySelector(".stops-ahead-stop.skipped .stops-ahead-row");
    expect(row?.getAttribute("role")).toBeNull();
    expect(row?.querySelector(".stops-ahead-other-toggle, .stops-ahead-line-chip")).toBeNull();
  });

  describe("with Wiener Linien's notice", () => {
    // Neue Donau's notice as `/newsList` sent it on 2026-11-14, shortened.
    const TEXT = [
      "<h2>Bahnsteigsanierung</h2>\r\n<p>Wegen Sanierung des Bahnsteigs h&auml;lt die Linie U6",
      "die Station Neue Donau U nur in Richtung Siebenhirten U ein.</p>\r\n",
      '<p><span style="text-decoration: underline;"><strong>Zeitraum:</strong></span><br />',
      "Montag, 14. September 2026 bis Ende 2026.</p>\r\n",
      '<p><span style="text-decoration: underline;"><strong>Ersatz:</strong></span><br />',
      "Fahren Sie weiter bis Floridsdorf U.</p><script>alert(1)</script>",
    ].join(" ");
    const answer = (text: string): unknown =>
      runTimesAnswer({ "U3|H": U3 }, { "U3|H": { Neubaugasse: null } }, undefined, {
        "U3|H": { Neubaugasse: { title: "U3: Neubaugasse, kein Halt", text } },
      });
    const noteButton = (el: CardElement): HTMLButtonElement | null =>
      shadow(el).querySelector<HTMLButtonElement>("button.stops-ahead-skip--more");
    const panel = (el: CardElement): HTMLElement | null =>
      shadow(el).querySelector<HTMLElement>(".stops-ahead-notice");

    it("turns the note into a button that unfolds the notice under the stop", async () => {
      const el = await mountTimes(vi.fn().mockResolvedValue(answer(TEXT)));
      await openTrail(el);

      const button = noteButton(el)!;
      expect(button.textContent?.replace(/\s+/g, " ").trim()).toBe(
        "Kein Halt , Hinweis der Wiener Linien",
      );
      expect(button.getAttribute("aria-expanded")).toBe("false");
      expect(panel(el)).toBeNull();

      button.click();
      await el.updateComplete;

      expect(button.getAttribute("aria-expanded")).toBe("true");
      const open = panel(el)!;
      expect(button.getAttribute("aria-controls")).toBe(open.id);
      expect(open.getAttribute("lang")).toBe("de");
      expect(open.querySelector(".stops-ahead-notice-heading")?.textContent).toBe(
        "Bahnsteigsanierung",
      );
      expect(
        [...open.querySelectorAll(".alert-fact")].map((fact) => [
          fact.querySelector("dt")?.textContent,
          fact.querySelector("dd")?.textContent,
        ]),
      ).toEqual([
        ["Zeitraum", "Montag, 14. September 2026 bis Ende 2026."],
        ["Ersatz", "Fahren Sie weiter bis Floridsdorf U."],
      ]);
      // The feed's text is read as text: entities decoded, no markup kept.
      expect(open.textContent).toContain("hält die Linie U6");
      expect(open.querySelector("script, strong, h2")).toBeNull();
      expect(open.textContent).not.toContain("alert(1)");
      // The trail's own row stays shut: the tap was for the note.
      expect(shadow(el).querySelector(".stops-ahead")).not.toBeNull();

      button.click();
      await el.updateComplete;
      expect(panel(el)).toBeNull();
    });

    it("leaves the note as plain text where the notice has nothing to show", async () => {
      const el = await mountTimes(vi.fn().mockResolvedValue(answer("")));
      await openTrail(el);

      expect(noteButton(el)).toBeNull();
      expect(notes(el)).toEqual(["Kein Halt"]);
    });
  });

  it("says no stop without a date where no notice gives one", async () => {
    const callWS = vi
      .fn()
      .mockResolvedValue(runTimesAnswer({ "U3|H": U3 }, { "U3|H": { Neubaugasse: null } }));
    const el = await mountTimes(callWS);
    await openTrail(el);

    expect(notes(el)).toEqual(["Kein Halt"]);
  });

  describe("where some runs call there after all", () => {
    // The trail's departure is planned 16:38: Zieglergasse 16:40, Simmering
    // 16:44. Neubaugasse's own departures cover the afternoon.
    const station = (calls: string[]): Record<string, Record<string, unknown>> => ({
      "U3|H": {
        Neubaugasse: {
          between: [2, 6],
          calls,
          from: "2026-09-09T16:00:00+02:00",
          until: "2026-09-09T20:00:00+02:00",
        },
      },
    });
    const noStop = { "U3|H": { Neubaugasse: "2099-12-31T23:59:00+01:00" } };

    it("shows the time for a run that calls there", async () => {
      const callWS = vi
        .fn()
        .mockResolvedValue(
          runTimesAnswer({ "U3|H": U3 }, noStop, station(["2026-09-09T16:42:00+02:00"])),
        );
      const el = await mountTimes(callWS);
      await openTrail(el);

      expect(skipped(el)).toEqual([]);
      expect(stopTimes(el)).toEqual(["16:40", "16:42", "16:44"]);
    });

    it("says until when for a run that goes through, by the next that stops", async () => {
      const callWS = vi
        .fn()
        .mockResolvedValue(
          runTimesAnswer({ "U3|H": U3 }, noStop, station(["2026-09-09T16:50:00+02:00"])),
        );
      const el = await mountTimes(callWS);
      await openTrail(el);

      expect(skipped(el)).toEqual(["Neubaugasse"]);
      expect(notes(el)).toEqual(["Kein Halt bis 16:50 Uhr"]);
    });

    it("says no stop alone, without the date, once the runs that stop are past", async () => {
      const callWS = vi
        .fn()
        .mockResolvedValue(
          runTimesAnswer({ "U3|H": U3 }, noStop, station(["2026-09-09T16:20:00+02:00"])),
        );
      const el = await mountTimes(callWS);
      await openTrail(el);

      expect(notes(el)).toEqual(["Kein Halt"]);
    });
  });

  it("drops the note once the stop is back", async () => {
    const callWS = vi
      .fn()
      .mockResolvedValue(
        runTimesAnswer({ "U3|H": U3 }, { "U3|H": { Neubaugasse: "2020-01-01T00:00:00+01:00" } }),
      );
    const el = await mountTimes(callWS);
    await openTrail(el);

    expect(skipped(el)).toEqual([]);
    expect(notes(el)).toEqual([]);
  });
});

describe("show_stop_times on a late departure", () => {
  // Planned 16:38:00, leaving 16:40:30: two and a half minutes behind.
  const LATE = "2026-09-09T16:40:30.000+0200";
  const answer = (): unknown => runTimesAnswer({ "U3|H": { Zieglergasse: 2, Neubaugasse: 3 } });

  async function mountLate(config: Record<string, unknown> = {}): Promise<CardElement> {
    const callWS = vi.fn().mockResolvedValue(answer());
    const el = await mount(MODERN, timesHass(callWS, LATE), {
      type: `custom:${MODERN}`,
      entities: [{ entity: ENTITY }],
      show_stop_times: true,
      ...config,
    });
    await openTrail(el);
    return el;
  }

  const texts = (el: CardElement, selector: string): string[] =>
    [...shadow(el).querySelectorAll(selector)].map((n) => n.textContent?.trim() ?? "");

  it("strikes the timetable's arrival through and prints the expected one after it", async () => {
    const el = await mountLate();
    expect(texts(el, "s.stops-ahead-time--planned")).toEqual(["16:40", "16:41"]);
    expect(texts(el, "time.stops-ahead-time")).toEqual(["16:42", "16:43"]);
    // The struck time comes first in each pair, as it reads.
    const pair = shadow(el).querySelector(".stops-ahead-times");
    expect(pair?.firstElementChild?.tagName).toBe("S");
    expect(shadow(el).querySelectorAll("time.stops-ahead-time.late")).toHaveLength(2);
  });

  it("says the delay in words, since a strike-through isn't read out", async () => {
    const el = await mountLate();
    expect(
      shadow(el).querySelector("s.stops-ahead-time--planned")?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(texts(el, ".stops-ahead-times .sr-only")).toEqual([
      "geplant 16:40, 2 min später",
      "geplant 16:41, 2 min später",
    ]);
    const row = shadow(el).querySelector(".stops-ahead-row.expandable");
    expect(row?.querySelector("time")?.getAttribute("title")).toBe(
      "Voraussichtliche Ankunft 16:43, geplant 16:41, 2 min später",
    );
  });

  it("keeps a stop without a time as wide as its neighbours' two", async () => {
    const el = await mountLate();
    const slot = shadow(el).querySelector("span.stops-ahead-time[aria-hidden]");
    expect(slot?.classList.contains("stops-ahead-time--pair")).toBe(true);
  });

  it("prints only the expected time with delays switched off", async () => {
    const el = await mountLate({ show_delay: false });
    expect(texts(el, "s.stops-ahead-time--planned")).toEqual([]);
    expect(texts(el, "time.stops-ahead-time")).toEqual(["16:42", "16:43"]);
    // The delay colours need delays, so they are off too.
    expect(shadow(el).querySelectorAll(".stops-ahead-time.late")).toHaveLength(0);
    const slot = shadow(el).querySelector("span.stops-ahead-time[aria-hidden]");
    expect(slot?.classList.contains("stops-ahead-time--pair")).toBe(false);
  });

  it("strikes through without the red when delay colours are off", async () => {
    const el = await mountLate({ show_delay_colors: false });
    expect(texts(el, "s.stops-ahead-time--planned")).toEqual(["16:40", "16:41"]);
    expect(shadow(el).querySelectorAll(".stops-ahead-time.late")).toHaveLength(0);
  });

  it("leaves a departure under a minute late alone", async () => {
    // The trail stop's own live time: 30 s behind.
    const callWS = vi.fn().mockResolvedValue(answer());
    const el = await mountTimes(callWS);
    await openTrail(el);
    expect(texts(el, "s.stops-ahead-time--planned")).toEqual([]);
    expect(shadow(el).querySelectorAll(".stops-ahead-time.late")).toHaveLength(0);
  });
});

describe("flap board column width", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  function boardHass(rows: ReadonlyArray<[string, string, number]>): HomeAssistant {
    const hass = busyHass();
    hass.states[ENTITY]!.attributes.departures = rows.map(([line, towards, countdown]) => ({
      line,
      direction: "H",
      towards,
      type: "ptMetro",
      countdown,
      time_planned: null,
      time_real: null,
      realtime: true,
      barrier_free: true,
      traffic_jam: false,
    }));
    return hass;
  }

  /** Each row's tiles in one column, as a string with blanks as "_". */
  function column(el: CardElement, cell: "line" | "dest"): string[] {
    return [...shadow(el).querySelectorAll(".flap-row")].map((row) =>
      [...row.querySelectorAll(`.flap-cell--${cell} .flap-tiles > .flap-tile`)]
        .map((tile) =>
          tile.classList.contains("flap-tile--blank")
            ? "_"
            : tile.querySelector(".flap-tile__glyph")?.textContent,
        )
        .join(""),
    );
  }

  it("re-fits both columns when their widest entry leaves", async () => {
    vi.useFakeTimers();
    const el = await mount(
      FLAP,
      boardHass([
        ["48A", "Dr.-Karl-Renner-Ring", 1],
        ["U1", "Leopoldau", 3],
        ["U1", "Oberlaa", 5],
      ]),
      { ...CARDS[2]![1], max_rows: 3 },
    );
    expect(column(el, "line")).toEqual(["48A", "_U1", "_U1"]);

    el.hass = boardHass([
      ["U1", "Leopoldau", 3],
      ["U1", "Oberlaa", 5],
      ["U6", "Floridsdorf", 8],
    ]);
    await el.updateComplete;
    await vi.advanceTimersByTimeAsync(30_000);
    await el.updateComplete;

    // The lines stay right-aligned, next to the destination, with no
    // blank tile stranded where the 48A's third character was; the
    // destinations shrink from the Ring's 20 tiles to Floridsdorf's 11.
    expect(column(el, "line")).toEqual(["U1", "U1", "U6"]);
    expect(column(el, "dest").map((d) => d.length)).toEqual([11, 11, 11]);
  });
});

describe("retro wheelchair race", () => {
  const animate = vi.fn((_frames: Keyframe[], _timing: KeyframeAnimationOptions) => ({
    currentTime: 0 as number | null,
    pause: (): void => {},
    cancel: (): void => {},
  }));
  const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
  const original = { animate: proto.animate, rect: proto.getBoundingClientRect };

  beforeEach(() => {
    vi.useFakeTimers();
    animate.mockClear();
    proto.animate = animate;
    // happy-dom lays nothing out, and the card measures its own width and
    // each racer's start before it rolls a race.
    proto.getBoundingClientRect = function (this: HTMLElement): DOMRect {
      const width = this.classList.contains("retro") ? 580 : 20;
      const left = this.classList.contains("retro-wheelchair") ? 200 : 0;
      return {
        width,
        height: 20,
        left,
        top: 0,
        right: left + width,
        bottom: 20,
        x: left,
        y: 0,
        toJSON: () => ({}),
      };
    };
  });

  afterEach(() => {
    proto.animate = original.animate;
    proto.getBoundingClientRect = original.rect;
    vi.useRealTimers();
  });

  /** Both rows step-free, so both carry a wheelchair to race. */
  function raceHass(): HomeAssistant {
    const hass = busyHass();
    const departures = hass.states[ENTITY]!.attributes.departures as Array<Record<string, unknown>>;
    for (const d of departures) d.barrier_free = true;
    return hass;
  }

  const RACE_CONFIG = {
    type: `custom:${RETRO}`,
    entity: ENTITY,
    direction: "both",
    wheelchair_race: true,
  };

  /** The longest gap before the next race, plus the 3-2-1 countdown that
   *  runs before the racers start moving. */
  const NEXT_RACE_WITHIN = 180_000 + 3_000;

  it("starts on a tap and plays both racers through the Web Animations API", async () => {
    const el = await mount(RETRO, raceHass(), RACE_CONFIG);
    shadow(el).querySelector<HTMLElement>(".retro")!.click();
    await el.updateComplete;
    expect(shadow(el).querySelector(".retro--race-countdown")).not.toBeNull();

    await vi.advanceTimersByTimeAsync(2_500); // past the 3-2-1 countdown
    await el.updateComplete;

    expect(animate).toHaveBeenCalledTimes(2);
    const [frames, timing] = animate.mock.calls[0]!;
    // px, not cqw: a container unit keeps the animation off the compositor.
    expect(frames[0]!.transform).toMatch(/^translate\(-?[\d.]+px, 0\.12em\)$/);
    expect(timing.duration).toBeGreaterThan(0);
  });

  it("ignores the tap under prefers-reduced-motion", async () => {
    const matchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    try {
      const el = await mount(RETRO, raceHass(), RACE_CONFIG);
      shadow(el).querySelector<HTMLElement>(".retro")!.click();
      await el.updateComplete;
      await vi.advanceTimersByTimeAsync(2_500);
      expect(shadow(el).querySelector(".retro--race-countdown")).toBeNull();
      expect(animate).not.toHaveBeenCalled();
    } finally {
      window.matchMedia = matchMedia;
    }
  });

  /** The race phase the LED panel shows, read from its modifier class. */
  const phase = (el: CardElement): string =>
    [...shadow(el).querySelector(".retro")!.classList]
      .find((c) => c.startsWith("retro--race-"))
      ?.slice("retro--race-".length) ?? "idle";

  /** Step the clock until the panel is back to idle, noting each phase it
   *  passes through on the way. Stops there, so the clock sits at the moment
   *  the victory screen cleared. */
  async function phasesUntilIdle(el: CardElement): Promise<string[]> {
    const seen = [phase(el)];
    for (let t = 0; t < 60_000 && seen.at(-1) !== "idle"; t += 250) {
      await vi.advanceTimersByTimeAsync(250);
      await el.updateComplete;
      if (seen.at(-1) !== phase(el)) seen.push(phase(el));
    }
    return seen;
  }

  it("runs countdown, race, freeze and victory, then rolls the next race itself", async () => {
    // Switching the option on starts a race straight away.
    const el = await mount(RETRO, raceHass(), RACE_CONFIG);
    expect(await phasesUntilIdle(el)).toEqual(["countdown", "active", "freeze", "victory", "idle"]);
    expect(animate).toHaveBeenCalledTimes(2);

    // The next race starts one to three minutes after the victory screen clears.
    await vi.advanceTimersByTimeAsync(59_000);
    expect(animate).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(NEXT_RACE_WITHIN - 59_000);
    expect(animate.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it("picks a race up again after the dashboard detaches the card mid-race", async () => {
    const el = await mount(RETRO, raceHass(), RACE_CONFIG);
    await vi.advanceTimersByTimeAsync(3_000);
    await el.updateComplete;
    expect(phase(el)).toBe("active");

    el.remove();
    document.body.appendChild(el);
    await el.updateComplete;
    // The racers are rebuilt at the point the wall clock says they've reached.
    expect(animate).toHaveBeenCalledTimes(4);

    expect((await phasesUntilIdle(el)).at(-1)).toBe("idle");
  });

  it("keeps racing after the dashboard detaches the card between races", async () => {
    const el = await mount(RETRO, raceHass(), RACE_CONFIG);
    await phasesUntilIdle(el);

    el.remove();
    document.body.appendChild(el);
    await el.updateComplete;

    await vi.advanceTimersByTimeAsync(NEXT_RACE_WITHIN);
    expect(animate.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it("ends a race and rolls no next one once the option is switched off", async () => {
    const el = await mount(RETRO, raceHass(), RACE_CONFIG);
    await vi.advanceTimersByTimeAsync(3_000);
    await el.updateComplete;
    expect(phase(el)).toBe("active");

    el.setConfig({ ...RACE_CONFIG, wheelchair_race: false });
    await el.updateComplete;
    expect(phase(el)).toBe("idle");

    const started = animate.mock.calls.length;
    await vi.advanceTimersByTimeAsync(NEXT_RACE_WITHIN);
    await el.updateComplete;
    expect(phase(el)).toBe("idle");
    expect(animate).toHaveBeenCalledTimes(started);
  });

  it("keeps racing after another option changes between races", async () => {
    const el = await mount(RETRO, raceHass(), RACE_CONFIG);
    await phasesUntilIdle(el);

    el.setConfig({ ...RACE_CONFIG, show_station_name: true });
    await el.updateComplete;

    await vi.advanceTimersByTimeAsync(NEXT_RACE_WITHIN);
    expect(animate.mock.calls.length).toBeGreaterThanOrEqual(4);
  });

  it("holds a scrolling message back until the race is over", async () => {
    const el = await mount(RETRO, raceHass(), {
      ...RACE_CONFIG,
      message_ticker: true,
      message_text: "Gute Fahrt",
    });
    await vi.advanceTimersByTimeAsync(2_000);
    await el.updateComplete;
    expect(phase(el)).not.toBe("idle");
    expect(shadow(el).querySelector(".retro-ticker")).toBeNull();

    await vi.advanceTimersByTimeAsync(60_000);
    await el.updateComplete;
    expect(phase(el)).toBe("idle");
    expect(shadow(el).querySelector(".retro-ticker")?.textContent?.trim()).toBe("Gute Fahrt");
  });
});

describe("retro message ticker", () => {
  const TICKER_CONFIG = {
    type: `custom:${RETRO}`,
    entity: ENTITY,
    message_ticker: true,
    message_text: "Gute Fahrt",
  };
  const FIVE_MINUTES = 5 * 60_000;

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const ticker = (el: CardElement): HTMLElement | null =>
    shadow(el).querySelector<HTMLElement>(".retro-ticker");

  async function advance(el: CardElement, ms: number): Promise<void> {
    await vi.advanceTimersByTimeAsync(ms);
    await el.updateComplete;
  }

  it("scrolls the message just after it is switched on, then every five minutes", async () => {
    const el = await mount(RETRO, busyHass(), TICKER_CONFIG);
    expect(ticker(el)).toBeNull();

    await advance(el, 1_500);
    expect(ticker(el)?.textContent?.trim()).toBe("Gute Fahrt");
    expect(ticker(el)?.getAttribute("role")).toBe("status");

    // The interval counts from the end of a run, not its start: let this one
    // scroll for 3 s before it ends, so a start-based schedule would show the
    // next run 3 s early.
    await advance(el, 3_000);
    ticker(el)!.querySelector(".retro-ticker-text")!.dispatchEvent(new Event("animationend"));
    await el.updateComplete;
    expect(ticker(el)).toBeNull();

    await advance(el, FIVE_MINUTES - 1_000);
    expect(ticker(el)).toBeNull();
    await advance(el, 1_000);
    expect(ticker(el)).not.toBeNull();
  });

  it("goes away on a tap or Enter and comes back on schedule", async () => {
    const el = await mount(RETRO, busyHass(), TICKER_CONFIG);
    await advance(el, 1_500);
    shadow(el).querySelector<HTMLElement>(".retro")!.click();
    await el.updateComplete;
    expect(ticker(el)).toBeNull();

    await advance(el, FIVE_MINUTES);
    expect(ticker(el)).not.toBeNull();
    shadow(el)
      .querySelector<HTMLElement>(".retro")!
      .dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    await el.updateComplete;
    expect(ticker(el)).toBeNull();
  });

  it("keeps still under prefers-reduced-motion without dropping the schedule", async () => {
    const matchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    let el: CardElement;
    try {
      el = await mount(RETRO, busyHass(), TICKER_CONFIG);
      await advance(el, 1_500);
      expect(ticker(el)).toBeNull();
    } finally {
      window.matchMedia = matchMedia;
    }
    await advance(el, FIVE_MINUTES);
    expect(ticker(el)).not.toBeNull();
  });

  it("keeps its schedule when another option changes", async () => {
    const el = await mount(RETRO, busyHass(), TICKER_CONFIG);
    await advance(el, 1_500);
    ticker(el)!.querySelector(".retro-ticker-text")!.dispatchEvent(new Event("animationend"));

    el.setConfig({ ...TICKER_CONFIG, show_station_name: true });
    await advance(el, FIVE_MINUTES);
    expect(ticker(el)).not.toBeNull();
  });

  it("keeps its schedule after the dashboard detaches and re-attaches the card", async () => {
    const el = await mount(RETRO, busyHass(), TICKER_CONFIG);
    await advance(el, 1_500);
    ticker(el)!.querySelector(".retro-ticker-text")!.dispatchEvent(new Event("animationend"));
    await el.updateComplete;

    el.remove();
    document.body.appendChild(el);
    await advance(el, FIVE_MINUTES);
    expect(ticker(el)).not.toBeNull();
  });

  it("re-runs the preview while the text is being edited and stops when it is cleared", async () => {
    const el = await mount(RETRO, busyHass(), TICKER_CONFIG);
    await advance(el, 1_500);
    el.setConfig({ ...TICKER_CONFIG, message_text: "Gute Reise" });
    await advance(el, 1_500);
    expect(ticker(el)?.textContent?.trim()).toBe("Gute Reise");

    el.setConfig({ ...TICKER_CONFIG, message_text: "" });
    await advance(el, FIVE_MINUTES);
    expect(ticker(el)).toBeNull();
  });
});

describe("retro font check", () => {
  const original = Object.getOwnPropertyDescriptor(document, "fonts");

  afterEach(() => {
    if (original) Object.defineProperty(document, "fonts", original);
    else delete (document as { fonts?: unknown }).fonts;
    vi.restoreAllMocks();
  });

  function stubFonts(fonts: { ready: Promise<unknown>; check: () => boolean }): void {
    Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
  }

  async function warningsAfterMount(): Promise<unknown[][]> {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    await mount(RETRO, busyHass(), { type: `custom:${RETRO}`, entity: ENTITY });
    await Promise.resolve();
    await Promise.resolve();
    return warn.mock.calls.filter((c) => String(c[0]).startsWith(`[${RETRO}]`));
  }

  it("warns when the board face did not load", async () => {
    stubFonts({ ready: Promise.resolve(), check: () => false });
    const warnings = await warningsAfterMount();
    expect(warnings).toHaveLength(1);
    expect(String(warnings[0]![0])).toContain('"WL Mono" 700 not loaded');
  });

  it("stays quiet when the board face loaded", async () => {
    stubFonts({ ready: Promise.resolve(), check: () => true });
    expect(await warningsAfterMount()).toEqual([]);
  });

  it("warns when the browser rejects the font wait", async () => {
    stubFonts({ ready: Promise.reject(new Error("blocked")), check: () => true });
    const warnings = await warningsAfterMount();
    expect(warnings).toHaveLength(1);
    expect(String(warnings[0]![0])).toContain("document.fonts.ready rejected");
  });
});

describe("retro card updates", () => {
  it("re-renders for its own entity and ignores the rest of hass", async () => {
    const el = await mount(RETRO, busyHass(), { type: `custom:${RETRO}`, entity: ENTITY });
    const render = vi.spyOn(el as unknown as { render(): unknown }, "render");

    const hass = el.hass!;
    el.hass = { ...hass, states: { ...hass.states, "sensor.other": hass.states[ENTITY]! } };
    await el.updateComplete;
    expect(render).not.toHaveBeenCalled();

    el.hass = busyHass();
    await el.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
  });
});

describe("modern card dev mode", () => {
  beforeEach(() => window.localStorage.setItem("wl_debug", "1"));
  afterEach(() => window.localStorage.removeItem("wl_debug"));

  it("injects a test disruption and lift outage, and opens the colour palette", async () => {
    const el = await mount(MODERN, busyHass(), CARDS[0]![1]);
    const root = shadow(el);
    const [traffic, elevator, escalator, colours] =
      root.querySelectorAll<HTMLButtonElement>(".dev-strip button");
    const alerts = (): number => root.querySelectorAll(".alert-title").length;
    const before = alerts();

    traffic!.click();
    await el.updateComplete;
    expect(alerts()).toBe(before + 1);

    elevator!.click();
    await el.updateComplete;
    expect(root.querySelectorAll(".lift-path")).toHaveLength(1);

    // The escalator shows only with its own switch on, which is off here.
    escalator!.click();
    await el.updateComplete;
    expect(root.querySelectorAll(".outage-where")).toHaveLength(0);

    colours!.click();
    await el.updateComplete;
    expect(root.querySelectorAll(".dev-pal-chip").length).toBeGreaterThan(0);
  });
});

describe("retro station-name tile", () => {
  async function tile(config: Record<string, unknown>): Promise<HTMLElement | null> {
    const el = await mount(RETRO, busyHass(), {
      type: `custom:${RETRO}`,
      entity: ENTITY,
      show_station_name: true,
      ...config,
    });
    return shadow(el).querySelector<HTMLElement>(".retro-station");
  }

  it("is tinted with the live line's published colours by default", async () => {
    const station = await tile({});
    expect(station?.textContent?.trim()).toBe("Westbahnhof");
    expect(station?.style.background).toBe("#EF7C00");
    expect(station?.style.color).toBe("#FFFFFF");
  });

  it("falls back to white for a line with no published colour", async () => {
    const station = await tile({ lines: ["52"] });
    expect(station?.style.background).toBe("#fff");
    expect(station?.style.color).toBe("#000");
  });

  it("uses the fixed colours the user picked", async () => {
    const black = await tile({ station_bg: "black" });
    expect([black?.style.background, black?.style.color]).toEqual(["#000", "#fff"]);
    const white = await tile({ station_bg: "white" });
    expect([white?.style.background, white?.style.color]).toEqual(["#fff", "#000"]);
  });

  it("stays hidden unless asked for", async () => {
    expect(await tile({ show_station_name: false })).toBeNull();
  });
});

describe("retro via alternation", () => {
  // VIA_TICK_MS in the retro card: the destination alternates with its
  // `via` hint at this pace while any visible row carries one.
  const VIA_TICK_MS = 4_000;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function viaHass(): HomeAssistant {
    const hass = busyHass();
    const departures = hass.states[ENTITY]!.attributes.departures as Array<Record<string, unknown>>;
    for (const d of departures) d.via = "Volkstheater";
    return hass;
  }

  const VIA_CONFIG = { type: `custom:${RETRO}`, entity: ENTITY, direction: "both" };
  const phase = (el: CardElement): string => (el as unknown as { _viaPhase: string })._viaPhase;

  async function advance(el: CardElement, ms: number): Promise<void> {
    await vi.advanceTimersByTimeAsync(ms);
    await el.updateComplete;
  }

  it("stops for good once the card is removed", async () => {
    const el = await mount(RETRO, viaHass(), VIA_CONFIG);
    await advance(el, VIA_TICK_MS);
    expect(phase(el)).toBe("via");
    el.remove();
    // Lets the update that the disconnect's phase reset queued run on the
    // detached card.
    await advance(el, 0);
    expect(phase(el)).toBe("towards");
    await advance(el, VIA_TICK_MS);
    expect(phase(el)).toBe("towards");
    await advance(el, VIA_TICK_MS);
    expect(phase(el)).toBe("towards");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts again when the card comes back", async () => {
    const el = await mount(RETRO, viaHass(), VIA_CONFIG);
    el.remove();
    await advance(el, 0);
    document.body.appendChild(el);
    await el.updateComplete;
    expect(phase(el)).toBe("towards");
    await advance(el, VIA_TICK_MS);
    expect(phase(el)).toBe("via");
  });
});

describe("per-stop max_departures (issue #137)", () => {
  const OTHER = "sensor.stephansplatz_abfahrten";

  /** Two stops with four departures each, so any cap up to 4 shows in full. */
  function twoStopsHass(): HomeAssistant {
    const deps = (line: string) =>
      [2, 5, 9, 14].map((countdown) => ({
        line,
        direction: "H",
        towards: "Simmering",
        type: "ptMetro",
        countdown,
        realtime: true,
      }));
    const stop = (entity_id: string, stop_name: string, line: string) => ({
      entity_id,
      state: "2",
      attributes: {
        stop_name,
        server_time: "2026-09-09T16:35:58.000+0200",
        departures: deps(line),
      },
    });
    return {
      language: "de",
      themes: { darkMode: false },
      localize: (key: string) => key,
      states: {
        [ENTITY]: stop(ENTITY, "Westbahnhof", "U3"),
        [OTHER]: stop(OTHER, "Stephansplatz", "U1"),
      },
    };
  }

  /** Rows per stop section, in config order. Hero off, so the cap is the
   *  row count exactly. */
  async function rowsPerStop(entities: unknown[], extra: Record<string, unknown> = {}) {
    const el = await mount(MODERN, twoStopsHass(), {
      type: `custom:${MODERN}`,
      show_hero_metric: false,
      max_departures: 3,
      entities,
      ...extra,
    });
    return [...shadow(el).querySelectorAll("section.station")].map(
      (s) => s.querySelectorAll(".dep-row").length,
    );
  }

  it("a stop's own number wins, the other stop keeps the card value", async () => {
    expect(await rowsPerStop([{ entity: ENTITY, max_departures: 1 }, OTHER])).toEqual([1, 3]);
  });

  it("a stop may show more rows than the card-wide value", async () => {
    expect(await rowsPerStop([OTHER, { entity: ENTITY, max_departures: 4 }])).toEqual([3, 4]);
  });

  it("0 drops one stop's list and keeps the other's", async () => {
    expect(await rowsPerStop([{ entity: ENTITY, max_departures: 0 }, OTHER])).toEqual([0, 3]);
  });

  it("a stop's own number brings its list back when the card-wide value is 0", async () => {
    expect(
      await rowsPerStop([{ entity: ENTITY, max_departures: 2 }, OTHER], { max_departures: 0 }),
    ).toEqual([2, 0]);
  });

  it("switching the departure list off hides it at every stop", async () => {
    expect(
      await rowsPerStop([{ entity: ENTITY, max_departures: 2 }, OTHER], {
        show_departures: false,
      }),
    ).toEqual([0, 0]);
  });
});
