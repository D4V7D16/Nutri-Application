export interface NumericRange {
  min: number
  max: number
}

export function isInRange(value: number, range: NumericRange): boolean {
  return value >= range.min && value <= range.max
}

export function hasAtMostDecimals(raw: string, decimals: number): boolean {
  return new RegExp(`^\\d+(\\.\\d{1,${decimals}})?$`).test(raw.trim())
}

// Required numeric input: present, within range and with limited decimals.
export function isValidNumberInput(raw: string, range: NumericRange, decimals = 0): boolean {
  const trimmed = raw.trim()
  const formatOk = decimals === 0 ? /^\d+$/.test(trimmed) : hasAtMostDecimals(trimmed, decimals)
  return formatOk && isInRange(Number(trimmed), range)
}

export function parseOptionalNumber(raw: string): number | null {
  return raw.trim() === '' ? null : Number(raw)
}
