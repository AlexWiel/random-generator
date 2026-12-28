import { useT } from '../i18n'

export function GeneratorPage() {
  return <h1 className="text-3xl font-extrabold">{useT().appName}</h1>
}
