import { expect, test } from 'vitest'
import { palette, readableOn, suggestColor } from './color'

test('suggests unused palette colors first, then the least used', () => {
  expect(suggestColor([])).toBe(palette[0])
  expect(suggestColor([palette[0]!.toUpperCase()])).toBe(palette[1])
  expect(suggestColor([...palette, palette[0]!])).toBe(palette[1])
})

test('picks readable text colors', () => {
  expect(readableOn('#ffffff')).toBe('#10302b')
  expect(readableOn('#000000')).toBe('#ffffff')
})
