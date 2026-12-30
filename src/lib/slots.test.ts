import { expect, test } from 'vitest'
import { buildStrip, reelOffset, ROWS, stoppedRows } from './slots'

test('strips start with the visible tiles and stop on the winner', () => {
  for (const count of [1, 2, 3, 500]) {
    const options = Array.from({ length: count }, (_, i) => i)
    for (let run = 0; run < 200; run++) {
      const winner = run % count
      const visible = [0, 1, 2].map((i) => (i + run) % count)
      const strip = buildStrip(visible, options, winner, 25)
      expect(strip).toHaveLength(25)
      expect(strip.every((tile) => options.includes(tile))).toBe(true)
      expect(strip.slice(-ROWS)).toEqual(visible)
      const [above, middle, below] = stoppedRows(strip)
      expect(middle).toBe(winner)
      if (count > 1) {
        expect(above).not.toBe(winner)
        expect(below).not.toBe(winner)
      }
    }
  }
})

test('reels run from the first to the last position without leaving the strip', () => {
  expect(reelOffset(0, 25)).toBe(25 - ROWS)
  expect(reelOffset(1, 25)).toBe(1)
  for (let progress = 0; progress <= 1; progress += 0.001) {
    const offset = reelOffset(progress, 25)
    expect(offset).toBeGreaterThanOrEqual(0)
    expect(offset).toBeLessThanOrEqual(25 - ROWS)
  }
})
