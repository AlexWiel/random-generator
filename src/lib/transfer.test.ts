import { expect, test } from 'vitest'
import type { OptionDraft } from './db'
import { parseOptions, serializeOptions } from './transfer'

const bytes = Uint8Array.from({ length: 70_000 }, (_, i) => i % 256)
const options: OptionDraft[] = [
  { label: 'Grüße 🎉', color: '#f2542d', visual: { type: 'none' } },
  { label: 'Icon', color: '#f5c21b', visual: { type: 'icon', name: 'Pizza' } },
  { label: 'Emoji', color: '#2a9d8f', visual: { type: 'emoji', char: '🏖️' } },
  { label: 'Image', color: '#3a6ea5', visual: { type: 'image', id: 'a', blob: new Blob([bytes], { type: 'image/webp' }) } },
]

test('export and import preserve all options including images', async () => {
  const restored = parseOptions(await serializeOptions(options))
  expect(restored.slice(0, 3)).toEqual(options.slice(0, 3))
  const { label, visual } = restored[3]!
  expect(label).toBe('Image')
  if (visual.type !== 'image') throw new Error('expected an image')
  expect(visual.blob.type).toBe('image/webp')
  expect(new Uint8Array(await visual.blob.arrayBuffer())).toEqual(bytes)
})

const file = (option: object) => JSON.stringify({ app: 'random-generator', version: 1, options: [option] })

test('rejects invalid files', () => {
  const valid = { label: 'A', color: '#ffffff', visual: { type: 'none' } }
  expect(parseOptions(file(valid))).toHaveLength(1)
  expect(() => parseOptions('not json')).toThrow()
  expect(() => parseOptions('{"options":[]}')).toThrow()
  expect(() => parseOptions(file({ ...valid, label: ' ' }))).toThrow()
  expect(() => parseOptions(file({ ...valid, color: 'red' }))).toThrow()
  expect(() =>
    parseOptions(file({ ...valid, visual: { type: 'image', data: 'data:image/svg+xml;base64,PHN2Zy8+' } })),
  ).toThrow()
})

test('drops unknown icons but keeps the option', () => {
  const [option] = parseOptions(file({ label: 'A', color: '#ffffff', visual: { type: 'icon', name: 'Unknown' } }))
  expect(option?.visual).toEqual({ type: 'none' })
})
