import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from './App'
import { forecast, springfields } from './fixtures'

afterEach(cleanup)

/** Answers each request with the next handler for its host; the last one repeats. */
function mockApi(search: (() => Response)[], weather: (() => Response)[] = []) {
  const fetchMock = vi.fn(async (url: string) => {
    const queue = url.includes('geocoding-api') ? search : weather
    return (queue.length > 1 ? queue.shift()! : queue[0]!)()
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const found = () => Response.json(springfields)
const sunny = () => Response.json(forecast)
const down = () => new Response('', { status: 503 })

test('finds a place by keyboard, shows its weather and switches units', async () => {
  const fetchMock = mockApi([found], [sunny])
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByRole('combobox'), 'Springfield')
  expect(await screen.findAllByRole('option')).toHaveLength(2)
  expect(fetchMock).toHaveBeenCalledTimes(1)

  await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
  expect(await screen.findByRole('heading', { name: 'Springfield' })).toBeTruthy()
  expect(fetchMock.mock.calls[1]![0]).toContain('latitude=37.21')
  expect(screen.queryByRole('listbox')).toBeNull()
  // Once at the top and once in the first hour.
  expect(screen.getAllByText('Light rain')).toHaveLength(2)
  expect(screen.getByText(/High 23°, low 0°/)).toBeTruthy()
  expect(screen.getByRole('link', { name: /Open-Meteo/ }).getAttribute('href')).toBe('https://open-meteo.com/')

  await user.click(screen.getByRole('button', { name: 'Fahrenheit' }))
  expect(screen.getByText(/High 74°, low 32°/)).toBeTruthy()
  expect(fetchMock).toHaveBeenCalledTimes(2)
})

test('says when nothing matches', async () => {
  mockApi([() => Response.json({})])
  render(<App />)
  await userEvent.type(screen.getByRole('combobox'), 'zzqqxx')
  expect(await screen.findByText(/No places match “zzqqxx”/)).toBeTruthy()
})

test('recovers from a failed search and a failed forecast', async () => {
  mockApi([down, found], [down, sunny])
  const user = userEvent.setup()
  render(<App />)

  await user.type(screen.getByRole('combobox'), 'Springfield')
  await user.click(await screen.findByRole('button', { name: 'Search again' }))
  await user.click((await screen.findAllByRole('option'))[0]!)

  await user.click(await screen.findByRole('button', { name: 'Try again' }))
  expect(await screen.findByText(/High 23°/)).toBeTruthy()
})

test('searches two characters only on Enter', async () => {
  const fetchMock = mockApi([found])
  const user = userEvent.setup()
  render(<App />)
  await user.type(screen.getByRole('combobox'), '東京')
  await new Promise((resolve) => setTimeout(resolve, 400))
  expect(fetchMock).not.toHaveBeenCalled()
  await user.keyboard('{Enter}')
  expect(await screen.findAllByRole('option')).toHaveLength(2)
})
