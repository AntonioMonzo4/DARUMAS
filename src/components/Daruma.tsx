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

/** Flat (mingei) inks: solid fills only, no gradients. */
const INK = '#171310'
const FACE = '#fcf8ef'
const WHITE = '#fffdf6'
const TAN = '#dfa96e' // fur wisps, head highlight, feather barbs
const GOLD = '#eab543' // belly kanji
const RED = '#e2402c' // nose + mouth

/** Round, flat-bodied daruma: wide silhouette, weighted base. */
const BODY_PATH =
  'M120 24 C178 24 232 72 232 136 C232 196 184 244 120 244 C56 244 8 196 8 136 C8 72 62 24 120 24 Z'

/** Big white face field. No outline: white meets the body color directly. */
const FACE_PATH =
  'M120 36 C174 36 214 72 214 118 C214 160 182 192 120 192 C58 192 26 160 26 118 C26 72 66 36 120 36 Z'

/** Tan fur wisp (vertical crescent leaf), placed radially along the base. */
const WISP_PATH = 'M0 -24 C -14 -9 -14 9 0 24 C 9 8 9 -8 0 -24 Z'

/** Radial fan of six tan wisps around the bottom (gap in the middle for the kanji). */
const WISPS = [
  { x: 49, y: 177, rot: 60, s: 1 },
  { x: 72, y: 202, rot: 36, s: 1.1 },
  { x: 87, y: 211, rot: 24, s: 0.9 },
  { x: 191, y: 177, rot: -60, s: 1 },
  { x: 168, y: 202, rot: -36, s: 1.1 },
  { x: 153, y: 211, rot: -24, s: 0.9 },
]

/** Big black comma wings on the cheeks (classic daruma whiskers). */
const WING_L =
  'M44 110 C40 132 48 154 74 168 C82 172 89 164 81 159 C61 148 54 133 52 113 C51 105 45 103 44 110 Z'
const WING_R =
  'M196 110 C200 132 192 154 166 168 C158 172 151 164 159 159 C179 148 186 133 188 113 C189 105 195 103 196 110 Z'

/** Thick black brows arcing over each eye, feathered at the inner end. */
const BROW_L =
  'M114 55 C90 53 62 66 46 88 C41 95 49 101 55 95 C68 77 88 66 112 65 C119 64 120 56 114 55 Z'
const BROW_R =
  'M126 55 C150 53 178 66 194 88 C199 95 191 101 185 95 C172 77 152 66 128 65 C121 64 120 56 126 55 Z'

/** Viewer-facing eye centers. First painted eye = viewer's right (doll's left). */
const EYE_L = { x: 86, y: 106 }
const EYE_R = { x: 154, y: 106 }

function Eye({ cx, cy, painted }: { cx: number; cy: number; painted: boolean }) {
  return (
    <g>
      {/* Wide tan ring around the eye, like classic daruma */}
      <circle cx={cx} cy={cy} r={33} fill={TAN} />
      <circle cx={cx} cy={cy} r={23} fill={WHITE} stroke={INK} strokeWidth={3.5} />
      <AnimatePresence>
        {painted && (
          <motion.g
            key="pupil"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 17 }}
          >
            <circle cx={cx} cy={cy} r={15} fill={INK} />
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
        </defs>

        {/* Body: flat folk-art fill, no gradient */}
        <path d={BODY_PATH} fill={pal.body} />

        {/* Flat shading, head highlight and fur wisps, all inside the silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <circle cx={-42} cy={152} r={122} fill={pal.dark} />
          <ellipse
            cx={74}
            cy={47}
            rx={32}
            ry={15}
            fill={TAN}
            transform="rotate(-38 74 47)"
          />
          {WISPS.map((w, i) => (
            <path
              key={i}
              d={WISP_PATH}
              fill={TAN}
              transform={`translate(${w.x} ${w.y}) rotate(${w.rot}) scale(${w.s})`}
            />
          ))}
        </g>

        {/* Big white face field (no outline: white meets the body color directly) */}
        <path d={FACE_PATH} fill={FACE} />

        {/* Black comma wings on the cheeks, with tan feather barbs */}
        <g>
          <path d={WING_L} fill={INK} />
          <path d={WING_R} fill={INK} />
          <g stroke={TAN} strokeWidth={3} strokeLinecap="round">
            <path d="M45 116 L51 121" />
            <path d="M44 129 L52 135" />
            <path d="M48 143 L56 149" />
            <path d="M195 116 L189 121" />
            <path d="M196 129 L188 135" />
            <path d="M192 143 L184 149" />
          </g>
        </g>

        {/* Thick feathered brows hugging the top of each eye */}
        <g>
          <path d={BROW_L} fill={INK} />
          <path d={BROW_R} fill={INK} />
          <g stroke={TAN} strokeWidth={3} strokeLinecap="round">
            <path d="M100 55 L101 63" />
            <path d="M92 57 L93 65" />
            <path d="M84 60 L85 68" />
            <path d="M140 55 L139 63" />
            <path d="M148 57 L147 65" />
            <path d="M156 60 L155 68" />
          </g>
        </g>

        {/* Eyes: wide tan ring, white sclera, big black pupil when painted */}
        <Eye cx={EYE_L.x} cy={EYE_L.y} painted={leftPainted} />
        <Eye cx={EYE_R.x} cy={EYE_R.y} painted={rightPainted} />

        {/* Red nose: two humps right below the eyes */}
        <path
          d="M102 150 Q111 138 120 148 Q129 138 138 150"
          fill="none"
          stroke={RED}
          strokeWidth={6}
          strokeLinecap="round"
        />

        {/* Wide red frowning mouth */}
        <path
          d="M94 166 C107 158 133 158 146 166"
          fill="none"
          stroke={RED}
          strokeWidth={7}
          strokeLinecap="round"
        />

        {/* Chin beard strokes, fanning out below the mouth */}
        <g stroke={INK} strokeWidth={3} strokeLinecap="round">
          <path d="M101 172 L95 181" />
          <path d="M110 174 L106 183" />
          <path d="M119 175 L117 184" />
          <path d="M139 172 L145 181" />
          <path d="M130 174 L134 183" />
          <path d="M121 175 L123 184" />
        </g>

        {/* Belly kanji: flat gold with ink outline, framed by the fur wisps */}
        <text
          x={120}
          y={214}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Zen Maru Gothic', 'Noto Serif JP', serif"
          fontWeight={700}
          fontSize={36}
          fill={GOLD}
          stroke={INK}
          strokeWidth={5}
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
