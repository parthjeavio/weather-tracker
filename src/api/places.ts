import { getJson } from './client'

export interface Place {
  id: number
  name: string
  /** Region and country, such as "Illinois, United States". Can be empty. */
  area: string
  latitude: number
  longitude: number
}

interface SearchResponse {
  // Open-Meteo leaves out fields that are empty, including `results` itself.
  results?: {
    id: number
    name: string
    latitude: number
    longitude: number
    admin1?: string
    admin2?: string
    country?: string
  }[]
}

export async function searchPlaces(query: string, signal: AbortSignal): Promise<Place[]> {
  const data = (await getJson(
    'https://geocoding-api.open-meteo.com/v1/search',
    { name: query, count: '10', language: 'en' },
    signal,
  )) as SearchResponse

  return (data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    area: [...new Set([r.admin2, r.admin1, r.country])].filter((part) => part && part !== r.name).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
  }))
}
