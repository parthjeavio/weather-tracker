/** Sample Open-Meteo responses for tests. */

export const springfields = {
  results: [
    { id: 1, name: 'Springfield', latitude: 39.8, longitude: -89.64, admin1: 'Illinois', admin2: 'Sangamon', country: 'United States', country_code: 'US' },
    { id: 2, name: 'Springfield', latitude: 37.21, longitude: -93.3, admin1: 'Missouri', country: 'United States', country_code: 'US' },
  ],
}

const hours = Array.from({ length: 24 }, (_, h) => h)

export const forecast = {
  current: {
    time: '2026-01-31T14:45',
    temperature_2m: 20,
    apparent_temperature: 18.6,
    relative_humidity_2m: 55,
    wind_speed_10m: 12.4,
    weather_code: 61,
    is_day: 1,
  },
  hourly: {
    time: hours.map((h) => `2026-01-31T${String(h).padStart(2, '0')}:00`),
    temperature_2m: hours.map((h) => h),
    precipitation_probability: hours.map((h) => (h === 23 ? null : h)),
    weather_code: hours.map(() => 3),
    is_day: hours.map((h) => (h >= 7 && h < 18 ? 1 : 0)),
  },
  daily: {
    temperature_2m_max: [23.4],
    temperature_2m_min: [-0.2],
    precipitation_probability_max: [70],
    sunrise: ['2026-01-31T07:05'],
    sunset: ['2026-01-31T17:20'],
  },
}
