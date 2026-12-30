import confetti from 'canvas-confetti'
import { motion, useReducedMotion } from 'motion/react-sync'
import { useEffect, useRef } from 'react'
import { useT } from '../i18n'
import type { Option } from '../lib/db'
import { Dialog } from './Dialog'
import { VisualTile } from './Visual'

interface Props {
  option: Option
  /** Missing when nothing is left to draw. */
  onAgain?: () => void
  onClose: () => void
}

export function ResultDialog({ option, onAgain, onClose }: Props) {
  const t = useT()
  const reducedMotion = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    // The canvas sits inside the dialog because a modal dialog covers everything else on the page.
    const fire = confetti.create(canvas.current!, { resize: true, disableForReducedMotion: true })
    const colors = [option.color, '#f5c21b', '#ffffff']
    void fire({ particleCount: 90, angle: 60, spread: 70, startVelocity: 55, origin: { x: 0, y: 0.75 }, colors })
    void fire({ particleCount: 90, angle: 120, spread: 70, startVelocity: 55, origin: { x: 1, y: 0.75 }, colors })
    return () => fire.reset()
  }, [option])

  return (
    <Dialog label={`${t.result}: ${option.label}`} onClose={onClose} className="overflow-visible text-center">
      <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-10 h-dvh w-screen" />
      <motion.div
        className="flex flex-col items-center"
        initial={reducedMotion ? false : { scale: 0.6, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 17 }}
      >
        <VisualTile option={option} size={option.visual.type === 'none' ? 72 : 168} />
        <p aria-live="polite" data-testid="result" className="mt-5 text-4xl font-extrabold tracking-tight text-balance wrap-anywhere">
          {option.label}
        </p>
      </motion.div>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        {onAgain && (
          <button type="button" autoFocus className="btn-primary flex-1" onClick={onAgain}>
            {t.again}
          </button>
        )}
        <button type="button" className="btn flex-1" onClick={onClose}>
          {t.close}
        </button>
      </div>
    </Dialog>
  )
}
