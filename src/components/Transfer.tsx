import { Download, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { useT } from '../i18n'
import { addOptions, type Option, type OptionDraft } from '../lib/db'
import { parseOptions, serializeOptions } from '../lib/transfer'
import { Dialog } from './Dialog'

interface Props {
  options: Option[]
  store: (action: () => Promise<unknown>) => Promise<boolean>
  onReplaced: () => void
}

export function Transfer({ options, store, onReplaced }: Props) {
  const t = useT()
  const input = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<OptionDraft[]>()
  const [status, setStatus] = useState<{ imported: number } | 'invalid'>()

  async function exportFile() {
    const url = URL.createObjectURL(new Blob([await serializeOptions(options)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `random-generator-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function readFile(file: File | undefined) {
    if (!file) return
    setStatus(undefined)
    try {
      const drafts = parseOptions(await file.text())
      if (options.length > 0) setPending(drafts)
      else await importDrafts(drafts, false)
    } catch {
      setStatus('invalid')
    }
  }

  async function importDrafts(drafts: OptionDraft[], replace: boolean) {
    setPending(undefined)
    if (!(await store(() => addOptions(drafts, replace)))) return
    setStatus({ imported: drafts.length })
    if (replace) onReplaced()
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <p role="status" className={`font-medium ${status === 'invalid' ? 'text-danger' : 'text-muted'}`}>
        {status === 'invalid' ? t.errors.importInvalid : status && t.imported(status.imported)}
      </p>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        data-testid="import-file"
        onChange={(event) => {
          void readFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />
      <button type="button" className="btn" onClick={() => input.current?.click()}>
        <Upload size={18} />
        {t.importList}
      </button>
      <button type="button" className="btn" disabled={options.length === 0} onClick={() => void exportFile()}>
        <Download size={18} />
        {t.exportList}
      </button>
      {pending && (
        <Dialog label={t.importTitle} onClose={() => setPending(undefined)}>
          <h2 className="text-xl font-bold">{t.importTitle}</h2>
          <p className="mt-2 mb-6 text-muted">{t.importText(pending.length)}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-primary flex-1" onClick={() => void importDrafts(pending, false)}>
              {t.importAppend}
            </button>
            <button type="button" className="btn flex-1" onClick={() => void importDrafts(pending, true)}>
              {t.importReplace}
            </button>
            <button type="button" className="btn flex-1" onClick={() => setPending(undefined)}>
              {t.cancel}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
