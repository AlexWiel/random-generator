import { useState, type FormEvent } from 'react'
import { useT } from '../i18n'
import { LABEL_MAX, type OptionDraft, type Visual } from '../lib/db'
import { isHexColor } from '../lib/color'
import { ColorPicker } from './ColorPicker'
import { EmojiPicker } from './EmojiPicker'
import { IconPicker } from './IconPicker'
import { ImageUpload } from './ImageUpload'
import { VisualTile } from './Visual'

type VisualType = Visual['type']
const visualTypes: VisualType[] = ['none', 'icon', 'emoji', 'image']

interface Props {
  /** Starting values; the parent remounts the form (via `key`) to load another option. */
  initial: OptionDraft
  editing: boolean
  onSubmit: (draft: OptionDraft) => Promise<void>
  onCancel: () => void
}

export function OptionForm({ initial, editing, onSubmit, onCancel }: Props) {
  const t = useT()
  const [label, setLabel] = useState(initial.label)
  // Until the user picks a color, follow the suggestion as it changes with the list.
  const [pickedColor, setPickedColor] = useState<string>()
  const color = pickedColor ?? initial.color
  const [type, setType] = useState<VisualType>(initial.visual.type)
  // Remembers the choice per type, so switching tabs does not lose anything.
  const [chosen, setChosen] = useState<Partial<{ [K in VisualType]: Extract<Visual, { type: K }> }>>({
    [initial.visual.type]: initial.visual,
  })
  const [error, setError] = useState<'nameRequired' | 'imageRequired'>()
  const [saving, setSaving] = useState(false)

  const visual: Visual = chosen[type] ?? { type: 'none' }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (saving) return
    if (!label.trim()) return setError('nameRequired')
    if (type === 'image' && !chosen.image) return setError('imageRequired')
    setError(undefined)
    setSaving(true)
    try {
      await onSubmit({ label: label.trim(), color: isHexColor(color) ? color : initial.color, visual })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel flex flex-col gap-5">
      <h2 className="flex items-center justify-between text-xl font-bold">
        {editing ? t.editTitle : t.addTitle}
        <VisualTile option={{ color, visual }} size={44} />
      </h2>
      <label>
        <span className="mb-2 block font-semibold">{t.name}</span>
        <input
          autoFocus={editing}
          className="field"
          maxLength={LABEL_MAX}
          placeholder={t.namePlaceholder}
          value={label}
          aria-invalid={error === 'nameRequired'}
          onChange={(event) => setLabel(event.target.value)}
        />
      </label>
      <ColorPicker value={color} onChange={setPickedColor} />
      <fieldset>
        <legend className="mb-2 font-semibold">{t.symbol}</legend>
        <div className="mb-3 grid grid-cols-4 gap-1 rounded-xl bg-sunken p-1">
          {visualTypes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={type === option}
              className={`min-h-11 rounded-lg font-semibold ${type === option ? 'bg-ink text-page' : 'hover:bg-line/50'}`}
              onClick={() => setType(option)}
            >
              {t.visualTypes[option]}
            </button>
          ))}
        </div>
        {type === 'icon' && (
          <IconPicker value={chosen.icon?.name} onChange={(name) => setChosen({ ...chosen, icon: { type: 'icon', name } })} />
        )}
        {type === 'emoji' && (
          <EmojiPicker
            value={chosen.emoji?.char ?? ''}
            onChange={(char) => setChosen({ ...chosen, emoji: char ? { type: 'emoji', char } : undefined })}
          />
        )}
        {type === 'image' && (
          <ImageUpload value={chosen.image} onChange={(image) => setChosen((previous) => ({ ...previous, image }))} />
        )}
      </fieldset>
      {error && (
        <p role="alert" className="font-medium text-danger">
          {t[error]}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {editing ? t.save : t.add}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            {t.cancel}
          </button>
        )}
      </div>
    </form>
  )
}
