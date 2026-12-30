import { useEffect, useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { paletteOf } from '../types'

interface DarumaProps {
  eyes: 0 | 1 | 2
  color: string
  kanji?: string
  size?: number
  animatePaint?: boolean
  className?: string
}

const VB_W = 240
const VB_H = 252

/** Inks for the temple-daruma look (based on the user's reference art). */
const INK = '#171310'
const FACE = '#f7ead2'
const SHINE = '#fffdf6'
const GOLD = '#eab543'
const RED = '#e2402c'
const PEACH = '#eec39a' // under-eye + brow shadows

/** Round daruma silhouette, weighted base. */
const BODY_PATH =
  'M120 24 C178 24 232 72 232 136 C232 196 184 244 120 244 C56 244 8 196 8 136 C8 72 62 24 120 24 Z'

/** Glossy highlight streak on the top-left of the crown. */
const GLOSS_PATH =
  'M50 100 C54 64 82 40 120 34 C88 44 66 66 60 102 C57 110 48 108 50 100 Z'

/** Big cream face field, framed by a thick gold border. */
const FACE_PATH =
  'M120 36 C174 36 214 72 214 118 C214 160 182 192 120 192 C58 192 26 160 26 118 C26 72 66 36 120 36 Z'

/** Fierce brows: thick inner end, pointed outer tip (shadow drawn behind). */
const BROW_L =
  'M110 54 C90 47 62 56 46 80 C40 87 39 97 46 95 C53 93 57 83 69 74 C82 63 99 63 111 70 C119 74 119 57 110 54 Z'
const BROW_R =
  'M130 54 C150 47 178 56 194 80 C200 87 201 97 194 95 C187 93 183 83 171 74 C158 63 141 63 129 70 C121 74 121 57 130 54 Z'

/** Bold curled handlebar mustache, one stroke per side (gap at the center
 * leaves the red nose and mouth visible). */
const MUSTACHE_L =
  'M102 150 C90 148 76 155 64 165 C50 176 35 170 35 155 C35 142 49 135 59 142 C68 148 65 161 54 160'
const MUSTACHE_R =
  'M138 150 C150 148 164 155 176 165 C190 176 205 170 205 155 C205 142 191 135 181 142 C172 148 175 161 186 160'

/** Feathered flicks below the mustache curls. */
const FLICK_L = 'M62 180 C55 187 45 189 39 184'
const FLICK_R = 'M178 180 C185 187 195 189 201 184'

/** Gold flame (tip up, bulging outward) flanking the belly kanji. */
const FLAME_PATH = 'M0 32 C -13 16 -14 -8 -4 -30 C 3 -14 9 12 6 32 Z'

const FLAMES = [
  { x: 100, y: 227, rot: -4, s: 0.92 },
  { x: 76, y: 214, rot: -14, s: 1.1 },
  { x: 54, y: 202, rot: -28, s: 1.05 },
  { x: 140, y: 227, rot: 4, s: 0.92 },
  { x: 164, y: 214, rot: 14, s: 1.1 },
  { x: 186, y: 202, rot: 28, s: 1.05 },
]

/** Viewer-facing eye centers. First painted eye = viewer's right (doll's left). */
const EYE_L = { x: 86, y: 104 }
const EYE_R = { x: 154, y: 104 }

function Eye({ cx, cy, painted }: { cx: number; cy: number; painted: boolean }) {
  return (
    <g>
      {/* Under-eye crescent shadow, like classic daruma painting */}
      <path
        d={`M${cx - 16} ${cy + 26} Q${cx} ${cy + 37} ${cx + 16} ${cy + 26}`}
        fill="none"
        stroke={PEACH}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <AnimatePresence>
        {painted ? (
          /* Painted eye: big black pupil with two white shine dots */
          <motion.g
            key="pupil"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 17 }}
          >
            <circle cx={cx} cy={cy} r={25} fill={INK} />
            <circle cx={cx - 8} cy={cy - 9} r={4.8} fill={SHINE} />
            <circle cx={cx + 7} cy={cy + 7} r={2.6} fill={SHINE} />
          </motion.g>
        ) : (
          /* Unpainted eye: empty circle waiting to be filled in */
          <motion.g
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <circle
              cx={cx}
              cy={cy}
              r={25}
              fill={FACE}
              stroke={INK}
              strokeWidth={3.5}
            />
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  )
}

function BrushStroke({ x, y, playKey }: { x: number; y: number; playKey: number }) {
  return (
    <AnimatePresence mode="wait">
      <motion.g key={playKey}>
        <motion.path
          d={`M ${x - 30} ${y + 16} Q ${x - 6} ${y - 26} ${x + 34} ${y - 12}`}
          fill="none"
          stroke={GOLD}
          strokeWidth={9}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={{ pathLength: 1, opacity: [1, 1, 0] }}
          transition={{
            pathLength: { duration: 0.45, ease: 'easeOut' },
            opacity: { duration: 0.7, times: [0, 0.55, 1], delay: 0.35 },
          }}
        />
        <motion.circle
          cx={x}
          cy={y}
          r={28}
          fill="none"
          stroke={GOLD}
          strokeWidth={3}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          initial={{ scale: 0.4, opacity: 0.9 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ duration: 0.55, delay: 0.2, ease: 'easeOut' }}
        />
      </motion.g>
    </AnimatePresence>
  )
}

export function Daruma({
  eyes,
  color,
  kanji = '続',
  size = 160,
  animatePaint = false,
  className,
}: DarumaProps) {
  const uid = useId().replace(/[:]/g, '')
  const pal = paletteOf(color)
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

  const rightPainted = eyes >= 1
  const leftPainted = eyes >= 2

  const height = Math.round(size * (VB_H / VB_W))
  const clipId = `clip${uid}`
  const gradId = `grad${uid}`

  return (
    <div
      className={`daruma-img ${className ?? ''}`}
      style={{ width: size, height }}
      role="img"
      aria-label={`Daruma con ${eyes} de 2 ojos pintados`}
    >
      <svg
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        width="100%"
        height="100%"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={BODY_PATH} />
          </clipPath>
          <linearGradient id={gradId} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="45%" stopColor={pal.body} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>

        {/* Body: soft vertical shading + dark outline, like painted temple daruma */}
        <path
          d={BODY_PATH}
          fill={`url(#${gradId})`}
          stroke={pal.dark}
          strokeWidth={3.5}
        />

        {/* Glossy crown highlight + flames, clipped to the silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <path d={GLOSS_PATH} fill="#ffffff" opacity={0.45} />
          {FLAMES.map((f, i) => (
            <path
              key={i}
              d={FLAME_PATH}
              fill={GOLD}
              transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.s})`}
            />
          ))}
        </g>

        {/* Cream face framed by a thick gold border */}
        <path
          d={FACE_PATH}
          fill={FACE}
          stroke={GOLD}
          strokeWidth={10}
        />

        {/* Fierce brows, with a soft peach shadow underneath */}
        <g stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
          <path d={BROW_L} fill={PEACH} stroke={PEACH} strokeWidth={2.5} transform="translate(0 4)" />
          <path d={BROW_R} fill={PEACH} stroke={PEACH} strokeWidth={2.5} transform="translate(0 4)" />
          <path d={BROW_L} fill={INK} />
          <path d={BROW_R} fill={INK} />
        </g>

        {/* Eyes: empty circle or big black pupil with white shine dots */}
        <Eye cx={EYE_L.x} cy={EYE_L.y} painted={leftPainted} />
        <Eye cx={EYE_R.x} cy={EYE_R.y} painted={rightPainted} />

        {/* Red nose arc between the eyes and the mustache */}
        <path
          d="M110 144 Q120 137 130 144"
          fill="none"
          stroke={RED}
          strokeWidth={5}
          strokeLinecap="round"
        />

        {/* Bold red frowning mouth */}
        <path
          d="M102 169 C110 158 130 158 138 169"
          fill="none"
          stroke={RED}
          strokeWidth={6.5}
          strokeLinecap="round"
        />

        {/* Big curled handlebar mustache with feathered flicks */}
        <g fill="none" stroke={INK} strokeLinecap="round">
          <path d={MUSTACHE_L} strokeWidth={15} />
          <path d={MUSTACHE_R} strokeWidth={15} />
          <path d={FLICK_L} strokeWidth={6} />
          <path d={FLICK_R} strokeWidth={6} />
        </g>

        {/* Belly kanji: flat gold with ink outline, flanked by gold flames */}
        <text
          x={120}
          y={212}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Yuji Syuku', 'Zen Maru Gothic', 'Noto Serif JP', serif"
          fontWeight={700}
          fontSize={42}
          fill={GOLD}
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
          paintOrder="stroke"
        >
          {kanji}
        </text>

        {showBrush && brushKey !== null && (
          <BrushStroke x={brushEye.x} y={brushEye.y} playKey={brushKey} />
        )}
      </svg>
    </div>
  )
}

export default Daruma
