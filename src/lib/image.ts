import type { Visual } from './db'

const MAX_SIZE = 512
export const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export class ImageError extends Error {
  constructor(public key: 'imageType' | 'imageBroken') {
    super(key)
  }
}

/** Scales an uploaded file down to at most 512 px so storage and exports stay small. */
export async function resizeImage(file: File): Promise<Blob> {
  if (!imageTypes.includes(file.type)) throw new ImageError('imageType')
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new ImageError('imageBroken')
  })
  const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  // Browsers without WebP encoding fall back to PNG here.
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85))
  if (!blob) throw new ImageError('imageBroken')
  return blob
}

const urls = new Map<string, string>()

/**
 * Stable object URL per image. IndexedDB returns new Blob objects on every read, so URLs are
 * cached by image id to avoid flicker. The small images are released when the page closes.
 */
export function imageUrl({ id, blob }: Extract<Visual, { type: 'image' }>): string {
  let url = urls.get(id)
  if (!url) {
    url = URL.createObjectURL(blob)
    urls.set(id, url)
  }
  return url
}
