import { useSyncExternalStore } from 'react'

export type ModeId = 'wheel' | 'slots'

export interface Settings {
  lang: 'de' | 'en'
  sound: boolean
  noReplacement: boolean
  /** The way of drawing that was used last. */
  mode: ModeId
}

const KEY = 'random-generator:settings'

function load(): Settings {
  const defaults: Settings = {
    lang: navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en',
    sound: true,
    noReplacement: false,
    mode: 'wheel',
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Settings>
    return {
      lang: saved.lang === 'de' || saved.lang === 'en' ? saved.lang : defaults.lang,
      sound: typeof saved.sound === 'boolean' ? saved.sound : defaults.sound,
      noReplacement: typeof saved.noReplacement === 'boolean' ? saved.noReplacement : defaults.noReplacement,
      mode: saved.mode === 'wheel' || saved.mode === 'slots' ? saved.mode : defaults.mode,
    }
  } catch {
    return defaults
  }
}

let current = load()
const listeners = new Set<() => void>()

export const getSettings = () => current

export function updateSettings(patch: Partial<Settings>) {
  current = { ...current, ...patch }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {
    // Storage can be blocked; the setting still applies for this visit.
  }
  listeners.forEach((notify) => notify())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useSettings = () => useSyncExternalStore(subscribe, getSettings)
