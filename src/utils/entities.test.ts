import { describe, expect, it } from "vite-plus/test";

import {
  allDisconnected,
  departureBoardOptions,
  isStopSensor,
  mergeLineColorsMaps,
  missingStopIds,
  stubStop,
} from "./entities.js";
import type { HomeAssistant } from "../types.js";
import { sorted } from "../utils.js";

function hassWith(
  maps: Record<string, Record<string, { bg: string; fg?: string }>>,
): HomeAssistant {
  const states: Record<string, unknown> = {};
  for (const [eid, line_colors] of Object.entries(maps)) {
    states[eid] = { entity_id: eid, state: "3", attributes: { line_colors } };
  }
  return { states } as unknown as HomeAssistant;
}

describe("mergeLineColorsMaps", () => {
  // This replaced a first-non-empty-map-wins helper. That was correct only
  // while every sensor published the identical full GTFS catalogue; as of
  // v2.0.0 each publishes only the lines it can be asked to colour, so a
  // multi-stop card taking one stop's map would paint the other's lines
  // with the neutral fallback — silently, and looking like a design choice.

  it("unions the palettes of every configured stop", () => {
    const hass = hassWith({
      "sensor.a": { U1: { bg: "E3000F" } },
      "sensor.b": { "71": { bg: "C00808" } },
    });

    expect(mergeLineColorsMaps(hass, ["sensor.a", "sensor.b"])).toEqual({
      U1: { bg: "E3000F" },
      "71": { bg: "C00808" },
    });
  });

  it("does not stop at the first non-empty map", () => {
    // The exact regression the old helper had: stop A answers, stop B's
    // lines never get a colour.
    const hass = hassWith({
      "sensor.a": { U1: { bg: "E3000F" } },
      "sensor.b": { U2: { bg: "A862A4" } },
    });

    const merged = mergeLineColorsMaps(hass, ["sensor.a", "sensor.b"]);

    expect(sorted(Object.keys(merged))).toEqual(["U1", "U2"]);
  });

  it("skips entities with no palette without losing later ones", () => {
    const hass = hassWith({
      "sensor.empty": {},
      "sensor.b": { U4: { bg: "07A64F" } },
    });

    expect(mergeLineColorsMaps(hass, ["sensor.empty", "sensor.b"])).toEqual({
      U4: { bg: "07A64F" },
    });
  });

  it("keeps the first entity's value on a key collision", () => {
    // Arbitrary but safe: every stop sources the same GTFS routes.txt, so
    // a collision is the same colour twice. Pinned so a future change to
    // that assumption is a visible test change, not a silent repaint.
    const hass = hassWith({
      "sensor.a": { U1: { bg: "AAAAAA" } },
      "sensor.b": { U1: { bg: "BBBBBB" } },
    });

    expect(mergeLineColorsMaps(hass, ["sensor.a", "sensor.b"])).toEqual({
      U1: { bg: "AAAAAA" },
    });
  });

  it("preserves the foreground colour when one is published", () => {
    const hass = hassWith({ "sensor.a": { U1: { bg: "E3000F", fg: "FFFFFF" } } });

    expect(mergeLineColorsMaps(hass, ["sensor.a"])).toEqual({
      U1: { bg: "E3000F", fg: "FFFFFF" },
    });
  });

  it("returns an empty map without hass, and for an unknown entity", () => {
    expect(mergeLineColorsMaps(undefined, ["sensor.a"])).toEqual({});
    expect(mergeLineColorsMaps(hassWith({}), ["sensor.missing"])).toEqual({});
  });
});

describe("departureBoardOptions — what a board editor's picker offers", () => {
  /** A stop sensor as the boards fingerprint one, and a route sensor, which
   *  the same integration owns and which used to show up in these pickers. */
  function hass(): HomeAssistant {
    return {
      states: {
        "sensor.westbahnhof_abfahrten": {
          attributes: { diva: 60201468, departures: [], next_by_line: {} },
        },
        "sensor.route_nachste_verbindung": {
          attributes: { trips: [], origin: "A", destination: "B", active: true },
        },
        "sensor.unavailable_stop": { state: "unavailable", attributes: {} },
        "light.not_a_sensor": { attributes: { diva: 1, departures: [], next_by_line: {} } },
      },
    } as unknown as HomeAssistant;
  }

  it("offers stop sensors and leaves route sensors out", () => {
    expect(departureBoardOptions(hass())).toEqual(["sensor.westbahnhof_abfahrten"]);
  });

  it("keeps an already-configured entity that publishes no attributes", () => {
    // An unavailable sensor fingerprints as nothing. Dropping it from its own
    // picker would make a configured board look unset.
    expect(departureBoardOptions(hass(), ["sensor.unavailable_stop"])).toEqual([
      "sensor.unavailable_stop",
      "sensor.westbahnhof_abfahrten",
    ]);
  });

  it("does not repeat an entity that is both configured and live", () => {
    expect(departureBoardOptions(hass(), ["sensor.westbahnhof_abfahrten"])).toEqual([
      "sensor.westbahnhof_abfahrten",
    ]);
  });

  it("is empty without hass", () => {
    expect(departureBoardOptions(undefined)).toEqual([]);
  });
});

describe("allDisconnected", () => {
  const hass = {
    states: {
      "sensor.a": { entity_id: "sensor.a", state: "unavailable", attributes: {} },
      "sensor.b": {
        entity_id: "sensor.b",
        state: "3",
        attributes: { connection_lost_since: "2026-10-21T14:30:00+00:00" },
      },
      "sensor.c": {
        entity_id: "sensor.c",
        state: "3",
        attributes: { connection_lost_since: null },
      },
    },
  } as unknown as HomeAssistant;

  it("counts an unavailable sensor and a failing one alike", () => {
    expect(allDisconnected(hass, ["sensor.a", "sensor.b"])).toBe(true);
  });

  it("is false while one of them still polls fine", () => {
    expect(allDisconnected(hass, ["sensor.a", "sensor.c"])).toBe(false);
  });

  it("leaves a deleted sensor and an empty list to the other empty states", () => {
    expect(allDisconnected(hass, ["sensor.gone"])).toBe(false);
    expect(allDisconnected(hass, [])).toBe(false);
    expect(allDisconnected(undefined, ["sensor.a"])).toBe(false);
  });
});

describe("missingStopIds", () => {
  const hass = {
    states: { "sensor.a": { entity_id: "sensor.a", state: "3", attributes: {} } },
  } as unknown as HomeAssistant;

  it("names the configured stops with no state, in config order", () => {
    const stops = [{ entity: "sensor.gone" }, { entity: "sensor.a" }, { entity: "sensor.old" }];
    expect(missingStopIds(hass, stops)).toEqual(["sensor.gone", "sensor.old"]);
  });

  it("names nothing before hass arrives", () => {
    expect(missingStopIds(undefined, [{ entity: "sensor.gone" }])).toEqual([]);
  });
});

describe("isStopSensor", () => {
  const own = { platform: "wiener_linien_austria" };
  const hass = {
    states: {},
    entities: {
      "sensor.stop": { ...own, translation_key: "stop" },
      "sensor.route": { ...own, translation_key: "route" },
      "binary_sensor.stop_stale": { ...own, translation_key: "stop" },
      "sensor.other": { platform: "demo", translation_key: "stop" },
    },
  } as unknown as HomeAssistant;

  it("takes the integration's stop sensors and nothing else", () => {
    // None of them has a state here, like a stop whose sensor is unavailable.
    expect(Object.keys(hass.entities ?? {}).filter((eid) => isStopSensor(hass, eid))).toEqual([
      "sensor.stop",
    ]);
    expect(isStopSensor(undefined, "sensor.stop")).toBe(false);
  });
});

describe("stubStop", () => {
  const stop = (departures: number) => ({
    state: "3",
    attributes: {
      diva: 60201012,
      next_by_line: {},
      departures: Array.from({ length: departures }, () => ({ line: "U1" })),
    },
  });
  const hass = {
    states: {
      "sensor.a": stop(0),
      "sensor.b": stop(2),
      "sensor.c": stop(0),
      "sensor.d": stop(1),
    },
  } as unknown as HomeAssistant;

  it("prefers a stop no card shows yet, and one with departures among those", () => {
    expect(stubStop(hass)).toBe("sensor.b");
    expect(stubStop(hass, ["sensor.c", "sensor.d"])).toBe("sensor.d");
    expect(stubStop(hass, ["sensor.c"])).toBe("sensor.c");
  });

  it("falls back to a stop in use, and to none", () => {
    expect(stubStop(hass, ["light.x"])).toBe("sensor.b");
    expect(stubStop({ states: {} })).toBeUndefined();
  });
});
