# weather-tracker

Web app: search for a place, pick the right match, see today's weather there.

## Scope

In the first version:
- Place search with a list of matches. Show region and country, because many places share a name.
- Today's weather for the chosen place: current conditions, high and low, chance of rain, and the remaining hours of today.
- °C/°F switch. Usable on a phone.

Not in the first version: multi-day forecast, accounts, saved places, maps, alerts. Ask before adding any of these.

## Stack

- React + TypeScript (strict) + Vite. Vitest for tests.
- Static site on GitHub Pages. No backend. Vite `base` must be `/weather-tracker/` there.
- Use `fetch` and React state. Ask before adding a runtime dependency.

## Commands

- `npm run dev`: local server
- `npm run build`: type check and production build
- `npm run preview`: serve the production build
- `npm test -- --run`: all tests once
- `npm test -- --run src/api/weather.test.ts`: one file

Before calling a change done, run the build and the tests for what you changed.

## Structure

- `src/api/`: the only place that calls Open-Meteo. Converts responses to our own types.
- `src/components/`: UI. Never calls `fetch` directly.
- `src/lib/`: pure helpers, such as weather code to label and icon.
- `.github/workflows/site.yml`: tests every pull request, publishes `main` to GitHub Pages.

## Weather data: Open-Meteo

This app is non-commercial, which the free tier requires: no ads, no subscriptions. Limits are 600 calls a minute, 5,000 an hour and 10,000 a day. If the app ever becomes commercial, it needs a paid plan with an API key, which must not ship in browser code.

- Search: `https://geocoding-api.open-meteo.com/v1/search?name=…&count=10`
- Weather: `https://api.open-meteo.com/v1/forecast?latitude=…&longitude=…&timezone=auto&forecast_days=1` plus `current`, `hourly` and `daily` variable lists
- Docs: https://open-meteo.com/en/docs and https://open-meteo.com/en/docs/geocoding-api

Easy to get wrong:
- Always send `timezone=auto`. The default is GMT, which gives the wrong "today" for most places.
- Returned times are local to the place and carry no offset. Do not pass them to `new Date()` as if they were the visitor's time.
- Search needs at least 2 characters, and 2 match exact names only. Search from 3 while typing (2 on Enter, for names such as 東京), debounce by about 300 ms, and cancel stale requests.
- The API reads "London UK" as one name and finds nothing. `searchPlaces` then retries with the last words as the region or country.
- Treat a missing `results` field as "no matches". Empty fields such as `admin1` are omitted.
- Errors are HTTP 400 with `{"error": true, "reason": "…"}`.
- `weather_code` is a WMO code. Give unknown codes a neutral fallback.
- Show a "Weather data by Open-Meteo.com" link to https://open-meteo.com/ next to the weather. The licence requires it.

## Rules

- This repository is public. Never commit API keys, tokens or `.env` files.
- Every screen that loads data handles loading, no matches, and failure with a retry.
- Tests mock the network. Never call the live API from a test.
- Search and results work by keyboard. Icons have text labels.
- If a request is ambiguous, ask before coding.
- Work on a branch and open a pull request. Do not push to `main`.
