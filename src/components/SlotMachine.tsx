import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react-sync'
import { memo, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useT } from '../i18n'
import type { Option } from '../lib/db'
import { buildStrip, reelOffset, ROWS, stoppedRows } from '../lib/slots'
import { playLever, playReelStop, playTick } from '../lib/sound'
import { Lever, type LeverHandle } from './Lever'
import type { MachineProps } from './machine'
import { VisualTile } from './Visual'

/** The number of tiles is fixed, so long lists do not slow the animation down. */
const reels = [
  { length: 25, duration: 2.2 },
  { length: 33, duration: 3 },
  { length: 41, duration: 3.8 },
]

/** Angle between two tiles on the drum, and the matching drum radius in tile heights. */
const STEP = 36
const RADIUS = 1 / (2 * Math.tan((STEP * Math.PI) / 360))

/** Places the tiles around the drum so that tile `offset + 1` faces the viewer. */
function turnReel(strip: HTMLElement | null | undefined, offset: number) {
  if (!strip) return
  const radius = `calc(${RADIUS} * var(--row))`
  for (let i = 0; i < strip.children.length; i++) {
    const { style } = strip.children[i] as HTMLElement
    const angle = Math.min(90, Math.max(-90, (i - offset - 1) * STEP))
    const hidden = Math.abs(angle) === 90
    // Tiles on the back stay untouched, so only a handful changes per frame.
    if (hidden && style.visibility === 'hidden') continue
    style.visibility = hidden ? 'hidden' : 'visible'
    style.transform = `translateZ(calc(-1 * ${radius})) rotateX(${-angle}deg) translateZ(${radius})`
  }
}

/** A resting reel: one spare tile above the visible ones, like a strip that has stopped. */
const idleStrip = (options: Option[], reel: number) =>
  Array.from({ length: 1 + ROWS }, (_, i) => options[(i + reel) % options.length]!)

export function SlotMachine({ options, onPull, disabled, ref }: MachineProps) {
  const t = useT()
  const reducedMotion = useReducedMotion()
  // Like a real machine, the reels keep showing the last result until the next pull.
  const [strips, setStrips] = useState(() => reels.map((_, reel) => idleStrip(options, reel)))
  const [won, setWon] = useState(false)
  const elements = useRef<(HTMLDivElement | null)[]>([])
  const lever = useRef<LeverHandle>(null)
  const animations = useRef<AnimationPlaybackControls[]>([])

  useLayoutEffect(() => elements.current.forEach((strip) => turnReel(strip, 1)), [])
  useEffect(() => () => animations.current.forEach((animation) => animation.stop()), [])

  useImperativeHandle(ref, () => ({
    async spin(candidates, index) {
      const winner = candidates[index]!
      const next = strips.map((strip, reel) => buildStrip(stoppedRows(strip), candidates, winner, reels[reel]!.length))
      const move = (reel: number, offset: number) => turnReel(elements.current[reel], offset)

      playLever()
      lever.current?.pull()
      // The new tiles must be in place before the reels move, otherwise they would jump.
      flushSync(() => {
        setWon(false)
        setStrips(next)
      })

      await Promise.all(
        reels.map(({ length, duration }, reel) => {
          if (reducedMotion) return move(reel, 1)
          move(reel, reelOffset(0, length))
          let row = length
          return new Promise<void>((resolve) => {
            animations.current[reel] = animate(0, 1, {
              duration,
              ease: 'linear',
              onUpdate(progress) {
                const offset = reelOffset(progress, length)
                move(reel, offset)
                if (Math.floor(offset) < row) {
                  row = Math.floor(offset)
                  playTick()
                }
              },
              onComplete() {
                move(reel, 1)
                playReelStop()
                resolve()
              },
            })
          })
        }),
      )
      setWon(true)
      // Leaves a moment to see the three matching tiles before the result covers them.
      if (!reducedMotion) await new Promise((resolve) => setTimeout(resolve, 600))
    },
  }))

  const winner = strips[0]![2]!
  const message = won ? winner.label : disabled ? t.spinning : t.goodLuck

  return (
    <div className="@container w-full">
      <div className="flex items-stretch [--row:clamp(3.75rem,min(21cqw,15dvh),8rem)]">
        <div
          role="img"
          aria-label={t.slotsLabel}
          className={`slot-brass min-w-0 flex-1 rounded-t-[2.75rem] rounded-b-2xl p-1 shadow-[0_18px_36px_-12px_rgb(0_0_0/0.65)] sm:p-1.5 ${disabled ? 'slot-busy' : ''}`}
        >
          <div className="slot-lacquer rounded-t-[2.5rem] rounded-b-xl px-3 pb-3 sm:px-5 sm:pb-4">
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 sm:py-3.5">
              <Bulbs />
              <span className="slot-sign text-lg leading-tight font-extrabold tracking-wide whitespace-nowrap uppercase sm:text-2xl">
                {t.slotsSign}
              </span>
              <Bulbs />
            </div>

            <div className="slot-brass rounded-2xl p-1 shadow-[0_2px_8px_rgb(0_0_0/0.6)] sm:p-1.5">
              <div className="relative rounded-xl bg-[#0a0805] p-1 sm:p-1.5">
                <div className="grid grid-cols-3 gap-1 sm:gap-1.5">
                  {strips.map((strip, reel) => (
                    <div
                      key={reel}
                      data-testid="reel"
                      className="slot-reel relative overflow-hidden rounded-md"
                      style={{ height: 'calc(2.7 * var(--row))', perspective: 'calc(9 * var(--row))' }}
                    >
                      <div
                        ref={(element) => {
                          elements.current[reel] = element
                        }}
                        className="absolute inset-0 transform-3d"
                      >
                        <Strip tiles={strip} />
                      </div>
                      <div className="slot-curve absolute -inset-px" />
                    </div>
                  ))}
                </div>
                <div
                  data-testid="payline"
                  className={`absolute inset-x-1 top-1/2 h-(--row) -translate-y-1/2 rounded-lg transition-shadow duration-300 sm:inset-x-1.5 ${
                    won ? 'shadow-[inset_0_0_0_3px_#f3c75a,inset_0_0_22px_2px_rgb(255_190_60/0.65)]' : ''
                  }`}
                >
                  <Pointer side="left" />
                  <Pointer side="right" />
                </div>
                <div className="slot-glass absolute inset-0 rounded-xl" />
              </div>
            </div>

            <div className="slot-brass mt-3 rounded-xl p-0.5 sm:mt-4">
              <p className="slot-display truncate rounded-[0.65rem] px-3 py-1.5 text-center font-bold tracking-wide sm:py-2 sm:text-lg">
                {message}
              </p>
            </div>
          </div>
        </div>
        <Lever ref={lever} onPull={onPull} disabled={disabled} />
      </div>
    </div>
  )
}

function Bulbs() {
  return (
    <span className="flex flex-1 justify-evenly">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="slot-bulb size-1.5 rounded-full sm:size-2.5" />
      ))}
    </span>
  )
}

/** Brass arrow at the edge of the glass that marks the deciding row. */
function Pointer({ side }: { side: 'left' | 'right' }) {
  return (
    <span
      className={`slot-brass absolute top-1/2 h-5 w-3 -translate-y-1/2 drop-shadow-[0_1px_1px_rgb(0_0_0/0.7)] sm:h-7 sm:w-4 ${
        side === 'left'
          ? '-left-1 [clip-path:polygon(0_0,100%_50%,0_100%)] sm:-left-1.5'
          : '-right-1 [clip-path:polygon(100%_0,0_50%,100%_100%)] sm:-right-1.5'
      }`}
    />
  )
}

const Strip = memo(function Strip({ tiles }: { tiles: Option[] }) {
  return tiles.map((option, i) => (
    <div
      key={i}
      className="absolute inset-x-0 top-1/2 -mt-[calc(var(--row)/2)] flex h-(--row) flex-col items-center justify-center gap-[5%] px-2 backface-hidden"
    >
      <span className="relative flex">
        <VisualTile option={option} size="calc(var(--row) * 0.6)" />
        <span className="slot-symbol absolute inset-0 rounded-[26%]" />
      </span>
      <span className="max-w-full truncate leading-tight font-bold" style={{ fontSize: 'max(0.7rem, calc(var(--row) * 0.14))' }}>
        {option.label}
      </span>
    </div>
  ))
})
