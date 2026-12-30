// Realtime minus planned, in minutes. Returns null when either value is
// missing or when the realtime timestamp doesn't parse. Upstream occasionally
// emits equal time_real / time_planned even when no delay — we still report 0
// in that case so the caller can decide whether to label it.
export function delayMinutes(
  timePlanned: string | null | undefined,
  timeReal: string | null | undefined,
): number | null {
  if (!timePlanned || !timeReal) return null;
  const planned = Date.parse(timePlanned);
  const real = Date.parse(timeReal);
  if (!Number.isFinite(planned) || !Number.isFinite(real)) return null;
  return Math.round((real - planned) / 60_000);
}

// Every clock time and date a card shows is Vienna time, whatever zone the
// dashboard's browser sits in: a wall tablet set to UTC, or a phone abroad,
// still reads the station's clock and the operator's own times.
const TIME_ZONE = "Europe/Vienna";

// Constructing an Intl.DateTimeFormat costs far more than formatting with it.
const VIENNA_PARTS = new Intl.DateTimeFormat("en-GB", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

/** The two-digit `{year, month, day, hour, minute, second}` (the year has
 *  four) of an instant on a Vienna wall clock. */
export function viennaParts(at: number | Date): Record<string, string> {
  const parts: Record<string, string> = {};
  for (const part of VIENNA_PARTS.formatToParts(at)) parts[part.type] = part.value;
  return parts;
}

// Date and time of an ISO string in the user's language; falls back to the
// raw string on parse failure so upstream-injected oddities don't crash render.
export function formatTime(iso: string | null | undefined, lang = "de"): string {
  if (!iso) return "";
  const ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return iso;
  try {
    return new Date(ts).toLocaleString(lang === "en" ? "en-GB" : "de-AT", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      timeZone: TIME_ZONE,
    });
  } catch {
    return iso;
  }
}

// Station-signage clock chip: HH:MM. Returns
// null on missing/unparseable input so the caller can omit the chip
// instead of painting "NaN:NaN". Shared by the retro + flap header clocks.
export function formatClock(serverTime: string | null | undefined): string | null {
  if (!serverTime) return null;
  const ts = Date.parse(serverTime);
  if (!Number.isFinite(ts)) return null;
  const p = viennaParts(ts);
  return `${p["hour"]}:${p["minute"]}`;
}

// PHP-style date formatter — supports the subset of date() tokens the
// retro card header chip exposes. Locale-aware weekday / month names
// route through Intl so a user picking `l` ("Monday" in English /
// "Montag" in German) gets the right form for their HA language.
//
// Supported tokens (kept narrow on purpose — the chip is a tiny
// signage element, not a full Intl wrapper):
//   d - 01..31         j - 1..31
//   m - 01..12         n - 1..12
//   Y - 2026           y - 26
//   D - Mon..Sun       l - Monday..Sunday    (locale)
//   M - Jan..Dec       F - January..December (locale)
//   H - 00..23         G - 0..23
//   h - 01..12         g - 1..12
//   i - 00..59         s - 00..59
//   \X - literal X (escape: backslash passes the next char through)
// Any other character is emitted as-is, so separators (".", " ",
// "/", "," etc.) and literal words pass through naturally.
export function formatDate(date: Date, format: string, lang = "de"): string {
  if (!format) return "";
  const locale = lang === "en" ? "en-GB" : "de-AT";
  const name = (options: Intl.DateTimeFormatOptions): string =>
    date.toLocaleDateString(locale, { ...options, timeZone: TIME_ZONE });
  const parts = viennaParts(date);
  const padded = (part: string): string => parts[part] ?? "";
  const plain = (part: string): string => String(Number(parts[part]));
  const hour12 = (): number => ((Number(parts["hour"]) + 11) % 12) + 1;
  let result = "";
  let i = 0;
  while (i < format.length) {
    const c = format[i];
    // Backslash escape — emit the next character literally.
    if (c === "\\" && i + 1 < format.length) {
      result += format[i + 1];
      i += 2;
      continue;
    }
    switch (c) {
      case "d":
        result += padded("day");
        break;
      case "j":
        result += plain("day");
        break;
      case "D":
        result += name({ weekday: "short" });
        break;
      case "l":
        result += name({ weekday: "long" });
        break;
      case "m":
        result += padded("month");
        break;
      case "n":
        result += plain("month");
        break;
      case "M":
        result += name({ month: "short" });
        break;
      case "F":
        result += name({ month: "long" });
        break;
      case "Y":
        result += padded("year");
        break;
      case "y":
        result += padded("year").slice(-2);
        break;
      case "H":
        result += padded("hour");
        break;
      case "G":
        result += plain("hour");
        break;
      case "h":
        result += String(hour12()).padStart(2, "0");
        break;
      case "g":
        result += String(hour12());
        break;
      case "i":
        result += padded("minute");
        break;
      case "s":
        result += padded("second");
        break;
      default:
        result += c ?? "";
    }
    i++;
  }
  return result;
}

/** When an outage only announced begins, as a timestamp; null once it has
 *  begun, and for one with no start or an unreadable one: those are out now. */
export function upcomingStart(iso: string | null | undefined, now: number): number | null {
  if (!iso) return null;
  const ts = Date.parse(iso);
  return Number.isFinite(ts) && ts > now ? ts : null;
}
