import { expect, test, vi } from 'vitest'
import { springfields } from '../fixtures'
import { searchPlaces } from './places'

const signal = new AbortController().signal

function respond(body: unknown, status = 200) {
  const fetchMock = vi.fn(async (_url: string) => Response.json(body, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

test('tells places with the same name apart by area', async () => {
  const fetchMock = respond(springfields)
  const places = await searchPlaces('São & Co', signal)
  expect(places.map((p) => p.area)).toEqual([
    'Sangamon, Illinois, United States',
    'Missouri, United States',
  ])
  expect(new URL(fetchMock.mock.calls[0]![0]).searchParams.get('name')).toBe('São & Co')
})

test('leaves repeated and missing names out of the area', async () => {
  respond({ results: [{ id: 3, name: 'Singapore', latitude: 1, longitude: 103, country: 'Singapore' }] })
  expect((await searchPlaces('Singapore', signal))[0]!.area).toBe('')
})

test('treats a response without results as no matches', async () => {
  respond({ generationtime_ms: 0.1 })
  expect(await searchPlaces('zzqqxx', signal)).toEqual([])
})

test('rejects with the reason the API gives', async () => {
  respond({ error: true, reason: 'Bad count' }, 400)
  await expect(searchPlaces('Pune', signal)).rejects.toThrow('Bad count')
})

/** Knows some exact queries and, like the real API, finds nothing for the rest. */
function knowOnly(known: Record<string, unknown>) {
  const fetchMock = vi.fn(async (url: string) =>
    Response.json(known[new URL(url).searchParams.get('name')!] ?? {}),
  )
  vi.stubGlobal('fetch', fetchMock)
}

test.each(['Springfield Missouri', 'Springfield Missouri USA', 'springfield, miss', 'Springfield  missouri united states'])(
  'reads the last words of "%s" as the area',
  async (query) => {
    knowOnly({ Springfield: springfields, springfield: springfields })
    expect((await searchPlaces(query, signal)).map((p) => p.id)).toEqual([2])
  },
)

test('asks the API about region codes it does not return', async () => {
  knowOnly({ Springfield: springfields, 'Springfield, IL': { results: [springfields.results[0]] } })
  expect((await searchPlaces('Springfield IL', signal)).map((p) => p.id)).toEqual([1])
})

test('finds nothing when the area does not fit the name', async () => {
  knowOnly({ Springfield: springfields })
  expect(await searchPlaces('Springfield Gujarat', signal)).toEqual([])
})
