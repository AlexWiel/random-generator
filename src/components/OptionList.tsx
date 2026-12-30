import { ArrowDown, ArrowUp, GripVertical, Pencil, Trash2 } from 'lucide-react'
import { MotionConfig, Reorder, useDragControls } from 'motion/react'
import { useEffect, useReducer, useState } from 'react'
import { useT } from '../i18n'
import type { Option } from '../lib/db'
import { VisualTile } from './Visual'

interface RowActions {
  showDrawn: boolean
  onEdit: (option: Option) => void
  onRemove: (option: Option) => void
  onMove: (option: Option, direction: -1 | 1) => void
}

interface Props extends RowActions {
  options: Option[]
  editingId?: number
  /** Saves a new order; resolves to false when that failed. */
  onReorder: (ids: number[]) => Promise<boolean>
}

export function OptionList({ options, editingId, onReorder, ...actions }: Props) {
  // Order while dragging, kept until the saved list arrives so that nothing jumps back.
  const [draggedIds, setDraggedIds] = useState<number[]>()
  useEffect(() => setDraggedIds(undefined), [options])
  // Motion only knows the row positions after a re-render, so a first drag by touch would not
  // reorder anything. Rendering when a row is grabbed measures them in time.
  const [, measureRows] = useReducer((count: number) => count + 1, 0)

  const savedIds = options.map(({ id }) => id)
  const ids = draggedIds ?? savedIds
  const byId = new Map(options.map((option) => [option.id, option]))

  async function save() {
    if (!draggedIds) return
    const changed = draggedIds.some((id, i) => id !== savedIds[i])
    if (!changed || !(await onReorder(draggedIds))) setDraggedIds(undefined)
  }

  return (
    <MotionConfig reducedMotion="user">
      <Reorder.Group axis="y" values={ids} onReorder={setDraggedIds} className="flex flex-col gap-2">
        {ids.map((id, index) => {
          const option = byId.get(id)
          return (
            option && (
              <Row
                key={id}
                option={option}
                editing={id === editingId}
                first={index === 0}
                last={index === ids.length - 1}
                onGrab={measureRows}
                onDragEnd={() => void save()}
                {...actions}
              />
            )
          )
        })}
      </Reorder.Group>
    </MotionConfig>
  )
}

interface RowProps extends RowActions {
  option: Option
  editing: boolean
  first: boolean
  last: boolean
  onGrab: () => void
  onDragEnd: () => void
}

function Row({ option, editing, first, last, showDrawn, onEdit, onRemove, onMove, onGrab, onDragEnd }: RowProps) {
  const t = useT()
  const controls = useDragControls()
  const { label } = option
  return (
    <Reorder.Item
      value={option.id}
      // Motion's own keyboard sorting would bypass saving; the arrow buttons cover it.
      tabIndex={undefined}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      whileDrag={{ scale: 1.02, boxShadow: '0 10px 28px rgb(6 18 15 / 0.3)' }}
      className={`relative flex flex-wrap items-center gap-x-2 rounded-2xl bg-surface p-2 sm:gap-x-3 ${
        editing ? 'outline-3 outline-accent' : ''
      }`}
    >
      {/* Only the handle drags, so the list still scrolls by touch. Keyboards use the arrow buttons. */}
      <span
        aria-hidden
        data-testid="drag-handle"
        title={t.dragHint}
        className="flex cursor-grab touch-none items-center gap-1 text-muted select-none active:cursor-grabbing"
        onPointerDown={(event) => {
          onGrab()
          controls.start(event)
        }}
      >
        <GripVertical size={18} />
        <VisualTile option={option} size={48} />
      </span>
      <button
        type="button"
        title={t.edit(label)}
        className="min-h-11 min-w-20 flex-1 rounded-lg px-1 text-left font-semibold wrap-anywhere underline-offset-4 hover:underline"
        onClick={() => onEdit(option)}
      >
        {label}
        {showDrawn && option.drawn && <span className="ml-2 font-normal text-muted">({t.drawn})</span>}
      </button>
      <span className="ml-auto flex">
        <button type="button" className="btn-icon max-sm:w-9" aria-label={t.moveUp(label)} disabled={first} onClick={() => onMove(option, -1)}>
          <ArrowUp size={18} />
        </button>
        <button type="button" className="btn-icon max-sm:w-9" aria-label={t.moveDown(label)} disabled={last} onClick={() => onMove(option, 1)}>
          <ArrowDown size={18} />
        </button>
        <button type="button" className="btn-icon max-sm:w-9" aria-label={t.edit(label)} onClick={() => onEdit(option)}>
          <Pencil size={18} />
        </button>
        <button type="button" className="btn-icon text-danger max-sm:w-9" aria-label={t.remove(label)} onClick={() => onRemove(option)}>
          <Trash2 size={18} />
        </button>
      </span>
    </Reorder.Item>
  )
}
