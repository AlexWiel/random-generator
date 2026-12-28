/** Angles are in degrees, clockwise from the pointer at the top. Segment 0 starts at 0°. */
const mod360 = (angle: number) => ((angle % 360) + 360) % 360

/** Index of the segment under the pointer when the wheel is rotated by `rotation`. */
export function segmentAtPointer(rotation: number, count: number): number {
  return Math.floor(mod360(-rotation) / (360 / count)) % count
}

/**
 * Final rotation that puts segment `index` under the pointer after at least `turns` full turns.
 * `offset` in [0, 1) picks the spot within the segment, keeping clear of its edges.
 */
export function targetRotation(from: number, index: number, count: number, turns: number, offset: number): number {
  const segment = 360 / count
  const position = (index + 0.12 + offset * 0.76) * segment
  return from + turns * 360 + mod360(-position - from)
}

const point = (angle: number, radius: number) => {
  const radians = (angle * Math.PI) / 180
  return `${(Math.sin(radians) * radius).toFixed(3)} ${(-Math.cos(radians) * radius).toFixed(3)}`
}

/** SVG path of one segment around the origin; a single segment is a full circle. */
export function segmentPath(index: number, count: number, radius: number): string {
  if (count === 1) return `M0 ${-radius}A${radius} ${radius} 0 1 1 0 ${radius}A${radius} ${radius} 0 1 1 0 ${-radius}Z`
  const segment = 360 / count
  return `M0 0L${point(index * segment, radius)}A${radius} ${radius} 0 0 1 ${point((index + 1) * segment, radius)}Z`
}
