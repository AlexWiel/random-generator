import { ArrowDown, ArrowUp, Pencil, Trash2 } from 'lucide-react'
import { useT } from '../i18n'
import type { Option } from '../lib/db'
import { VisualTile } from './Visual'

interface Props {
  options: Option[]
  editingId?: number
  showDrawn: boolean
  onEdit: (option: Option) => void
  onRemove: (option: Option) => void
  onMove: (option: Option, direction: -1 | 1) => void
}

export function OptionList({ options, editingId, showDrawn, onEdit, onRemove, onMove }: Props) {
  const t = useT()
  return (
    <ul className="flex flex-col gap-2">
      {options.map((option, index) => (
        <li
          key={option.id}
          className={`flex flex-wrap items-center gap-x-3 rounded-2xl bg-surface p-2 ${
            option.id === editingId ? 'outline-3 outline-accent' : ''
          }`}
        >
          <VisualTile option={option} size={48} />
          <span className="min-w-24 flex-1 font-semibold wrap-anywhere">
            {option.label}
            {showDrawn && option.drawn && <span className="ml-2 font-normal text-muted">({t.drawn})</span>}
          </span>
          <span className="ml-auto flex">
            <button type="button" className="btn-icon max-sm:w-9" aria-label={t.moveUp(option.label)} disabled={index === 0} onClick={() => onMove(option, -1)}>
              <ArrowUp size={18} />
            </button>
            <button type="button" className="btn-icon max-sm:w-9" aria-label={t.moveDown(option.label)} disabled={index === options.length - 1} onClick={() => onMove(option, 1)}>
              <ArrowDown size={18} />
            </button>
            <button type="button" className="btn-icon max-sm:w-9" aria-label={t.edit(option.label)} onClick={() => onEdit(option)}>
              <Pencil size={18} />
            </button>
            <button type="button" className="btn-icon max-sm:w-9 text-danger" aria-label={t.remove(option.label)} onClick={() => onRemove(option)}>
              <Trash2 size={18} />
            </button>
          </span>
        </li>
      ))}
    </ul>
  )
}
