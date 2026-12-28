import { z } from 'zod'
import { LABEL_MAX, type OptionDraft, type Visual } from './db'
import { icons } from './icons'

// SVG is left out on purpose: uploads are always converted to bitmaps.
const dataUrl = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/

const visualSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('none') }),
  z.object({ type: z.literal('icon'), name: z.string().max(60) }),
  z.object({ type: z.literal('emoji'), char: z.string().min(1).max(32) }),
  z.object({ type: z.literal('image'), data: z.string().max(5_000_000) }),
])

const fileSchema = z.object({
  app: z.literal('random-generator'),
  version: z.literal(1),
  options: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(LABEL_MAX),
        color: z.string().regex(/^#[0-9a-f]{6}$/i),
        visual: visualSchema,
      }),
    )
    .min(1)
    .max(1000),
})

type FileVisual = z.infer<typeof visualSchema>

async function toDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${blob.type};base64,${btoa(binary)}`
}

function fromDataUrl(data: string): Blob {
  const match = dataUrl.exec(data)
  if (!match) throw new Error('Unsupported image data')
  return new Blob([Uint8Array.from(atob(match[2]!), (char) => char.charCodeAt(0))], { type: match[1] })
}

function restoreVisual(visual: FileVisual): Visual {
  if (visual.type === 'image') return { type: 'image', id: crypto.randomUUID(), blob: fromDataUrl(visual.data) }
  // A file from a newer version may use icons this one does not have.
  if (visual.type === 'icon' && !icons.has(visual.name)) return { type: 'none' }
  return visual
}

export async function serializeOptions(options: OptionDraft[]): Promise<string> {
  const entries = await Promise.all(
    options.map(async ({ label, color, visual }) => ({
      label,
      color,
      visual: visual.type === 'image' ? { type: 'image', data: await toDataUrl(visual.blob) } : visual,
    })),
  )
  return JSON.stringify({ app: 'random-generator', version: 1, options: entries }, null, 2)
}

/** Throws when the text is not a valid export. */
export function parseOptions(text: string): OptionDraft[] {
  const { options } = fileSchema.parse(JSON.parse(text))
  return options.map(({ label, color, visual }) => ({ label, color, visual: restoreVisual(visual) }))
}
