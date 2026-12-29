import { expect, test } from 'vitest'
import { segmentAtPointer, targetRotation } from './wheel'

test('the wheel always stops on the drawn segment', () => {
  for (const count of [1, 2, 3, 7, 24, 100, 500]) {
    for (let index = 0; index < count; index++) {
      for (const from of [0, 123.4, 98_765.4]) {
        for (const offset of [0, 0.5, 0.999]) {
          const rotation = targetRotation(from, index, count, 5, offset)
          expect(segmentAtPointer(rotation, count)).toBe(index)
          expect(rotation - from).toBeGreaterThanOrEqual(5 * 360)
          expect(rotation - from).toBeLessThan(6 * 360)
        }
      }
    }
  }
})
