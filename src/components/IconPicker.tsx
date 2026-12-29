import { useState } from 'react'
import { useT } from '../i18n'
import { icons, searchIcons } from '../lib/icons'

export function IconPicker({ value, onChange }: { value?: string; onChange: (name: string) => void }) {
  const t = useT()
  const [query, setQuery] = useState('')
  const names = searchIcons(query)
  return (
    <div>
      <input
        type="search"
        className="field"
        placeholder={t.iconSearch}
        aria-label={t.iconSearch}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.preventDefault()
        }}
      />
      <div className="mt-2 grid max-h-52 grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1 overflow-y-auto p-1">
        {names.map((name) => {
          const Icon = icons.get(name)!
          return (
            <button
              key={name}
              type="button"
              aria-label={name}
              title={name}
              aria-pressed={value === name}
              className={`flex h-11 items-center justify-center rounded-xl ${
                value === name ? 'bg-ink text-page' : 'hover:bg-sunken'
              }`}
              onClick={() => onChange(name)}
            >
              <Icon size={22} />
            </button>
          )
        })}
      </div>
      {names.length === 0 && <p className="py-3 text-muted">{t.iconNone}</p>}
    </div>
  )
}
