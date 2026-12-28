import { useT } from '../i18n'

export function OptionsPage() {
  return <h1 className="text-3xl font-extrabold">{useT().optionsTitle}</h1>
}
