import { expect, test, vi } from 'vitest'
import { forecast } from '../fixtures'
import { getTodayWeather } from './weather'

test("asks for today on the place's own clock and keeps only the hours left", async () => {
  const fetchMock = vi.fn(async (_url: string) => Response.json(forecast))
  vi.stubGlobal('fetch', fetchMock)
  const weather = await getTodayWeather({ latitude: 39.8, longitude: -89.64 }, new AbortController().signal)

  const params = new URL(fetchMock.mock.calls[0]![0]).searchParams
  expect(params.get('timezone')).toBe('auto')
  expect(params.get('forecast_days')).toBe('1')

  expect(weather).toMatchObject({ temperature: 20, high: 23.4, low: -0.2, rainChance: 70, isDay: true })
  expect(weather.hours).toHaveLength(10)
  expect(weather.hours[0]!.time).toBe('2026-01-31T14:00')
  expect(weather.hours.at(-1)).toMatchObject({ time: '2026-01-31T23:00', rainChance: null, isDay: false })
})
