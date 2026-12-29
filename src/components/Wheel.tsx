import { animate, useReducedMotion, type AnimationPlaybackControls } from 'motion/react'
import { memo, useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { useT } from '../i18n'
import { readableOn } from '../lib/color'
import type { Option } from '../lib/db'
import { icons } from '../lib/icons'
import { imageUrl } from '../lib/image'
import { playTick } from '../lib/sound'
import { segmentAtPointer, segmentPath, targetRotation } from '../lib/wheel'

const RADIUS = 92
const LABEL_LIMIT = 24
const BULBS = 24

export interface WheelHandle {
  /** Spins to segment `index` of `count` and resolves when the wheel has stopped. */
  spin: (index: number, count: number) => Promise<void>
}

export function Wheel({ options, ref }: { options: Option[]; ref: Ref<WheelHandle> }) {
  const t = useT()
  const reducedMotion = useReducedMotion()
  const disc = useRef<HTMLDivElement>(null)
  const pointer = useRef<HTMLDivElement>(null)
  const rotation = useRef(0)
  const animation = useRef<AnimationPlaybackControls>(undefined)

  useEffect(() => () => animation.current?.stop(), [])

  useImperativeHandle(ref, () => ({
    spin(index, count) {
      const from = rotation.current
      const to = targetRotation(from, index, count, reducedMotion ? 0 : 6, Math.random())
      let segment = segmentAtPointer(from, count)
      let kick = 0

      const render = (value: number) => {
        rotation.current = value
        if (disc.current) disc.current.style.transform = `rotate(${value}deg)`
        const next = segmentAtPointer(value, count)
        if (next !== segment) {
          segment = next
          kick = -22
          playTick()
        }
        // The pointer is flicked by each segment edge and springs back.
        kick *= 0.82
        if (pointer.current) pointer.current.style.transform = `rotate(${kick.toFixed(2)}deg)`
      }

      return new Promise((resolve) => {
        const finish = () => {
          kick = 0
          render(to)
          rotation.current = to % 360
          if (pointer.current) pointer.current.style.transform = ''
          resolve()
        }
        if (reducedMotion) return finish()
        animation.current = animate(from, to, {
          duration: 5.5,
          ease: [0.12, 0.7, 0.08, 1],
          onUpdate: render,
          onComplete: finish,
        })
      })
    },
  }), [reducedMotion])

  return (
    <div role="img" aria-label={t.wheelLabel(options.length)} className="relative aspect-square w-full">
      {/* Clipped, because the corners of the rotated square would otherwise widen the page. */}
      <div className="absolute inset-0 overflow-hidden rounded-full">
        <div ref={disc} data-testid="disc" className="size-full will-change-transform">
          <Disc options={options} />
        </div>
      </div>
      <svg viewBox="-100 -100 200 200" className="absolute inset-0" aria-hidden>
        <circle r="13" fill="var(--rim)" />
        <circle r="9.5" fill="var(--accent)" />
      </svg>
      <div ref={pointer} className="absolute top-[-4%] left-1/2 -ml-[5%] w-[10%] origin-[50%_30%]">
        <svg viewBox="0 -4 20 32" className="block w-full" aria-hidden>
          <path d="M10 27L2 11A9 9 0 1 1 18 11Z" fill="var(--accent)" stroke="var(--rim)" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="10" cy="9" r="3" fill="var(--rim)" />
        </svg>
      </div>
    </div>
  )
}

const Disc = memo(function Disc({ options }: { options: Option[] }) {
  const count = options.length
  const segment = 360 / count
  const showLabels = count <= LABEL_LIMIT
  return (
    <svg viewBox="-100 -100 200 200" className="block size-full">
      <circle r="99" fill="var(--rim)" />
      {options.map((option, i) => (
        <path
          key={option.id}
          d={segmentPath(i, count, RADIUS)}
          fill={option.color}
          stroke="var(--rim)"
          strokeWidth={count > 60 ? 0.2 : 0.7}
        />
      ))}
      {options.map((option, i) => (
        <g key={option.id} transform={`rotate(${(i + 0.5) * segment})`}>
          <SegmentContent option={option} segment={segment} showLabel={showLabels} />
        </g>
      ))}
      {Array.from({ length: BULBS }, (_, i) => (
        <circle
          key={i}
          r="1.5"
          cy="-95.5"
          fill={i % 2 ? '#fff6d6' : 'var(--accent)'}
          transform={`rotate(${((i + 0.5) * 360) / BULBS})`}
        />
      ))}
    </svg>
  )
})

/** Draws into a frame where "up" points from the hub to the middle of the segment's rim. */
function SegmentContent({ option, segment, showLabel }: { option: Option; segment: number; showLabel: boolean }) {
  const { visual, label, color, id } = option
  const ink = readableOn(color)
  const chord = segment >= 180 ? Infinity : 2 * 76 * Math.sin((segment * Math.PI) / 360)
  const size = Math.min(24, chord * 0.62)
  const hasVisual = visual.type !== 'none'
  const center = -(RADIUS - 5 - size / 2)

  // Long labels shrink first and are only cut off below a readable size.
  const chars = [...label]
  const start = hasVisual ? RADIUS - 8 - size : RADIUS - 7
  const space = (start - 16) / 0.56
  const largest = Math.min(9, chord * 0.34)
  const fontSize = Math.min(largest, Math.max(4.6, space / chars.length))
  const maxChars = Math.floor(space / fontSize)
  const text = chars.length > maxChars ? `${chars.slice(0, maxChars - 1).join('').trimEnd()}…` : label

  const Icon = visual.type === 'icon' ? icons.get(visual.name) : undefined
  return (
    <>
      {Icon && <Icon x={-size / 2} y={center - size / 2} width={size} height={size} color={ink} />}
      {visual.type === 'emoji' && (
        <text y={center} fontSize={size * 0.85} textAnchor="middle" dominantBaseline="central">
          {visual.char}
        </text>
      )}
      {visual.type === 'image' && (
        <>
          <clipPath id={`clip-${id}`}>
            <circle cy={center} r={size / 2} />
          </clipPath>
          <image
            href={imageUrl(visual)}
            x={-size / 2}
            y={center - size / 2}
            width={size}
            height={size}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#clip-${id})`}
          />
        </>
      )}
      {showLabel && (
        <text
          transform={`rotate(-90) translate(${start} 0)`}
          fontSize={fontSize}
          fontWeight="700"
          fill={ink}
          textAnchor="end"
          dominantBaseline="central"
        >
          {text}
        </text>
      )}
    </>
  )
}
