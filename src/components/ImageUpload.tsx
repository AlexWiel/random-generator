import { ImagePlus } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../i18n'
import type { Visual } from '../lib/db'
import { ImageError, imageTypes, imageUrl, resizeImage } from '../lib/image'

type ImageVisual = Extract<Visual, { type: 'image' }>

export function ImageUpload({ value, onChange }: { value?: ImageVisual; onChange: (visual: ImageVisual) => void }) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const [error, setError] = useState<'imageType' | 'imageBroken'>()

  async function handle(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setError(undefined)
    try {
      onChange({ type: 'image', id: crypto.randomUUID(), blob: await resizeImage(file) })
    } catch (cause) {
      setError(cause instanceof ImageError ? cause.key : 'imageBroken')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <label
        className={`flex min-h-32 cursor-pointer items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-4 has-focus-visible:outline-3 has-focus-visible:outline-ink ${
          over ? 'border-ink bg-sunken' : 'border-line'
        }`}
        onDragOver={(event) => {
          event.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          void handle(event.dataTransfer.files[0])
        }}
      >
        <input
          type="file"
          accept={imageTypes.join(',')}
          className="sr-only"
          onChange={(event) => {
            void handle(event.target.files?.[0])
            event.target.value = ''
          }}
        />
        {value ? <img src={imageUrl(value)} alt="" className="size-24 rounded-2xl object-cover" /> : <ImagePlus size={32} />}
        <span>
          <span className="block font-semibold">{busy ? t.imageBusy : value ? t.imageReplace : t.imageDrop}</span>
          <span className="text-sm text-muted">{t.imageHint}</span>
        </span>
      </label>
      {error && (
        <p role="alert" className="mt-2 font-medium text-danger">
          {t.errors[error]}
        </p>
      )}
    </div>
  )
}
