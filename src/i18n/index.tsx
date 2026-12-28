import { useSettings } from '../lib/settings'
import { de } from './de'
import { en } from './en'

const dictionaries = { de, en }

export function useT() {
  return dictionaries[useSettings().lang]
}
