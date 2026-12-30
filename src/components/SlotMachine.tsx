import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import { memo, useEffect, useImperativeHandle, useRef, useState } from 'react'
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

const shift = (offset: number) => `translateY(calc(${-offset} * var(--row)))`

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

  useEffect(() => () => animations.current.forEach((animation) => animation.stop()), [])

  useImperativeHandle(ref, () => ({
    async spin(candidates, index) {
      const winner = candidates[index]!
      const next = strips.map((strip, reel) => buildStrip(stoppedRows(strip), candidates, winner, reels[reel]!.length))
      const move = (reel: number, offset: number) => {
        const element = elements.current[reel]
        if (element) element.style.transform = shift(offset)
      }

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

  return (
    <div className="@container w-full">
      <div className="flex items-stretch [--row:clamp(4rem,min(21cqw,17dvh),8rem)]">
        <div role="img" aria-label={t.slotsLabel} className="min-w-0 flex-1 rounded-4xl bg-(--rim) px-3 sm:px-5">
          <Bulbs />
          <div className="relative">
            <div className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-2xl sm:gap-2.5">
              {strips.map((strip, reel) => (
                <div key={reel} data-testid="reel" className="relative overflow-hidden bg-surface" style={{ height: `calc(${ROWS} * var(--row))` }}>
                  <div
                    ref={(element) => {
                      elements.current[reel] = element
                    }}
                    className="will-change-transform"
                    style={{ transform: shift(1) }}
                  >
                    <Strip tiles={strip} />
                  </div>
                  <div className="absolute inset-0 bg-linear-to-b from-black/30 via-transparent via-35% to-black/30" />
                </div>
              ))}
            </div>
            <div
              data-testid="payline"
              className={`absolute -inset-x-1.5 rounded-xl border-4 border-accent transition-shadow ${
                won ? 'shadow-[0_0_28px_6px_var(--accent)]' : ''
              }`}
              style={{ top: 'var(--row)', height: 'var(--row)' }}
            />
          </div>
          <Bulbs />
        </div>
        <Lever ref={lever} onPull={onPull} disabled={disabled} />
      </div>
    </div>
  )
}

function Bulbs() {
  return (
    <div className="flex justify-between px-2 py-3 sm:py-4">
      {Array.from({ length: 11 }, (_, i) => (
        <span key={i} className={`size-2 rounded-full ${i % 2 ? 'bg-[#fff6d6]' : 'bg-accent'}`} />
      ))}
    </div>
  )
}

const Strip = memo(function Strip({ tiles }: { tiles: Option[] }) {
  return tiles.map((option, i) => (
    <div key={i} className="flex flex-col items-center justify-center gap-[4%] px-1" style={{ height: 'var(--row)' }}>
      <VisualTile option={option} size="calc(var(--row) * 0.56)" />
      <span className="max-w-full truncate leading-tight font-bold" style={{ fontSize: 'max(0.7rem, calc(var(--row) * 0.15))' }}>
        {option.label}
      </span>
    </div>
  ))
})
