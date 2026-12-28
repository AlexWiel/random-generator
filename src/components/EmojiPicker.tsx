import { useT } from '../i18n'

const suggestions = '😀 😂 😍 😎 🤔 😴 🥳 🤖 👻 🐶 🐱 🦊 🍕 🍔 🍣 🍦 ☕ 🍺 ⚽ 🎮 🎬 🎵 🎁 🚀 🏖️ 🌈 🔥 ⭐ ❤️ 👍 👎 🎲'.split(' ')

/** Keeps only the last typed emoji; one emoji can consist of several code points. */
function lastEmoji(text: string): string {
  const parts = [...new Intl.Segmenter().segment(text.trim())]
  return parts.at(-1)?.segment ?? ''
}

export function EmojiPicker({ value, onChange }: { value: string; onChange: (char: string) => void }) {
  const t = useT()
  return (
    <div>
      <div className="grid grid-cols-8 gap-1">
        {suggestions.map((char) => (
          <button
            key={char}
            type="button"
            aria-label={char}
            aria-pressed={value === char}
            className={`flex h-11 items-center justify-center rounded-xl text-2xl ${
              value === char ? 'bg-ink' : 'hover:bg-sunken'
            }`}
            onClick={() => onChange(char)}
          >
            {char}
          </button>
        ))}
      </div>
      <label className="mt-2 flex items-center gap-3 font-medium text-muted">
        {t.emojiInput}
        <input
          className="field w-20 text-center text-2xl"
          value={value}
          onChange={(event) => onChange(lastEmoji(event.target.value))}
        />
      </label>
    </div>
  )
}
