import type { Place } from '../api/places'
import type { TodayWeather } from '../api/weather'
import { describeCode } from '../lib/conditions'
import { formatChance, formatDay, formatTemperature, formatTime, type Unit } from '../lib/format'
import { WeatherIcon } from './WeatherIcon'

interface Props {
  place: Place
  weather: TodayWeather
  unit: Unit
}

export function TodayView({ place, weather, unit }: Props) {
  const condition = describeCode(weather.code)
  const temperature = (celsius: number) => formatTemperature(celsius, unit)

  return (
    <article>
      <header className="now">
        <div>
          <h2>{place.name}</h2>
          {place.area && <p>{place.area}</p>}
          <p className="temperature">
            {temperature(weather.temperature)}
            <span>{unit}</span>
          </p>
          <p className="condition">{condition.label}</p>
          <p>
            High {temperature(weather.high)}, low {temperature(weather.low)}. Feels like{' '}
            {temperature(weather.feelsLike)}.
          </p>
        </div>
        <WeatherIcon sky={condition.sky} isDay={weather.isDay} />
      </header>

      <dl className="facts">
        <Fact name="Chance of rain or snow" value={formatChance(weather.rainChance)} />
        <Fact name="Wind" value={`${Math.round(weather.wind)} km/h`} />
        <Fact name="Humidity" value={`${weather.humidity}%`} />
        <Fact name="Sunrise" value={formatTime(weather.sunrise)} />
        <Fact name="Sunset" value={formatTime(weather.sunset)} />
      </dl>

      <section aria-labelledby="hours-title">
        <h3 id="hours-title">Rest of today</h3>
        <ol className="hours" tabIndex={0} aria-labelledby="hours-title">
          {weather.hours.map((hour, i) => {
            // The first card is the current hour, so it matches the figures at the top.
            const { temperature: degrees, code, isDay } = i === 0 ? weather : hour
            const { label, sky } = describeCode(code)
            return (
              <li key={hour.time}>
                <span>{i === 0 ? 'Now' : formatTime(hour.time)}</span>
                <WeatherIcon sky={sky} isDay={isDay} />
                <strong>{temperature(degrees)}</strong>
                <span className="hour-condition">{label}</span>
                <span>
                  {formatChance(hour.rainChance)}
                  <span className="sr-only"> chance of rain or snow</span>
                </span>
              </li>
            )
          })}
        </ol>
        <p className="note">The percentage is the chance of rain or snow in that hour.</p>
      </section>

      <p className="note">
        {formatDay(weather.time)}, {formatTime(weather.time)} local time.{' '}
        <a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>
      </p>
    </article>
  )
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  )
}
