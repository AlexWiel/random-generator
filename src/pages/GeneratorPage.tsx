import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { HistoryList } from '../components/HistoryList'
import { ResultDialog } from '../components/ResultDialog'
import type { MachineHandle } from '../components/machine'
import { useT } from '../i18n'
import { db, listHistory, listOptions, putAllBack, recordDraw, storageErrorKey, type Option } from '../lib/db'
import { randomIndex } from '../lib/random'
import { getSettings, updateSettings, useSettings } from '../lib/settings'
import { playFanfare, unlockSound } from '../lib/sound'
import type { Mode } from '../modes'

const available = (options: Option[]) =>
  getSettings().noReplacement ? options.filter((option) => !option.drawn) : options

export function GeneratorPage({ mode: { id: mode, Machine } }: { mode: Mode }) {
  const t = useT()
  const { noReplacement } = useSettings()
  const options = useLiveQuery(listOptions)
  const history = useLiveQuery(listHistory)
  const machine = useRef<MachineHandle>(null)
  const mounted = useRef(true)
  const spinning = useRef(false)
  // Options shown from the start of a spin until its result is closed, so the winner stays visible.
  const [frozen, setFrozen] = useState<Option[]>()
  const [result, setResult] = useState<Option>()
  const [error, setError] = useState<'quota' | 'storage'>()

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  useEffect(() => updateSettings({ mode }), [mode])

  if (!options || !history) return null

  const pool = available(options)
  const shown = frozen ?? pool

  async function generate() {
    if (spinning.current) return
    spinning.current = true
    unlockSound()
    // Read fresh data: right after a draw, the rendered list may still contain the last winner.
    const candidates = available(await listOptions())
    setResult(undefined)
    if (candidates.length === 0) {
      spinning.current = false
      setFrozen(undefined)
      return
    }
    setFrozen(candidates)
    const index = randomIndex(candidates.length)
    const winner = candidates[index]!
    await machine.current?.spin(candidates, index)
    spinning.current = false
    if (!mounted.current) return
    setResult(winner)
    playFanfare()
    try {
      await recordDraw(winner, getSettings().noReplacement)
      setError(undefined)
    } catch (cause) {
      setError(storageErrorKey(cause))
    }
  }

  function closeResult() {
    setResult(undefined)
    setFrozen(undefined)
  }

  const isSpinning = Boolean(frozen) && !result

  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <h1 className="sr-only">{t.appName}</h1>
      <div className="flex flex-col items-center gap-6 pt-5">
        {options.length === 0 ? (
          <Notice title={t.emptyTitle} text={t.emptyText}>
            <Link to="/options" className="btn-primary">
              {t.emptyAction}
            </Link>
          </Notice>
        ) : shown.length === 0 ? (
          <Notice title={t.allDrawnTitle} text={t.allDrawnText}>
            <button type="button" className="btn-primary" onClick={() => void putAllBack()}>
              {t.putBack}
            </button>
          </Notice>
        ) : (
          <>
            <div className="w-[min(100%,36rem,max(17rem,100dvh-13rem))]">
              <Machine ref={machine} options={shown} onPull={() => void generate()} disabled={isSpinning} />
            </div>
            <button
              type="button"
              className="btn-primary min-h-14 w-full max-w-xs rounded-2xl text-xl"
              disabled={isSpinning}
              onClick={() => void generate()}
            >
              {isSpinning ? t.spinning : t.generate}
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="font-medium text-danger">
            {t.errors[error]}
          </p>
        )}
      </div>

      <aside className="flex flex-col gap-4">
        {options.length > 0 && (
          <div className="panel">
            <label className="flex cursor-pointer items-center gap-4">
              <span className="flex-1">
                <span className="block font-bold">{t.noReplacement}</span>
                <span className="text-sm text-muted">{t.noReplacementHint}</span>
              </span>
              <input
                type="checkbox"
                role="switch"
                className="peer sr-only"
                checked={noReplacement}
                disabled={isSpinning}
                onChange={(event) => updateSettings({ noReplacement: event.target.checked })}
              />
              <span
                aria-hidden
                className="h-7 w-12 shrink-0 rounded-full bg-line p-1 transition-colors peer-checked:bg-accent peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-checked:*:translate-x-5 peer-checked:*:bg-accent-ink"
              >
                <span className="block size-5 rounded-full bg-ink transition-transform" />
              </span>
            </label>
            {noReplacement && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="font-semibold tabular-nums">{t.remaining(pool.length, options.length)}</span>
                <button
                  type="button"
                  className="btn"
                  disabled={isSpinning || pool.length === options.length}
                  onClick={() => void putAllBack()}
                >
                  {t.putBack}
                </button>
              </div>
            )}
          </div>
        )}
        <HistoryList entries={history} onClear={() => void db.history.clear()} />
      </aside>

      {result && (
        <ResultDialog
          option={result}
          onAgain={pool.some((option) => !noReplacement || option.id !== result.id) ? () => void generate() : undefined}
          onClose={closeResult}
        />
      )}
    </div>
  )
}

function Notice({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col items-center rounded-3xl border-2 border-dashed border-line px-6 py-20 text-center">
      <h2 className="text-3xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 mb-6 max-w-xs text-muted">{text}</p>
      {children}
    </div>
  )
}
