import { describe, expect, it } from "vite-plus/test";

import { delayMinutes, formatClock, formatDate, formatTime } from "./time.js";

describe("delayMinutes", () => {
  it("reports the signed difference in whole minutes", () => {
    expect(delayMinutes("2026-09-07T10:00:00+02:00", "2026-09-07T10:03:00+02:00")).toBe(3);
    expect(delayMinutes("2026-09-07T10:00:00+02:00", "2026-09-07T09:58:00+02:00")).toBe(-2);
  });

  it("reports 0 rather than null when the two timestamps are equal", () => {
    // Upstream emits equal planned/real even with no delay; the caller
    // decides whether to label it, so the helper must not collapse to null.
    expect(delayMinutes("2026-09-07T10:00:00+02:00", "2026-09-07T10:00:00+02:00")).toBe(0);
  });

  it("returns null when either side is missing or unparseable", () => {
    expect(delayMinutes(null, "2026-09-07T10:00:00+02:00")).toBeNull();
    expect(delayMinutes("2026-09-07T10:00:00+02:00", undefined)).toBeNull();
    expect(delayMinutes("nonsense", "2026-09-07T10:00:00+02:00")).toBeNull();
    expect(delayMinutes("", "")).toBeNull();
  });
});

describe("formatClock", () => {
  it("pads to HH:MM, in Vienna whatever the browser's zone", () => {
    expect(formatClock("2026-09-07T07:05:00Z")).toBe("09:05");
    expect(formatClock("2026-12-31T23:05:00Z")).toBe("00:05");
  });

  it("returns null instead of painting NaN:NaN", () => {
    expect(formatClock(null)).toBeNull();
    expect(formatClock(undefined)).toBeNull();
    expect(formatClock("not-a-date")).toBeNull();
  });
});

describe("formatDate — PHP-style tokens", () => {
  // Monday 2026-09-07, 08:07:09 in Vienna.
  const d = new Date("2026-09-07T08:07:09+02:00");

  it("formats day and month tokens, padded and unpadded", () => {
    expect(formatDate(d, "d")).toBe("07");
    expect(formatDate(d, "j")).toBe("7");
    expect(formatDate(d, "m")).toBe("09");
    expect(formatDate(d, "n")).toBe("9");
  });

  it("formats year tokens", () => {
    expect(formatDate(d, "Y")).toBe("2026");
    expect(formatDate(d, "y")).toBe("26");
  });

  it("formats 24-hour, minute and second tokens", () => {
    expect(formatDate(d, "H")).toBe("08");
    expect(formatDate(d, "G")).toBe("8");
    expect(formatDate(d, "i")).toBe("07");
    expect(formatDate(d, "s")).toBe("09");
  });

  it("wraps 12-hour tokens correctly at midnight, noon and 13:00", () => {
    const at = (h: number): Date => new Date(Date.UTC(2026, 8, 7, h - 2));
    expect(formatDate(at(0), "h")).toBe("12");
    expect(formatDate(at(0), "g")).toBe("12");
    expect(formatDate(at(12), "h")).toBe("12");
    expect(formatDate(at(13), "h")).toBe("01");
    expect(formatDate(at(13), "g")).toBe("1");
    expect(formatDate(at(23), "g")).toBe("11");
  });

  it("takes the day from Vienna, not from the browser's zone", () => {
    // 23:30 UTC on New Year's Eve is half past midnight in Vienna.
    const newYear = new Date("2026-12-31T23:30:00Z");
    expect(formatDate(newYear, "d.m.Y H:i")).toBe("01.01.2027 00:30");
    expect(formatDate(newYear, "l j F y", "en")).toBe("Friday 1 January 27");
  });

  it("passes separators and unknown characters through untouched", () => {
    expect(formatDate(d, "d.m.Y")).toBe("07.09.2026");
    expect(formatDate(d, "H:i")).toBe("08:07");
    expect(formatDate(d, "d/m")).toBe("07/09");
  });

  it("treats a backslash as an escape for the next character", () => {
    // Without the escape, "d" would render the day number.
    expect(formatDate(d, "\\d")).toBe("d");
    expect(formatDate(d, "\\Y\\e\\a\\r: Y")).toBe("Year: 2026");
  });

  it("returns an empty string for an empty format", () => {
    expect(formatDate(d, "")).toBe("");
  });

  it("localises weekday and month names", () => {
    expect(formatDate(d, "l", "en")).toBe("Monday");
    expect(formatDate(d, "D", "en")).toBe("Mon");
    expect(formatDate(d, "F", "en")).toBe("September");
    // German is the default locale for this integration.
    expect(formatDate(d, "l", "de")).toBe("Montag");
  });
});

describe("formatTime", () => {
  it("shows an outage's times on Vienna's clock, in winter and in summer", () => {
    expect(formatTime("2026-11-12T19:45:00Z")).toBe("12.11., 20:45");
    expect(formatTime("2026-07-01T22:30:00Z")).toBe("02.07., 00:30");
    expect(formatTime("2026-07-01T22:30:00Z", "en")).toBe("02/07, 00:30");
  });

  it("leaves what it can't read as it came", () => {
    expect(formatTime(null)).toBe("");
    expect(formatTime("bis auf Weiteres")).toBe("bis auf Weiteres");
  });
});
