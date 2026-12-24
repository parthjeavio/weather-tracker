import type { Sky } from '../lib/conditions'

const CLOUD = 'M17 47a10 10 0 0 1-1-20 15 15 0 0 1 29-3 11.5 11.5 0 0 1 2 23z'

/** Decorative: always show the condition as text beside it. */
export function WeatherIcon({ sky, isDay }: { sky: Sky; isDay: boolean }) {
  const falling = sky === 'rain' || sky === 'snow' || sky === 'storm'
  return (
    <svg className="icon" viewBox="0 0 64 64" aria-hidden="true">
      {sky === 'clear' && (isDay ? <Sun x={32} y={32} r={17} /> : <Moon />)}
      {sky === 'partly' && (isDay ? <Sun x={42} y={22} r={13} /> : <Moon small />)}
      {sky !== 'clear' && (
        <path className={falling ? 'cloud dark' : 'cloud'} d={CLOUD} transform={falling ? 'translate(0 -8)' : undefined} />
      )}
      {sky === 'rain' && <path className="drops" d="M21 45l-3 9M32 45l-3 9M43 45l-3 9" />}
      {sky === 'snow' && <path className="flakes" d="M20 47v0M32 47v0M44 47v0M26 56v0M38 56v0" />}
      {sky === 'storm' && <path className="bolt" d="M34 36l-10 13h7l-3 11 12-15h-7l4-9z" />}
      {sky === 'fog' && <path className="mist" d="M10 53h36M18 59h36" />}
    </svg>
  )
}

function Sun({ x, y, r }: { x: number; y: number; r: number }) {
  return <circle className="sun" cx={x} cy={y} r={r} />
}

function Moon({ small = false }: { small?: boolean }) {
  return (
    <path
      className="moon"
      d="M38 13a20 20 0 1 0 13 28A17 17 0 0 1 38 13z"
      transform={small ? 'translate(22 0) scale(.65)' : undefined}
    />
  )
}
