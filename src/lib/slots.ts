/** Rows visible per reel; the middle one decides. */
export const ROWS = 3

/**
 * Tiles of one reel from top to bottom. The reel moves downwards: it starts with the last
 * `ROWS` tiles in view and ends one tile below the top, with the winner in the middle row.
 * The spare tile at the top stays hidden except while the reel overshoots its stop.
 */
export function buildStrip<T>(visible: T[], options: T[], winner: T, length: number): T[] {
  // Decorative only: the winner has been drawn before, so Math.random is good enough here.
  const pick = (...avoid: (T | undefined)[]) => {
    for (const excluded of [avoid, avoid.slice(0, 1)]) {
      const choices = options.filter((option) => !excluded.includes(option))
      if (choices.length > 0) return choices[Math.floor(Math.random() * choices.length)]!
    }
    return winner
  }
  const strip = new Array<T>(length)
  strip.splice(length - ROWS, ROWS, ...visible)
  strip[2] = winner
  strip[1] = pick(winner)
  strip[0] = pick(strip[1])
  for (let i = length - ROWS - 1; i > 3; i--) strip[i] = pick(strip[i + 1])
  strip[3] = pick(winner, strip[4])
  return strip
}

/** The tiles in view once a strip has stopped. */
export const stoppedRows = <T>(strip: T[]): T[] => strip.slice(1, 1 + ROWS)

const RUN = 0.88
const OVERSHOOT = 0.3

/** Index of the topmost visible tile at `progress` 0…1: slows down, overshoots slightly and settles. */
export function reelOffset(progress: number, length: number): number {
  const from = length - ROWS
  const stop = 1
  if (progress >= 1) return stop
  if (progress < RUN) {
    const eased = 1 - (1 - progress / RUN) ** 2.2
    return from + (stop - OVERSHOOT - from) * eased
  }
  const back = (progress - RUN) / (1 - RUN)
  return stop - OVERSHOOT * (0.5 + 0.5 * Math.cos(Math.PI * back))
}
