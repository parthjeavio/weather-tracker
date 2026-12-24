import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { searchPlaces, type Place } from '../api/places'

const DEBOUNCE_MS = 300
const MIN_LENGTH = 3

type Results =
  | { status: 'closed' }
  | { status: 'loading' }
  | { status: 'failed'; query: string }
  | { status: 'loaded'; query: string; places: Place[] }

export function PlaceSearch({ onSelect }: { onSelect: (place: Place) => void }) {
  const [text, setText] = useState('')
  const [results, setResults] = useState<Results>({ status: 'closed' })
  const [active, setActive] = useState(-1)
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const request = useRef<AbortController>(undefined)

  function cancel() {
    window.clearTimeout(timer.current)
    request.current?.abort()
  }

  useEffect(() => cancel, [])

  async function search(query: string) {
    cancel()
    const controller = new AbortController()
    request.current = controller
    setActive(-1)
    setResults({ status: 'loading' })
    try {
      const places = await searchPlaces(query, controller.signal)
      if (!controller.signal.aborted) setResults({ status: 'loaded', query, places })
    } catch {
      if (!controller.signal.aborted) setResults({ status: 'failed', query })
    }
  }

  function close() {
    cancel()
    setActive(-1)
    setResults({ status: 'closed' })
  }

  function handleChange(value: string) {
    setText(value)
    close()
    const query = value.trim()
    if (query.length >= MIN_LENGTH) {
      timer.current = window.setTimeout(() => void search(query), DEBOUNCE_MS)
    }
  }

  function select(place: Place) {
    close()
    setText(place.name)
    onSelect(place)
  }

  const places = results.status === 'loaded' ? results.places : []

  function handleKeyDown(event: KeyboardEvent) {
    // Enter and arrows belong to the input method while it composes a character.
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Escape') {
      close()
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const place = places[active]
      const query = text.trim()
      if (place) select(place)
      // Two characters are enough for an exact match, such as 東京.
      else if (query.length >= 2) void search(query)
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && places.length > 0) {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      const next = active === -1 && step === -1 ? places.length - 1 : active + step
      setActive((next + places.length) % places.length)
    }
  }

  useEffect(() => {
    if (active >= 0) document.getElementById(`place-${active}`)?.scrollIntoView?.({ block: 'nearest' })
  }, [active])

  return (
    <div
      className="search"
      role="search"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close()
      }}
    >
      <label htmlFor="place">Search for a place</label>
      <input
        ref={input}
        id="place"
        type="text"
        role="combobox"
        aria-expanded={places.length > 0}
        aria-controls="places"
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `place-${active}` : undefined}
        autoComplete="off"
        spellCheck={false}
        placeholder="City, town or postcode"
        value={text}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {results.status !== 'closed' && (
        <div className="panel">
          {places.length > 0 && (
            <ul id="places" role="listbox" aria-label="Matching places">
              {places.map((place, i) => (
                <li
                  key={place.id}
                  id={`place-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // Keeps focus in the input, so that blur does not close the list first.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => select(place)}
                >
                  <strong>{place.name}</strong>
                  {place.area && <span>{place.area}</span>}
                </li>
              ))}
            </ul>
          )}
          <div role="status">
            {results.status === 'loading' && <p>Searching…</p>}
            {results.status === 'loaded' && places.length === 0 && (
              <p>No places match “{results.query}”. Check the spelling or try a nearby town.</p>
            )}
            {results.status === 'loaded' && places.length > 0 && (
              <p className="sr-only">{places.length} matching places. Use the arrow keys to choose.</p>
            )}
            {results.status === 'failed' && <p>The search didn’t go through. Check your connection.</p>}
          </div>
          {results.status === 'failed' && (
            <button
              type="button"
              onClick={() => {
                input.current?.focus()
                void search(results.query)
              }}
            >
              Search again
            </button>
          )}
        </div>
      )}
    </div>
  )
}
