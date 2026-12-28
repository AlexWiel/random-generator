import { Check } from 'lucide-react'
import { HexColorInput, HexColorPicker } from 'react-colorful'
import { useT } from '../i18n'
import { palette, readableOn } from '../lib/color'

export function ColorPicker({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const t = useT()
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{t.color}</legend>
      <div className="grid grid-cols-6 gap-2">
        {palette.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={color}
            aria-pressed={value === color}
            className="flex h-11 items-center justify-center rounded-xl"
            style={{ background: color, color: readableOn(color) }}
            onClick={() => onChange(color)}
          >
            {value === color && <Check size={20} strokeWidth={3} />}
          </button>
        ))}
      </div>
      <details className="mt-2">
        <summary className="flex min-h-11 items-center gap-2 font-medium text-muted">
          <span className="size-5 rounded-md" style={{ background: value }} />
          {t.customColor}
        </summary>
        <div className="flex flex-col gap-3 pt-1 [&_.react-colorful]:w-full">
          <HexColorPicker color={value} onChange={onChange} />
          <HexColorInput prefixed color={value} onChange={onChange} aria-label={t.hex} className="field" />
        </div>
      </details>
    </fieldset>
  )
}
