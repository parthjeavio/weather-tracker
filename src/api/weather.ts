import { getJson } from './client'

/**
 * Temperatures are in °C and wind in km/h.
 * Times are "YYYY-MM-DDTHH:MM" on the clock of the place, with no offset.
 */
export interface TodayWeather {
  time: string
  temperature: number
  feelsLike: number
  humidity: number
  wind: number
  code: number
  isDay: boolean
  high: number
  low: number
  /** Highest chance of precipitation today, in percent. Null when not available. */
  rainChance: number | null
  sunrise: string
  sunset: string
  /** From the current hour to the end of today. */
  hours: HourWeather[]
}

export interface HourWeather {
  time: string
  temperature: number
  rainChance: number | null
  code: number
  isDay: boolean
}

interface ForecastResponse {
  current: {
    time: string
    temperature_2m: number
    apparent_temperature: number
    relative_humidity_2m: number
    wind_speed_10m: number
    weather_code: number
    is_day: number
  }
  hourly: {
    time: string[]
    temperature_2m: number[]
    precipitation_probability: (number | null)[]
    weather_code: number[]
    is_day: number[]
  }
  daily: {
    temperature_2m_max: number[]
    temperature_2m_min: number[]
    precipitation_probability_max: (number | null)[]
    sunrise: string[]
    sunset: string[]
  }
}

export async function getTodayWeather(
  place: { latitude: number; longitude: number },
  signal: AbortSignal,
): Promise<TodayWeather> {
  const { current, hourly, daily } = (await getJson(
    'https://api.open-meteo.com/v1/forecast',
    {
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      // Without this the API works in GMT, and "today" is wrong for most places.
      timezone: 'auto',
      forecast_days: '1',
      current:
        'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
      hourly: 'temperature_2m,precipitation_probability,weather_code,is_day',
      daily:
        'temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset',
    },
    signal,
  )) as ForecastResponse

  // Both are local to the place in the same format, so they compare as text.
  const currentHour = `${current.time.slice(0, 13)}:00`

  return {
    time: current.time,
    temperature: current.temperature_2m,
    feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    wind: current.wind_speed_10m,
    code: current.weather_code,
    isDay: current.is_day === 1,
    high: daily.temperature_2m_max[0]!,
    low: daily.temperature_2m_min[0]!,
    rainChance: daily.precipitation_probability_max[0] ?? null,
    sunrise: daily.sunrise[0]!,
    sunset: daily.sunset[0]!,
    hours: hourly.time
      .map((time, i) => ({
        time,
        temperature: hourly.temperature_2m[i]!,
        rainChance: hourly.precipitation_probability[i] ?? null,
        code: hourly.weather_code[i]!,
        isDay: hourly.is_day[i] === 1,
      }))
      .filter((hour) => hour.time >= currentHour),
  }
}
