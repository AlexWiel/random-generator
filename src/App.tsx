import { Volume2, VolumeX } from 'lucide-react'
import { useEffect } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router'
import { useT } from './i18n'
import { updateSettings, useSettings } from './lib/settings'
import { modes } from './modes'
import { GeneratorPage } from './pages/GeneratorPage'
import { OptionsPage } from './pages/OptionsPage'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center rounded-xl px-2 font-semibold transition-colors sm:px-4 ${
    isActive ? 'bg-ink text-page' : 'hover:bg-surface'
  }`

export function App() {
  const t = useT()
  const { lang, sound } = useSettings()

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = t.appName
  }, [lang, t])

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 pb-10 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-4 sm:gap-x-4">
        <span className="hidden text-xl font-extrabold tracking-tight sm:block">{t.appName}</span>
        <nav aria-label={t.nav.label} className="flex gap-1">
          {modes.map(({ id, path }) => (
            <NavLink key={id} to={path} end className={navClass}>
              {t.nav[id]}
            </NavLink>
          ))}
          <NavLink to="/options" className={navClass}>
            {t.nav.options}
          </NavLink>
        </nav>
        <div className="flex">
          <button
            type="button"
            className="btn-icon hover:bg-surface"
            aria-label={sound ? t.soundOff : t.soundOn}
            title={sound ? t.soundOff : t.soundOn}
            onClick={() => updateSettings({ sound: !sound })}
          >
            {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>
          <button
            type="button"
            className="btn-icon font-bold hover:bg-surface"
            aria-label={t.switchLanguage}
            title={t.switchLanguage}
            onClick={() => updateSettings({ lang: lang === 'de' ? 'en' : 'de' })}
          >
            {lang === 'de' ? 'EN' : 'DE'}
          </button>
        </div>
      </header>
      <main className="flex-1">
        <Routes>
          {modes.map((mode) => (
            // The key gives each mode its own state, so switching discards a running spin.
            <Route key={mode.id} path={mode.path} element={<GeneratorPage key={mode.id} mode={mode} />} />
          ))}
          <Route path="/options" element={<OptionsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
