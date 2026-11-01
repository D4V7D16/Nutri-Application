const MS_PER_DAY = 86_400_000

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function parseIsoDateParts(isoDate: string): [number, number, number] {
  const [year, month, day] = isoDate.split('-').map(Number)
  return [year, month - 1, day]
}

// Local calendar date as YYYY-MM-DD, the format used by <input type="date">.
export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function todayIsoDate(): string {
  return toIsoDate(new Date())
}

// Whole calendar days between two YYYY-MM-DD dates; UTC avoids daylight-saving drift.
export function daysBetween(fromIsoDate: string, toIsoDateValue: string): number {
  return Math.round((Date.UTC(...parseIsoDateParts(toIsoDateValue)) - Date.UTC(...parseIsoDateParts(fromIsoDate))) / MS_PER_DAY)
}

export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = parseIsoDateParts(isoDate)
  return toIsoDate(new Date(year, month, day + days))
}

export function daysAgoTimestamp(days: number): string {
  return new Date(Date.now() - days * MS_PER_DAY).toISOString()
}

// 1-based day counter since a timestamp, so the first day of membership is day 1.
export function dayNumberSince(timestamp: string, today: string = todayIsoDate()): number {
  return Math.max(1, daysBetween(toIsoDate(new Date(timestamp)), today) + 1)
}
