import { Trash2 } from 'lucide-react'
import { useT } from '../i18n'
import type { HistoryEntry } from '../lib/db'
import { useSettings } from '../lib/settings'
import { VisualTile } from './Visual'

export function HistoryList({ entries, onClear }: { entries: HistoryEntry[]; onClear: () => void }) {
  const t = useT()
  const { lang } = useSettings()
  const time = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  return (
    <section className="panel" aria-labelledby="history-title">
      <div className="mb-2 flex min-h-11 items-center justify-between">
        <h2 id="history-title" className="text-xl font-bold">
          {t.history}
        </h2>
        {entries.length > 0 && (
          <button type="button" className="btn-icon" aria-label={t.historyClear} title={t.historyClear} onClick={onClear}>
            <Trash2 size={18} />
          </button>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="text-muted">{t.historyEmpty}</p>
      ) : (
        <ol className="flex max-h-80 flex-col gap-2 overflow-y-auto" tabIndex={0} aria-labelledby="history-title">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center gap-3">
              <VisualTile option={entry} size={36} />
              <span className="min-w-0 flex-1 truncate font-semibold">{entry.label}</span>
              <time className="shrink-0 text-sm text-muted tabular-nums" dateTime={new Date(entry.timestamp).toISOString()}>
                {time.format(entry.timestamp)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
