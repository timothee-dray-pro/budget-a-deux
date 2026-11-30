// Dates are handled as "YYYY-MM-DD" strings: an expense belongs to a calendar
// day in Paris, whatever the server's or the phone's time zone.

const TIME_ZONE = "Europe/Paris";

export function today(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

const toUtc = (iso: string) => new Date(`${iso}T00:00:00Z`);

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = toUtc(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function addDays(iso: string, days: number): string {
  const date = toUtc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Monday of the week containing the given day. */
export function startOfWeek(iso: string): string {
  return addDays(iso, -((toUtc(iso).getUTCDay() + 6) % 7));
}

/** Days remaining before the next Monday, the current day included (1 to 7). */
export function daysLeft(iso: string): number {
  return 7 - ((toUtc(iso).getUTCDay() + 6) % 7);
}

const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...options }).format(toUtc(iso));

export function weekLabel(monday: string): string {
  const sunday = addDays(monday, 6);
  const sameMonth = monday.slice(0, 7) === sunday.slice(0, 7);
  const start = format(monday, sameMonth ? { day: "numeric" } : { day: "numeric", month: "short" });
  return `${start} – ${format(sunday, { day: "numeric", month: "short" })}`;
}

export function dayLabel(iso: string, todayIso: string): string {
  if (iso === todayIso) return "Aujourd’hui";
  if (iso === addDays(todayIso, -1)) return "Hier";
  const label = format(iso, { weekday: "long", day: "numeric", month: "long" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}
