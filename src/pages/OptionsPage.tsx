import { useLiveQuery } from 'dexie-react-hooks'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { OptionForm } from '../components/OptionForm'
import { OptionList } from '../components/OptionList'
import { Transfer } from '../components/Transfer'
import { useT } from '../i18n'
import { palette, suggestColor } from '../lib/color'
import { addOptions, db, listOptions, moveOption, reorderOptions, storageErrorKey, type Option, type OptionDraft } from '../lib/db'
import { useSettings } from '../lib/settings'
import { modes } from '../modes'

const exampleIcons = ['Pizza', 'Fish', 'Salad', 'Sandwich', 'Soup', 'IceCreamCone']

export function OptionsPage() {
  const t = useT()
  const { noReplacement, mode } = useSettings()
  const options = useLiveQuery(listOptions)
  const [editing, setEditing] = useState<Option>()
  const [formKey, setFormKey] = useState(0)
  const [error, setError] = useState<'quota' | 'storage'>()
  const formRef = useRef<HTMLDivElement>(null)

  /** Runs a storage operation and reports failures; returns whether it succeeded. */
  async function store(action: () => Promise<unknown>) {
    try {
      await action()
      setError(undefined)
      return true
    } catch (cause) {
      setError(storageErrorKey(cause))
      return false
    }
  }

  function resetForm(option?: Option) {
    setEditing(option)
    setFormKey((key) => key + 1)
  }

  async function submit(draft: OptionDraft) {
    const saved = await store(() => (editing ? db.options.update(editing.id, { ...draft }) : addOptions([draft])))
    if (!saved) return
    resetForm()
    if (!editing) formRef.current?.querySelector('input')?.focus()
  }

  const addExamples = () =>
    store(() =>
      addOptions(
        t.examples.map((label, i) => ({
          label,
          color: palette[i]!,
          visual: { type: 'icon', name: exampleIcons[i]! },
        })),
      ),
    )

  if (!options) return null

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">{t.optionsTitle}</h1>
        <Transfer options={options} store={store} onReplaced={() => resetForm()} />
      </div>
      {error && (
        <p role="alert" className="mb-4 rounded-2xl bg-surface p-4 font-medium text-danger">
          {t.errors[error]}
        </p>
      )}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div ref={formRef} className="scroll-mt-4">
          <OptionForm
            key={formKey}
            initial={editing ?? { label: '', color: suggestColor(options.map((o) => o.color)), visual: { type: 'none' } }}
            editing={Boolean(editing)}
            onSubmit={submit}
            onCancel={() => resetForm()}
          />
        </div>
        <section aria-label={t.optionsTitle}>
          {options.length > 0 ? (
            <>
              <div className="mb-3 flex items-center justify-between">
                <p className="font-semibold text-muted">{t.count(options.length)}</p>
                <Link to={modes.find(({ id }) => id === mode)?.path ?? '/'} className="btn">
                  {t.toGenerator}
                </Link>
              </div>
              <OptionList
                options={options}
                editingId={editing?.id}
                showDrawn={noReplacement}
                onEdit={(option) => {
                  resetForm(option)
                  formRef.current?.scrollIntoView({ block: 'nearest' })
                }}
                onRemove={(option) => {
                  if (editing?.id === option.id) resetForm()
                  void store(() => db.options.delete(option.id))
                }}
                onMove={(option, direction) => void store(() => moveOption(option.id, direction))}
                onReorder={(ids) => store(() => reorderOptions(ids))}
              />
            </>
          ) : (
            <div className="rounded-3xl border-2 border-dashed border-line p-8 text-center">
              <p className="mx-auto max-w-xs text-muted">{t.listEmpty}</p>
              <button type="button" className="btn mt-4" onClick={addExamples}>
                {t.addExamples}
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  )
}
