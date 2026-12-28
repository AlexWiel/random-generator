import { expect, test } from 'vitest'
import { randomIndex } from './random'

test('draws every index about equally often', () => {
  const draws = 60_000
  const counts = new Array<number>(6).fill(0)
  for (let i = 0; i < draws; i++) counts[randomIndex(6)]!++
  // Chi-square with 5 degrees of freedom; 35 is exceeded by chance about once in a million runs.
  const expected = draws / 6
  const chiSquare = counts.reduce((sum, count) => sum + (count - expected) ** 2 / expected, 0)
  expect(chiSquare).toBeLessThan(35)
})

test('handles the smallest range and rejects empty ones', () => {
  expect(randomIndex(1)).toBe(0)
  expect(() => randomIndex(0)).toThrow(RangeError)
})
