import { getJson } from './client'

export interface Place {
  id: number
  name: string
  /** Region and country, such as "Illinois, United States". Can be empty. */
  area: string
  latitude: number
  longitude: number
}

interface ApiPlace {
  id: number
  name: string
  latitude: number
  longitude: number
  // Open-Meteo leaves out fields that are empty.
  admin1?: string
  admin2?: string
  country?: string
  country_code?: string
}

const MAX_PLACES = 10

/** Short country names people type that differ from the ISO code. */
const COUNTRY_ALIASES: Record<string, string> = { usa: 'us', uk: 'gb', uae: 'ae' }

/**
 * Open-Meteo reads "London UK" as one name and finds nothing. When that
 * happens, the last words are tried as the region or country instead.
 */
export async function searchPlaces(query: string, signal: AbortSignal): Promise<Place[]> {
  const exact = await fetchPlaces(query, MAX_PLACES, signal)
  if (exact.length > 0) return exact.map(toPlace)

  const words = query.split(/[\s,]+/).filter(Boolean)
  const shortest = Math.max(1, words.length - 3)
  for (let split = words.length - 1; split >= shortest; split--) {
    const name = words.slice(0, split).join(' ')
    const area = words.slice(split)
    const candidates = await fetchPlaces(name, 100, signal)
    if (candidates.length === 0) continue

    const matches = candidates.filter((place) => isInArea(place, area))
    if (matches.length > 0) return matches.slice(0, MAX_PLACES).map(toPlace)

    // The API knows some region codes that its results leave out, such as "TX".
    const byCode = await fetchPlaces(`${name}, ${area.join(' ')}`, MAX_PLACES, signal)
    if (byCode.length > 0) return byCode.map(toPlace)
  }
  return []
}

async function fetchPlaces(name: string, count: number, signal: AbortSignal): Promise<ApiPlace[]> {
  const data = (await getJson(
    'https://geocoding-api.open-meteo.com/v1/search',
    { name, count: String(count), language: 'en' },
    signal,
  )) as { results?: ApiPlace[] }
  // `results` is missing when nothing matches.
  return data.results ?? []
}

function isInArea(place: ApiPlace, area: string[]): boolean {
  const code = place.country_code?.toLowerCase()
  const areaWords = [place.admin1, place.admin2, place.country].flatMap((part) =>
    part ? plain(part).split(/[\s,]+/) : [],
  )
  return area.map(plain).every(
    (word) => (COUNTRY_ALIASES[word] ?? word) === code || areaWords.some((w) => w.startsWith(word)),
  )
}

/** Lower case, without accents. */
function plain(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function toPlace(r: ApiPlace): Place {
  return {
    id: r.id,
    name: r.name,
    area: [...new Set([r.admin2, r.admin1, r.country])]
      .filter((part) => part && part !== r.name)
      .join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }
}
