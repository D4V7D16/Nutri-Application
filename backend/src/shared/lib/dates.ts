const MS_PER_DAY = 86_400_000;

export type Clock = () => string;

// Calendar date (YYYY-MM-DD) in the application time zone; en-CA formats dates that way.
export function createClock(timeZone: string, now: () => Date = () => new Date()): Clock {
  const formatter = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });
  return () => formatter.format(now());
}

export function daysBetween(fromIsoDate: string, toIsoDate: string): number {
  return Math.round((Date.parse(toIsoDate) - Date.parse(fromIsoDate)) / MS_PER_DAY);
}

// Calendar arithmetic in UTC so the result never shifts with the server time zone.
export function addDays(isoDate: string, days: number): string {
  return new Date(Date.parse(isoDate) + days * MS_PER_DAY).toISOString().slice(0, 10);
}
