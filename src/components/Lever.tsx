import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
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
    knob.current?.setAttribute('transform', `translate(24 ${y})`)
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
        <rect x="-8" y="78" width="38" height="44" rx="10" fill="var(--rim)" />
        <line ref={arm} x1="24" y1="100" x2="24" y2={TOP} stroke="var(--muted)" strokeWidth="8" strokeLinecap="round" />
        <circle cx="24" cy="100" r="9" fill="var(--accent)" />
        <g ref={knob} transform={`translate(24 ${TOP})`}>
          <circle r="18" fill="#f2542d" stroke="var(--rim)" strokeWidth="3" />
          <circle cx="-6" cy="-6" r="4.5" fill="#ffffff" opacity="0.6" />
        </g>
      </svg>
    </button>
  )
}
