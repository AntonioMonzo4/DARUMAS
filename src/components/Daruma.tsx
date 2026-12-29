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

/** Mingei (folk-art) palette: flat inks, no gradients. */
const INK = '#1b1512'
const CREAM = '#f9efdc'
const GOLD = '#eab543'
/** Traditional face accents (as on classic temple daruma). */
const RED = '#d92b1f'
const RING_GOLD = '#f2ce3e'

/** Flat-bottomed daruma silhouette: rounded crown, weighted wide base. */
const BODY_PATH =
  'M52 242 L188 242 C210 242 224 226 226 204 C228 172 220 126 204 92 C188 56 158 32 120 32 C82 32 52 56 36 92 C20 126 12 172 14 204 C16 226 30 242 52 242 Z'

/**
 * Cream face field, dominant like a traditional daruma.
 * The chin is scalloped: the body color pokes up at the center
 * and the white dips down in two lobes, like painted temple daruma.
 */
const FACE_FILL_PATH =
  'M120 68 C108 58 90 50 76 56 C58 61 46 78 46 104 C46 134 58 158 78 168 C88 173 100 166 108 160 C112 157 116 158 120 158 C124 158 128 157 132 160 C140 166 152 173 162 168 C182 158 194 134 194 104 C194 78 182 61 164 56 C150 50 132 58 120 68 Z'

/** Ink outline only along the top and sides — the white meets the body
 * color directly at the chin, without a dark line (no "second lip"). */
const FACE_OUTLINE_PATH =
  'M78 168 C58 158 46 134 46 104 C46 78 58 61 76 56 C90 50 108 58 120 68 C132 58 150 50 164 56 C182 61 194 78 194 104 C194 134 182 158 162 168'

/** Viewer-facing eye centers. First painted eye = viewer's right (doll's left). */
const EYE_L = { x: 86, y: 104 }
const EYE_R = { x: 154, y: 104 }

function Eye({ cx, cy, painted }: { cx: number; cy: number; painted: boolean }) {
  return (
    <g>
      {/* Thick yellow ring around the eye, like classic daruma */}
      <circle cx={cx} cy={cy} r={29} fill={RING_GOLD} />
      <circle cx={cx} cy={cy} r={20} fill={CREAM} stroke={INK} strokeWidth={4} />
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
            <circle cx={cx} cy={cy} r={15.5} fill={INK} />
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

        {/* Big traditional face field (chin meets the body color directly) */}
        <path d={FACE_FILL_PATH} fill={CREAM} />
        <path
          d={FACE_OUTLINE_PATH}
          fill="none"
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Forehead knot (traditional daruma ornament) */}
        <path d="M120 44 C114 52 114 63 120 71 C126 63 126 52 120 44 Z" fill={INK} />
        <path
          d="M113 50 C108 45 110 40 115 41"
          fill="none"
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <path
          d="M127 50 C132 45 130 40 125 41"
          fill="none"
          stroke={INK}
          strokeWidth={4}
          strokeLinecap="round"
        />

        {/* Ornate feathered brows: tapered filled wings hugging the eyes */}
        <g fill={INK}>
          <path d="M114 74 C104 59 82 51 66 58 C51 65 44 82 45 100 C45 109 52 114 59 109 C53 100 53 86 61 76 C72 63 95 63 110 77 Z" />
          <path d="M126 74 C136 59 158 51 174 58 C189 65 196 82 195 100 C195 109 188 114 181 109 C187 100 187 86 179 76 C168 63 145 63 130 77 Z" />
        </g>
        {/* Brow comb feathers, sprouting over the body at the temples */}
        <g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round">
          <path d="M53 101 C47 104 42 108 39 114" />
          <path d="M51 108 C45 111 41 116 38 122" />
          <path d="M54 114 C50 117 48 121 47 125" />
          <path d="M187 101 C193 104 198 108 201 114" />
          <path d="M189 108 C195 111 199 116 202 122" />
          <path d="M186 114 C190 117 192 121 193 125" />
        </g>

        {/* Eyes: thick yellow ring, cream sclera, big black pupil when painted */}
        <Eye cx={EYE_L.x} cy={EYE_L.y} painted={leftPainted} />
        <Eye cx={EYE_R.x} cy={EYE_R.y} painted={rightPainted} />

        {/* Red nose: two humps right below the eyes */}
        <g fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round">
          <path d="M104 130 Q112 118 120 128" />
          <path d="M124 128 Q132 118 140 130" />
        </g>

        {/* Thin red whisker curves above the mouth */}
        <g fill="none" stroke={RED} strokeWidth={4} strokeLinecap="round">
          <path d="M98 131 C90 128 82 131 76 136" />
          <path d="M142 131 C150 128 158 131 164 136" />
        </g>

        {/* Wide red mouth line */}
        <path
          d="M74 140 Q120 134 166 140"
          fill="none"
          stroke={RED}
          strokeWidth={6.5}
          strokeLinecap="round"
        />

        {/* Chin stubble strokes, arcing over the scalloped chin */}
        <g stroke={INK} strokeWidth={3} strokeLinecap="round">
          <path d="M84 165 L87 160" />
          <path d="M95 163 L98 158" />
          <path d="M105 158 L107 153" />
          <path d="M115 154 L117 149" />
          <path d="M125 154 L127 149" />
          <path d="M135 158 L137 153" />
          <path d="M145 163 L148 158" />
          <path d="M155 165 L158 160" />
        </g>

        {/* Cheek curls + whisker lines at the outer edges */}
        <g fill="none" stroke={INK} strokeLinecap="round">
          <path d="M64 124 C54 121 48 128 52 138 C56 146 66 145 69 138" strokeWidth={6.5} />
          <path d="M62 144 C56 149 52 156 52 163" strokeWidth={3.5} />
          <path d="M70 150 C64 155 62 160 61 165" strokeWidth={3.5} />
          <path d="M176 124 C186 121 192 128 188 138 C184 146 174 145 171 138" strokeWidth={6.5} />
          <path d="M178 144 C184 149 188 156 188 163" strokeWidth={3.5} />
          <path d="M170 150 C176 155 178 160 179 165" strokeWidth={3.5} />
        </g>

        {/* Belly kanji: flat gold with ink outline */}
        <text
          x={120}
          y={218}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Zen Maru Gothic', 'Noto Serif JP', serif"
          fontWeight={700}
          fontSize={40}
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
