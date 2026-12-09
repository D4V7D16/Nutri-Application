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

// Noon avoids the UTC parse shifting YYYY-MM-DD to the previous day.
export function toLocalDate(isoDate: string): Date {
  return new Date(`${isoDate}T12:00:00`)
}

// Calendar days from start to end, both included; malformed ranges fall back to the given length.
export function inclusiveDayCount(startIsoDate: string, endIsoDate: string, fallback: number): number {
  const length = daysBetween(startIsoDate, endIsoDate) + 1
  return Number.isFinite(length) && length > 0 ? length : fallback
}

export function addDays(isoDate: string, days: number): string {
  const [year, month, day] = parseIsoDateParts(isoDate)
  return toIsoDate(new Date(year, month, day + days))
}
