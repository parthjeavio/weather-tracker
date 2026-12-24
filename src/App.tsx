import { useEffect, useRef, useState } from 'react'
import type { Place } from './api/places'
import { getTodayWeather, type TodayWeather } from './api/weather'
import { PlaceSearch } from './components/PlaceSearch'
import { TodayView } from './components/TodayView'
import { describeCode } from './lib/conditions'
import type { Unit } from './lib/format'

type View =
  | { status: 'empty' }
  | { status: 'loading'; place: Place }
  | { status: 'failed'; place: Place }
  | { status: 'loaded'; place: Place; weather: TodayWeather }

const UNITS: Unit[] = ['C', 'F']

export function App() {
  const [view, setView] = useState<View>({ status: 'empty' })
  const [unit, setUnit] = useState<Unit>('C')
  const request = useRef<AbortController>(undefined)

  useEffect(() => () => request.current?.abort(), [])

  async function load(place: Place) {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    setView({ status: 'loading', place })
    try {
      const weather = await getTodayWeather(place, controller.signal)
      if (!controller.signal.aborted) setView({ status: 'loaded', place, weather })
    } catch {
      if (!controller.signal.aborted) setView({ status: 'failed', place })
    }
  }

  const loaded = view.status === 'loaded' ? view.weather : null

  return (
    <div
      className="app"
      data-sky={loaded ? describeCode(loaded.code).sky : 'clear'}
      data-time={loaded && !loaded.isDay ? 'night' : 'day'}
    >
      <main>
        <div className="bar">
          <h1>Weather Tracker</h1>
          <div className="units" role="group" aria-label="Temperature unit">
            {UNITS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={unit === option}
                aria-label={option === 'C' ? 'Celsius' : 'Fahrenheit'}
                onClick={() => setUnit(option)}
              >
                °{option}
              </button>
            ))}
          </div>
        </div>

        <PlaceSearch onSelect={(place) => void load(place)} />

        <div role="status">
          {view.status === 'empty' && (
            <p className="message">Pick a place to see its weather for the rest of today.</p>
          )}
          {view.status === 'loading' && (
            <p className="message">Getting today’s weather for {view.place.name}…</p>
          )}
          {view.status === 'loaded' && (
            <p className="sr-only">Showing today’s weather for {view.place.name}.</p>
          )}
          {view.status === 'failed' && (
            <p className="message">
              The weather for {view.place.name} didn’t load. Check your connection.
            </p>
          )}
        </div>
        {view.status === 'failed' && (
          <button type="button" className="retry" onClick={() => void load(view.place)}>
            Try again
          </button>
        )}
        {view.status === 'loaded' && (
          <TodayView place={view.place} weather={view.weather} unit={unit} />
        )}
      </main>
    </div>
  )
}
