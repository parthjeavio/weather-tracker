export type Sky = 'clear' | 'partly' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm'

export interface Condition {
  label: string
  sky: Sky
}

/** WMO weather codes used by Open-Meteo. */
const CONDITIONS: Record<number, Condition> = {
  0: { label: 'Clear sky', sky: 'clear' },
  1: { label: 'Mainly clear', sky: 'clear' },
  2: { label: 'Partly cloudy', sky: 'partly' },
  3: { label: 'Overcast', sky: 'cloudy' },
  45: { label: 'Fog', sky: 'fog' },
  48: { label: 'Freezing fog', sky: 'fog' },
  51: { label: 'Light drizzle', sky: 'rain' },
  53: { label: 'Drizzle', sky: 'rain' },
  55: { label: 'Heavy drizzle', sky: 'rain' },
  56: { label: 'Light freezing drizzle', sky: 'rain' },
  57: { label: 'Freezing drizzle', sky: 'rain' },
  61: { label: 'Light rain', sky: 'rain' },
  63: { label: 'Rain', sky: 'rain' },
  65: { label: 'Heavy rain', sky: 'rain' },
  66: { label: 'Light freezing rain', sky: 'rain' },
  67: { label: 'Freezing rain', sky: 'rain' },
  71: { label: 'Light snow', sky: 'snow' },
  73: { label: 'Snow', sky: 'snow' },
  75: { label: 'Heavy snow', sky: 'snow' },
  77: { label: 'Snow grains', sky: 'snow' },
  80: { label: 'Light showers', sky: 'rain' },
  81: { label: 'Showers', sky: 'rain' },
  82: { label: 'Violent showers', sky: 'rain' },
  85: { label: 'Light snow showers', sky: 'snow' },
  86: { label: 'Heavy snow showers', sky: 'snow' },
  95: { label: 'Thunderstorm', sky: 'storm' },
  96: { label: 'Thunderstorm with light hail', sky: 'storm' },
  97: { label: 'Heavy thunderstorm', sky: 'storm' },
  99: { label: 'Thunderstorm with heavy hail', sky: 'storm' },
}

export function describeCode(code: number): Condition {
  return CONDITIONS[code] ?? { label: 'Conditions unknown', sky: 'cloudy' }
}
