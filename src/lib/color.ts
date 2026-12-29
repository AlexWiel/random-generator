export const palette = [
  '#f2542d', '#f5c21b', '#2a9d8f', '#3a6ea5', '#e27396', '#7cb342',
  '#f58a1f', '#8e5bb5', '#4fb8d8', '#b5382a', '#1f6f54', '#c9a27e',
]

export const isHexColor = (value: string) => /^#[0-9a-f]{6}$/i.test(value)

/** The palette color used least so far, so neighbouring wheel segments stay distinguishable. */
export function suggestColor(used: string[]): string {
  const count = (color: string) => used.filter((other) => other.toLowerCase() === color).length
  return palette.reduce((best, color) => (count(color) < count(best) ? color : best))
}

function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Dark ink or white, whichever has the higher WCAG contrast on the given background. */
export function readableOn(background: string): string {
  const base = luminance(background) + 0.05
  const dark = '#10302b'
  return base / (luminance(dark) + 0.05) >= 1.05 / base ? dark : '#ffffff'
}
