/** Uniform random integer in [0, max), without the bias a plain modulo would introduce. */
export function randomIndex(max: number): number {
  if (!Number.isInteger(max) || max < 1) throw new RangeError('max must be a positive integer')
  const limit = Math.floor(2 ** 32 / max) * max
  const buffer = new Uint32Array(1)
  do crypto.getRandomValues(buffer)
  while (buffer[0]! >= limit)
  return buffer[0]! % max
}
