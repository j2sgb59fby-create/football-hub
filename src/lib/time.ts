// Zeit-Hilfsfunktionen – alle Anzeigen in deutscher Zeit (Europe/Berlin).

export const TZ = "Europe/Berlin";

/** Liefert das Datum (YYYY-MM-DD) in Berliner Zeit. */
const DATE_KEY_FMT = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const OFFSET_FMT = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ,
  hour12: false,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function berlinDateKey(date: Date = new Date()): string {
  const parts = DATE_KEY_FMT.formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Offset von Berlin gegenüber UTC in Minuten zu einem Zeitpunkt. */
function berlinOffsetMinutes(utcMs: number): number {
  const parts = OFFSET_FMT.formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const hour = get("hour") % 24;
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), hour, get("minute"));
  return Math.round((asUtc - utcMs) / 60000);
}

/** Wandelt eine Berliner Ortszeit in einen UTC-Zeitstempel um. */
export function berlinToUtc(dateKey: string, hh: number, mm: number): Date {
  const [y, m, d] = dateKey.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const offset = berlinOffsetMinutes(guess - 60 * 60000);
  const result = guess - offset * 60000;
  const check = berlinOffsetMinutes(result);
  return new Date(guess - check * 60000);
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function isValidDateKey(s: string | undefined | null): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "2-digit", month: "2-digit" }): string {
  return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, ...opts }).format(new Date(iso));
}

export function formatDateKey(key: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }): string {
  // Mittag verwenden, damit Zeitzonen das Datum nicht verschieben
  return new Intl.DateTimeFormat("de-DE", { timeZone: TZ, ...opts }).format(new Date(`${key}T12:00:00Z`));
}

export function relativeDayLabel(key: string, today: string = berlinDateKey()): string {
  if (key === today) return "Heute";
  if (key === addDays(today, -1)) return "Gestern";
  if (key === addDays(today, 1)) return "Morgen";
  return formatDateKey(key, { weekday: "short", day: "2-digit", month: "2-digit" });
}

export function age(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let a = now.getUTCFullYear() - dob.getUTCFullYear();
  const m = now.getUTCMonth() - dob.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < dob.getUTCDate())) a--;
  return a;
}
