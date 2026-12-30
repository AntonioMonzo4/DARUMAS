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

/** Inks matched to the user's reference art. */
const INK = '#171310'
const FACE = '#f9eed9'
const SHINE = '#fffdf6'
const GOLD = '#eeb13c' // face frame, flames, kanji (warm gold of the art)
const RED = '#e2402c' // nose + mouth
const PEACH = '#f0c39c' // under-eye crescents

/** Round egg silhouette, slightly narrower at the crown. */
const BODY_PATH =
  'M120 12 C176 12 232 64 233 134 C234 198 188 245 120 246 C52 245 6 198 7 134 C8 64 64 12 120 12 Z'

/** Elegant glossy streak on the upper-left of the crown. */
const GLOSS_PATH =
  'M24 72 C28 40 54 18 94 12 C62 22 42 44 38 76 C36 86 22 84 24 72 Z'

/** Cream face: tall rounded-rectangle framed by a gold border,
 * with red visible around it like the reference art. */
const FACE_PATH =
  'M120 44 C154 44 188 52 197 82 C206 112 204 142 182 158 C166 168 74 168 58 158 C36 142 34 112 43 82 C52 52 86 44 120 44 Z'

/** Fierce angled brows: blunt inner end, arch over the eye, pointed outer tip. */
const BROW_L =
  'M110 70 C98 60 76 61 59 73 C51 78 46 86 52 88 C58 90 62 82 71 75 C83 66 98 67 107 74 C113 77 115 72 110 70 Z'
const BROW_R =
  'M130 70 C142 60 164 61 181 73 C189 78 194 86 188 88 C182 90 178 82 169 75 C157 66 142 67 133 74 C127 77 125 70 130 70 Z'

/** Bold handlebar mustache with prominent spiral curls flanking the mouth. */
const MUSTACHE_L =
  'M103 126 C90 127 76 133 64 141 C52 148 38 146 34 134 C30 121 40 110 51 113 C60 116 59 128 49 129'
const MUSTACHE_R =
  'M137 126 C150 127 164 133 176 141 C188 148 202 146 206 134 C210 121 200 110 189 113 C180 116 181 128 191 129'

/** Feathered flicks below the mustache curls. */
const FLICK_L1 = 'M58 148 C53 153 48 156 43 155'
const FLICK_L2 = 'M70 150 C66 155 61 158 57 157'
const FLICK_R1 = 'M182 148 C187 153 192 156 197 155'
const FLICK_R2 = 'M170 150 C174 155 179 158 183 157'

/** Tall rising gold flames flanking the belly kanji, like the reference art. */
const FLAME_PATH = 'M0 36 C -13 18 -14 -10 -4 -34 C 4 -14 10 14 5.5 36 Z'

const FLAMES = [
  { x: 90, y: 206, rot: -2, s: 1.15 },
  { x: 64, y: 202, rot: -8, s: 1.25 },
  { x: 42, y: 190, rot: -18, s: 1.1 },
  { x: 150, y: 206, rot: 2, s: 1.15 },
  { x: 176, y: 202, rot: 8, s: 1.25 },
  { x: 198, y: 190, rot: 18, s: 1.1 },
]

/** Viewer-facing eye centers. First painted eye = viewer's right (doll's left). */
const EYE_L = { x: 84, y: 92 }
const EYE_R = { x: 156, y: 92 }

function Eye({ cx, cy, painted }: { cx: number; cy: number; painted: boolean }) {
  return (
    <g>
      {/* Peach under-eye crescent, like the reference art */}
      <path
        d={`M${cx - 13} ${cy + 20} Q${cx} ${cy + 28} ${cx + 13} ${cy + 20}`}
        fill="none"
        stroke={PEACH}
        strokeWidth={4}
        strokeLinecap="round"
      />
      <AnimatePresence>
        {painted ? (
          /* Painted eye: black pupil with two white shine dots */
          <motion.g
            key="pupil"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 17 }}
          >
            <circle cx={cx} cy={cy} r={19} fill={INK} />
            <circle cx={cx - 6.5} cy={cy - 7} r={4} fill={SHINE} />
            <circle cx={cx + 5.5} cy={cy + 6} r={2.3} fill={SHINE} />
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
              r={19}
              fill={FACE}
              stroke={INK}
              strokeWidth={3}
            />
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  )
}

/** Ink dabs that pop around the eye while it is being painted. */
const PAINT_DABS = [
  { dx: -21, dy: -23, r: 2.2 },
  { dx: 23, dy: -17, r: 1.8 },
  { dx: 26, dy: 13, r: 2.4 },
  { dx: -13, dy: 26, r: 1.9 },
  { dx: 6, dy: -29, r: 2.1 },
]

function BrushStroke({ x, y, playKey }: { x: number; y: number; playKey: number }) {
  const r = 26.5
  return (
    <AnimatePresence mode="wait">
      <motion.g key={playKey}>
        {/* Brush sweeping in a circle around the eye, like painting the rim */}
        <motion.path
          d={`M ${x - r} ${y} a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0`}
          fill="none"
          stroke={GOLD}
          strokeWidth={4}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.9 }}
          animate={{ pathLength: 1, opacity: [0.9, 0.9, 0] }}
          transition={{
            pathLength: { duration: 0.7, ease: 'easeInOut' },
            opacity: { duration: 1, times: [0, 0.72, 1], delay: 0.4 },
          }}
        />
        {/* Fresh ink dabs popping around the eye */}
        {PAINT_DABS.map((d, i) => (
          <motion.circle
            key={i}
            cx={x + d.dx}
            cy={y + d.dy}
            r={d.r}
            fill={INK}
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
          <radialGradient id={gradId} cx="38%" cy="26%" r="82%">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="48%" stopColor={pal.body} />
            <stop offset="100%" stopColor={pal.dark} />
          </radialGradient>
        </defs>

        {/* Body: radial shading (bright centre, dark rim) + dark outline */}
        <path
          d={BODY_PATH}
          fill={`url(#${gradId})`}
          stroke={pal.dark}
          strokeWidth={4}
        />

        {/* Glossy crown streak + flames, clipped to the silhouette */}
        <g clipPath={`url(#${clipId})`}>
          <path d={GLOSS_PATH} fill="#f9c4bd" opacity={0.8} />
          {FLAMES.map((f, i) => (
            <path
              key={i}
              d={FLAME_PATH}
              fill={GOLD}
              transform={`translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.s})`}
            />
          ))}
        </g>

        {/* Cream face framed by a gold border */}
        <path
          d={FACE_PATH}
          fill={FACE}
          stroke={GOLD}
          strokeWidth={7}
        />

        {/* Fierce angled brows */}
        <g fill={INK} stroke={INK} strokeWidth={3.5} strokeLinejoin="round">
          <path d={BROW_L} />
          <path d={BROW_R} />
        </g>

        {/* Eyes: empty circle or big black pupil with white shine dots */}
        <Eye cx={EYE_L.x} cy={EYE_L.y} painted={leftPainted} />
        <Eye cx={EYE_R.x} cy={EYE_R.y} painted={rightPainted} />

        {/* Bold handlebar mustache with feathered flicks */}
        <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
          <path d={MUSTACHE_L} strokeWidth={10.5} />
          <path d={MUSTACHE_R} strokeWidth={10.5} />
          <path d={FLICK_L1} strokeWidth={5} />
          <path d={FLICK_L2} strokeWidth={4.5} />
          <path d={FLICK_R1} strokeWidth={5} />
          <path d={FLICK_R2} strokeWidth={4.5} />
        </g>

        {/* Red nose + frowning mouth, clearly visible above the mustache */}
        <path
          d="M112 106 Q120 100 128 106"
          fill="none"
          stroke={RED}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M107 117 C112 109 128 109 133 117"
          fill="none"
          stroke={RED}
          strokeWidth={6.5}
          strokeLinecap="round"
        />

        {/* Belly kanji: big warm gold, framed by rising flames */}
        <text
          x={120}
          y={206}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Yuji Syuku', 'Zen Maru Gothic', 'Noto Serif JP', serif"
          fontWeight={400}
          fontSize={58}
          fill={GOLD}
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

/**
 * Static SVG markup for the current daruma design — used by the share
 * cards so exported images always match the in-app artwork.
 */
export function darumaSvgMarkup({
  eyes,
  color,
  kanji = '続',
}: {
  eyes: 0 | 1 | 2
  color: string
  kanji?: string
}): string {
  const pal = paletteOf(color)
  const uid = `s${Math.random().toString(36).slice(2, 8)}`
  const eye = (cx: number, cy: number, painted: boolean) => {
    const under = `<path d="M${cx - 14} ${cy + 21} Q${cx} ${cy + 29} ${cx + 14} ${cy + 21}" fill="none" stroke="${PEACH}" stroke-width="4" stroke-linecap="round"/>`
    if (painted) {
      return `${under}<circle cx="${cx}" cy="${cy}" r="19" fill="${INK}"/><circle cx="${cx - 6.5}" cy="${cy - 7}" r="4" fill="${SHINE}"/><circle cx="${cx + 5.5}" cy="${cy + 6}" r="2.3" fill="${SHINE}"/>`
    }
    return `${under}<circle cx="${cx}" cy="${cy}" r="19" fill="${FACE}" stroke="${INK}" stroke-width="3"/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VB_W} ${VB_H}" width="${VB_W}" height="${VB_H}">
<defs>
<clipPath id="c${uid}"><path d="${BODY_PATH}"/></clipPath>
<radialGradient id="g${uid}" cx="38%" cy="26%" r="82%">
<stop offset="0%" stop-color="${pal.light}"/><stop offset="48%" stop-color="${pal.body}"/><stop offset="100%" stop-color="${pal.dark}"/>
</radialGradient>
</defs>
<path d="${BODY_PATH}" fill="url(#g${uid})" stroke="${pal.dark}" stroke-width="4"/>
<g clip-path="url(#c${uid})">
<path d="${GLOSS_PATH}" fill="#f9c4bd" opacity="0.8"/>
${FLAMES.map((f) => `<path d="${FLAME_PATH}" fill="${GOLD}" transform="translate(${f.x} ${f.y}) rotate(${f.rot}) scale(${f.s})"/>`).join('')}
</g>
<path d="${FACE_PATH}" fill="${FACE}" stroke="${GOLD}" stroke-width="7"/>
<g fill="${INK}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
<path d="${BROW_L}"/><path d="${BROW_R}"/>
</g>
${eye(EYE_L.x, EYE_L.y, eyes >= 2)}${eye(EYE_R.x, EYE_R.y, eyes >= 1)}
<g fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round">
<path d="${MUSTACHE_L}" stroke-width="10.5"/><path d="${MUSTACHE_R}" stroke-width="10.5"/>
<path d="${FLICK_L1}" stroke-width="5"/><path d="${FLICK_L2}" stroke-width="4.5"/>
<path d="${FLICK_R1}" stroke-width="5"/><path d="${FLICK_R2}" stroke-width="4.5"/>
</g>
<path d="M112 106 Q120 100 128 106" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>
<path d="M107 117 C112 109 128 109 133 117" fill="none" stroke="${RED}" stroke-width="6.5" stroke-linecap="round"/>
<text x="120" y="206" text-anchor="middle" dominant-baseline="central" font-family="serif" font-weight="400" font-size="58" fill="${GOLD}">${kanji}</text>
</svg>`
}
