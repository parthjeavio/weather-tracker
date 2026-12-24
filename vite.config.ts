import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // GitHub Pages serves the site from a folder named after the repository.
  base: '/weather-tracker/',
  plugins: [react()],
  test: { environment: 'jsdom', restoreMocks: true, unstubGlobals: true },
})
