import type { OptionDraft } from '../lib/db'
import { readableOn } from '../lib/color'
import { icons } from '../lib/icons'
import { imageUrl } from '../lib/image'

/** Colored tile with the option's icon, emoji or image; decorative, the label is always shown next to it. */
export function VisualTile({ option, size }: { option: Pick<OptionDraft, 'color' | 'visual'>; size: number | string }) {
  const { color, visual } = option
  const side = typeof size === 'number' ? `${size}px` : size
  const Icon = visual.type === 'icon' ? icons.get(visual.name) : undefined
  return (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center overflow-hidden leading-none"
      style={{
        width: side,
        height: side,
        borderRadius: `calc(${side} * 0.26)`,
        background: color,
        color: readableOn(color),
        fontSize: `calc(${side} * 0.56)`,
      }}
    >
      {Icon && <Icon size="56%" />}
      {visual.type === 'emoji' && visual.char}
      {visual.type === 'image' && <img src={imageUrl(visual)} alt="" draggable={false} className="size-full object-cover" />}
    </span>
  )
}
