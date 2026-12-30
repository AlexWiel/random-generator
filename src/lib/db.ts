import Dexie, { type EntityTable } from 'dexie'

export type Visual =
  | { type: 'none' }
  | { type: 'icon'; name: string }
  | { type: 'emoji'; char: string }
  | { type: 'image'; id: string; blob: Blob }

export interface OptionDraft {
  label: string
  color: string
  visual: Visual
}

export interface Option extends OptionDraft {
  id: number
  order: number
  drawn: boolean
}

/** Holds a copy of the drawn option so the history survives edits and deletions. */
export interface HistoryEntry extends OptionDraft {
  id: number
  timestamp: number
}

export const LABEL_MAX = 80
const HISTORY_MAX = 50

export const db = new Dexie('random-generator') as Dexie & {
  options: EntityTable<Option, 'id'>
  history: EntityTable<HistoryEntry, 'id'>
}
db.version(1).stores({ options: '++id, order', history: '++id, timestamp' })

export const listOptions = () => db.options.orderBy('order').toArray()
export const listHistory = () => db.history.orderBy('id').reverse().toArray()

export async function addOptions(drafts: OptionDraft[], replace = false) {
  await db.transaction('rw', db.options, async () => {
    if (replace) await db.options.clear()
    const last = await db.options.orderBy('order').last()
    const start = last ? last.order + 1 : 0
    await db.options.bulkAdd(drafts.map((draft, i) => ({ ...draft, order: start + i, drawn: false })))
  })
  // Ask the browser not to evict the data under storage pressure; a refusal changes nothing.
  void navigator.storage?.persist?.().catch(() => false)
}

export async function moveOption(id: number, direction: -1 | 1) {
  await db.transaction('rw', db.options, async () => {
    const options = await listOptions()
    const index = options.findIndex((option) => option.id === id)
    const current = options[index]
    const neighbour = options[index + direction]
    if (!current || !neighbour) return
    await db.options.update(current.id, { order: neighbour.order })
    await db.options.update(neighbour.id, { order: current.order })
  })
}

/** Saves the order of the given option ids, first to last. */
export async function reorderOptions(ids: number[]) {
  await db.transaction('rw', db.options, async () => {
    await Promise.all(ids.map((id, order) => db.options.update(id, { order })))
  })
}

export async function recordDraw({ id, label, color, visual }: Option, markDrawn: boolean) {
  await db.transaction('rw', db.options, db.history, async () => {
    await db.history.add({ label, color, visual, timestamp: Date.now() })
    const outdated = await db.history.orderBy('id').reverse().offset(HISTORY_MAX).primaryKeys()
    await db.history.bulkDelete(outdated)
    if (markDrawn) await db.options.update(id, { drawn: true })
  })
}

export const putAllBack = () => db.options.toCollection().modify({ drawn: false })

export function storageErrorKey(error: unknown): 'quota' | 'storage' {
  const { name, inner } = error as { name?: string; inner?: { name?: string } }
  return [name, inner?.name].includes('QuotaExceededError') ? 'quota' : 'storage'
}
