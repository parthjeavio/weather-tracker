import { expect, test } from 'vitest'
import { describeCode } from './conditions'
import { formatChance, formatDay, formatTemperature, formatTime } from './format'

test('converts and rounds temperatures', () => {
  expect(formatTemperature(20, 'C')).toBe('20°')
  expect(formatTemperature(20, 'F')).toBe('68°')
  expect(formatTemperature(-0.2, 'C')).toBe('0°')
  expect(formatTemperature(-40, 'F')).toBe('-40°')
})

test("prints the place's time as given", () => {
  expect(formatTime('2026-01-31T23:30', 'en-GB')).toBe('23:30')
  expect(formatDay('2026-01-31T23:30', 'en-GB')).toContain('31 January')
})

test('handles missing chances and unknown codes', () => {
  expect(formatChance(0)).toBe('0%')
  expect(formatChance(null)).toBe('n/a')
  expect(describeCode(95).sky).toBe('storm')
  expect(describeCode(1234).label).toBe('Conditions unknown')
})
