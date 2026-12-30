import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react-sync'
import { useEffect, useImperativeHandle, useRef, type PointerEvent, type Ref } from 'react'
import { useT } from '../i18n'

// Positions in the SVG's own units.
const HEIGHT = 200
const TOP = 26
const TRAVEL = 148
/** Share of the way down at which letting go triggers the machine. */
const TRIGGER = 0.6

export interface LeverHandle {
  /** Moves the lever all the way down and back up. */
  pull: () => void
}

interface Props {
  onPull: () => void
  disabled: boolean
  ref: Ref<LeverHandle>
}

export function Lever({ onPull, disabled, ref }: Props) {
  const t = useT()
  const reducedMotion = useReducedMotion()
  const arm = useRef<SVGLineElement>(null)
  const knob = useRef<SVGGElement>(null)
  const position = useRef(0)
  const animation = useRef<AnimationPlaybackControls>(undefined)
  const drag = useRef<{ startY: number; from: number }>(undefined)
  // The browser also sends a click after a drag, which must not pull a second time.
  const dragged = useRef(false)

  useEffect(() => () => animation.current?.stop(), [])

  function moveTo(value: number) {
    position.current = value
    const y = TOP + value * TRAVEL
    arm.current?.setAttribute('y2', String(y))
    // Halfway down the ball points at the viewer and looks bigger.
    const scale = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, value)))
    knob.current?.setAttribute('transform', `translate(24 ${y}) scale(${scale})`)
  }

  function release() {
    animation.current?.stop()
    if (reducedMotion) return moveTo(0)
    animation.current = animate(position.current, 0, { type: 'spring', stiffness: 260, damping: 14, onUpdate: moveTo })
  }

  useImperativeHandle(ref, () => ({
    pull() {
      animation.current?.stop()
      if (reducedMotion) return moveTo(0)
      animation.current = animate(position.current, 1, {
        duration: 0.28 * (1 - position.current),
        ease: 'easeIn',
        onUpdate: moveTo,
        onComplete: release,
      })
    },
  }))

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    dragged.current = false
    if (disabled || event.button !== 0) return
    animation.current?.stop()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startY: event.clientY, from: position.current }
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return
    const distance = event.clientY - drag.current.startY
    if (Math.abs(distance) > 5) dragged.current = true
    if (!dragged.current) return
    const scale = HEIGHT / event.currentTarget.getBoundingClientRect().height
    moveTo(Math.min(1, Math.max(0, drag.current.from + (distance * scale) / TRAVEL)))
  }

  function endDrag(trigger: boolean) {
    if (!drag.current) return
    drag.current = undefined
    if (!dragged.current) return
    if (trigger && position.current >= TRIGGER) onPull()
    else release()
  }

  return (
    <button
      type="button"
      aria-label={t.pullLever}
      title={t.pullLever}
      // Not `disabled`: the lever would lose the keyboard focus on every spin.
      aria-disabled={disabled}
      className="w-11 shrink-0 touch-none self-center rounded-xl select-none sm:w-16"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => endDrag(true)}
      onPointerCancel={() => endDrag(false)}
      onClick={(event) => {
        const afterDrag = dragged.current && event.detail > 0
        dragged.current = false
        if (!disabled && !afterDrag) onPull()
      }}
    >
      <svg viewBox={`0 0 48 ${HEIGHT}`} className="block w-full" aria-hidden>
        <defs>
          <linearGradient id="lever-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f3e2ae" />
            <stop offset="0.3" stopColor="#c9a24a" />
            <stop offset="0.6" stopColor="#8a6a24" />
            <stop offset="1" stopColor="#6d5119" />
          </linearGradient>
          <linearGradient id="lever-steel" gradientUnits="userSpaceOnUse" x1="19" y1="0" x2="29" y2="0">
            <stop offset="0" stopColor="#5f6a6c" />
            <stop offset="0.35" stopColor="#f4f7f7" />
            <stop offset="0.6" stopColor="#aab4b5" />
            <stop offset="1" stopColor="#4a5456" />
          </linearGradient>
          <radialGradient id="lever-ball" cx="0.36" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#ff9c86" />
            <stop offset="0.35" stopColor="#d3341f" />
            <stop offset="0.8" stopColor="#8c170c" />
            <stop offset="1" stopColor="#5c0d06" />
          </radialGradient>
        </defs>
        <path d="M0 72H14Q34 74 34 100T14 128H0Z" fill="url(#lever-brass)" />
        <path d="M0 79H12Q27 81 27 100T12 121H0Z" fill="#143630" />
        <line ref={arm} x1="24" y1="100" x2="24" y2={TOP} stroke="url(#lever-steel)" strokeWidth="9" strokeLinecap="round" />
        <circle cx="24" cy="100" r="12" fill="url(#lever-brass)" stroke="#5c4413" />
        <circle cx="24" cy="100" r="5" fill="#8a6a24" stroke="#f3e2ae" strokeWidth="0.8" />
        <g ref={knob} transform={`translate(24 ${TOP})`}>
          <circle r="19" fill="url(#lever-ball)" />
          <ellipse cx="-6" cy="-9" rx="6" ry="3.6" fill="#ffffff" opacity="0.6" transform="rotate(-28 -6 -9)" />
        </g>
      </svg>
    </button>
  )
}
