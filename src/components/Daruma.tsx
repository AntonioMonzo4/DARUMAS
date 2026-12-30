import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { colorKeyOf } from '../types'

interface DarumaProps {
  eyes: 0 | 1 | 2
  color: string
  kanji?: string
  size?: number
  animatePaint?: boolean
  className?: string
}

/** Eye centres in the reference image, as % of the square. */
const EYE_L = { x: 34.6, y: 35.6 } // viewer's left (doll's right)
const EYE_R = { x: 65.2, y: 35.6 } // viewer's right (doll's left) — painted first
const PUPIL_R = 6.9 // pupil radius, % of the square

/** Ink dabs that pop around the eye while it is being painted. */
const PAINT_DABS = [
  { dx: -8, dy: -8.5, r: 0.8 },
  { dx: 8.5, dy: -6, r: 0.65 },
  { dx: 9.5, dy: 4.5, r: 0.9 },
  { dx: -5, dy: 9.5, r: 0.7 },
  { dx: 2, dy: -11, r: 0.75 },
]

/** Gold brush sweeping in a circle + fresh ink dabs, like real painting. */
function PaintStroke({ x, y, playKey }: { x: number; y: number; playKey: number }) {
  const r = PUPIL_R + 2.4
  return (
    <AnimatePresence mode="wait">
      <motion.g key={playKey}>
        <motion.path
          d={`M ${x - r} ${y} a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0`}
          fill="none"
          stroke="#eeb13c"
          strokeWidth={1.1}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.9 }}
          animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
          transition={{
            pathLength: { duration: 0.7, ease: 'easeInOut' },
            opacity: { duration: 1, times: [0, 0.72, 1], delay: 0.4 },
          }}
        />
        {PAINT_DABS.map((d, i) => (
          <motion.circle
            key={i}
            cx={x + d.dx}
            cy={y + d.dy}
            r={d.r}
            fill="#171310"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.3, 1], opacity: [0, 0.85, 0] }}
            transition={{ duration: 0.6, delay: 0.28 + i * 0.09, ease: 'easeOut' }}
          />
        ))}
      </motion.g>
    </AnimatePresence>
  )
}

/**
 * El daruma es la imagen original del usuario, usada tal cual.
 * Solo cambian el color y los ojos sin pintar (generados desde esa misma imagen).
 */
export function Daruma({
  eyes,
  color,
  kanji = '続',
  size = 160,
  animatePaint = false,
  className,
}: DarumaProps) {
  const [paintTick, setPaintTick] = useState(0)
  const [prevEyes, setPrevEyes] = useState(eyes)

  if (prevEyes !== eyes) {
    setPrevEyes(eyes)
    if (animatePaint && eyes > 0) setPaintTick((t) => t + 1)
  }

  const [introDone, setIntroDone] = useState(!animatePaint)
  useEffect(() => {
    if (animatePaint && !introDone && eyes > 0) {
      const t = window.setTimeout(() => setIntroDone(true), 900)
      return () => window.clearTimeout(t)
    }
  }, [animatePaint, introDone, eyes])

  const showBrush = animatePaint && (paintTick > 0 || !introDone)
  // Paint order: viewer's right first, then viewer's left.
  const brushEye = eyes >= 2 ? EYE_L : EYE_R
  const brushKey = paintTick > 0 ? paintTick : -1

  const src = `/daruma/${colorKeyOf(color)}/eyes-${eyes}.png`

  return (
    <div
      className={`daruma-img ${className ?? ''}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Daruma ${kanji} con ${eyes} de 2 ojos pintados`}
    >
      <img
        src={src}
        width={size}
        height={size}
        alt=""
        draggable={false}
        style={{ display: 'block', width: '100%', height: '100%' }}
      />

      {showBrush && (
        <svg
          viewBox="0 0 100 100"
          width="100%"
          height="100%"
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
        >
          {/* Pupil popping in like fresh paint while the brush sweeps */}
          <motion.g
            key={`pupil-${brushKey}`}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 17 }}
          >
            <circle cx={brushEye.x} cy={brushEye.y} r={PUPIL_R} fill="#171310" />
            <circle cx={brushEye.x - 2.35} cy={brushEye.y - 2.55} r={1.45} fill="#fffdf6" />
            <circle cx={brushEye.x + 2} cy={brushEye.y + 2.2} r={0.85} fill="#fffdf6" />
          </motion.g>
          <PaintStroke x={brushEye.x} y={brushEye.y} playKey={brushKey} />
        </svg>
      )}
    </div>
  )
}

export default Daruma
