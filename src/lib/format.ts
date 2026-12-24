export type Unit = 'C' | 'F'

export function formatTemperature(celsius: number, unit: Unit): string {
  const rounded = Math.round(unit === 'F' ? (celsius * 9) / 5 + 32 : celsius)
  // `|| 0` turns -0 into 0.
  return `${rounded || 0}°`
}

export function formatChance(percent: number | null): string {
  return percent === null ? 'n/a' : `${percent}%`
}

/**
 * Formats a place's local time ("2026-01-31T14:30") for the visitor's locale.
 * The time has no offset, so it is read and printed as UTC to keep the
 * visitor's own time zone out of it.
 */
export function formatTime(localTime: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { timeStyle: 'short', timeZone: 'UTC' }).format(
    new Date(`${localTime}Z`),
  )
}

export function formatDay(localTime: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(`${localTime}Z`))
}
