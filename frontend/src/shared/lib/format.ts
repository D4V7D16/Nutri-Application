import { APP_LOCALE } from '@/shared/config/app'

export function formatNumber(value: number): string {
  return value.toLocaleString(APP_LOCALE)
}

export function formatDecimal(value: number, fractionDigits = 1): string {
  return value.toLocaleString(APP_LOCALE, { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits })
}

export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat(APP_LOCALE, { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat(APP_LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}
