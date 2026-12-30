import type { Goal } from '../types'
import { darumaSvgMarkup } from '../components/Daruma'

function slug(text: string) {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'meta'
  )
}

/** Renders the current daruma design (SVG) into an image usable on canvas. */
async function loadDarumaImage(eyes: 0 | 1 | 2, color: string, kanji: string): Promise<HTMLImageElement> {
  const svg = darumaSvgMarkup({ eyes, color, kanji })
  const blob = new Blob([svg], { type: 'image/svg+xml' })
  const url = URL.createObjectURL(blob)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** Shares a canvas blob via Web Share API when available, else downloads it. */
async function shareOrDownload(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('no blob')

  const file = new File([blob], filename, { type: 'image/png' })
  const nav = navigator as Navigator & {
    canShare?: (data: { files: File[] }) => boolean
    share?: (data: { files: File[]; title?: string; text?: string }) => Promise<void>
  }
  if (nav.canShare?.({ files: [file] }) && nav.share) {
    try {
      await nav.share({ files: [file], title: 'DARUMA' })
      return
    } catch {
      /* user cancelled or share failed — fall back to download */
    }
  }

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export async function shareDaruma(goal: Goal): Promise<void> {
  const eyes = goal.status === 'completed' ? 2 : 1
  const img = await loadDarumaImage(eyes, goal.color, goal.kanji)

  if (document.fonts?.ready) await document.fonts.ready

  const W = 512
  const H = 534
  const FOOT = 132
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H + FOOT
  const x = canvas.getContext('2d')
  if (!x) return

  // Washi paper card, temple style
  x.fillStyle = '#f2e8d5'
  x.fillRect(0, 0, canvas.width, canvas.height)

  const grad = x.createRadialGradient(W / 2, H * 0.4, 60, W / 2, H * 0.5, W * 0.75)
  grad.addColorStop(0, 'rgba(226,69,47,0.14)')
  grad.addColorStop(1, 'rgba(226,69,47,0)')
  x.fillStyle = grad
  x.fillRect(0, 0, W, H)

  x.drawImage(img, 26, 8, W - 52, (W - 52) * 1.05)

  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.font = '400 96px "Yuji Syuku", "Zen Maru Gothic", serif'
  x.fillStyle = '#eeb13c'
  x.strokeStyle = '#1a0c08'
  x.lineWidth = 8
  x.strokeText(goal.kanji, 256, 400)
  x.fillText(goal.kanji, 256, 400)

  x.fillStyle = '#e8d9bd'
  x.fillRect(0, H, W, FOOT)
  x.fillStyle = '#c8372a'
  x.fillRect(0, H, W, 3)

  let title = goal.title
  x.font = '600 27px Outfit, sans-serif'
  x.textAlign = 'left'
  x.textBaseline = 'alphabetic'
  while (title.length > 4 && x.measureText(title).width > W - 56 - (goal.status === 'completed' ? 96 : 0)) {
    title = title.slice(0, -1)
  }
  if (title !== goal.title) title = `${title.slice(0, -1)}…`
  x.fillStyle = '#34271d'
  x.fillText(title, 28, H + 52)

  x.font = '400 19px Outfit, sans-serif'
  x.fillStyle = '#8b755c'
  x.fillText('DARUMA · metas y objetivos', 28, H + 90)

  if (goal.status === 'completed') {
    x.save()
    x.translate(W - 76, H + 66)
    x.rotate(-0.22)
    const bw = 78
    const bh = 56
    x.fillStyle = '#c7301f'
    x.strokeStyle = 'rgba(255,255,255,0.6)'
    x.lineWidth = 3
    x.beginPath()
    x.roundRect(-bw / 2, -bh / 2, bw, bh, 8)
    x.fill()
    x.stroke()
    x.fillStyle = '#fff'
    x.font = '400 30px "Yuji Syuku", "Zen Maru Gothic", serif'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.fillText('達成', 0, 2)
    x.restore()
  }

  await shareOrDownload(canvas, `daruma-${slug(goal.title)}${goal.status === 'completed' ? '-logrado' : ''}.png`)
}

/**
 * Year summary card: the daruma plus every goal completed during the year,
 * ready to share so others can see what was achieved.
 */
export async function shareYearSummary(goals: Goal[], year: number): Promise<void> {
  const completed = goals
    .filter((g) => g.status === 'completed' && g.completedAt && new Date(g.completedAt).getFullYear() === year)
    .sort((a, b) => (a.completedAt ?? 0) - (b.completedAt ?? 0))

  const img = await loadDarumaImage(2, 'shu', '達磨')
  if (document.fonts?.ready) await document.fonts.ready

  const W = 900
  const padTop = 64
  const headH = 330
  const lineH = 64
  const maxLines = 8
  const shown = completed.slice(0, maxLines)
  const extra = completed.length - shown.length
  const listH = Math.max(1, shown.length + (extra > 0 ? 1 : 0)) * lineH
  const footH = 120
  const H = padTop + headH + listH + footH

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const x = canvas.getContext('2d')
  if (!x) return

  // Washi paper background with temple frame
  x.fillStyle = '#f2e8d5'
  x.fillRect(0, 0, W, H)
  x.strokeStyle = '#c8372a'
  x.lineWidth = 10
  x.strokeRect(14, 14, W - 28, H - 28)
  x.strokeStyle = '#eeb13c'
  x.lineWidth = 2.5
  x.strokeRect(30, 30, W - 60, H - 60)

  // Faint sakura petals
  x.fillStyle = 'rgba(229,139,160,0.5)'
  for (let i = 0; i < 14; i++) {
    const px = 60 + ((i * 137) % (W - 120))
    const py = 50 + ((i * 89) % (H - 100))
    x.save()
    x.translate(px, py)
    x.rotate(i * 0.7)
    x.beginPath()
    x.ellipse(0, 0, 7, 5, 0, 0, Math.PI * 2)
    x.fill()
    x.restore()
  }

  // Torii gate (simple drawn shape) at the top centre
  const tx = W / 2
  x.fillStyle = '#c8372a'
  x.beginPath()
  x.moveTo(tx - 110, padTop + 6)
  x.quadraticCurveTo(tx, padTop - 16, tx + 110, padTop + 6)
  x.lineTo(tx + 104, padTop + 20)
  x.quadraticCurveTo(tx, padTop + 2, tx - 104, padTop + 20)
  x.closePath()
  x.fill()
  x.fillRect(tx - 88, padTop + 30, 176, 12)
  x.fillRect(tx - 66, padTop + 44, 14, 52)
  x.fillRect(tx + 52, padTop + 44, 14, 52)

  // Daruma
  const dW = 210
  x.drawImage(img, W / 2 - dW / 2, padTop + 24, dW, dW * 1.05)

  // Titles
  x.textAlign = 'center'
  x.textBaseline = 'alphabetic'
  x.fillStyle = '#c8372a'
  x.font = '400 44px "Yuji Syuku", "Zen Maru Gothic", serif'
  x.fillText('達成', W / 2, padTop + headH - 78)
  x.fillStyle = '#34271d'
  x.font = '700 40px "Shippori Mincho", serif'
  x.fillText(`Mis logros de ${year}`, W / 2, padTop + headH - 30)
  x.font = '500 26px Outfit, sans-serif'
  x.fillStyle = '#8b755c'
  x.fillText(
    completed.length === 1 ? '1 meta cumplida' : `${completed.length} metas cumplidas`,
    W / 2,
    padTop + headH + 8,
  )

  // Completed goals list
  let y = padTop + headH + 56
  x.textAlign = 'left'
  for (const g of shown) {
    x.fillStyle = '#eeb13c'
    x.font = '400 34px "Yuji Syuku", "Zen Maru Gothic", serif'
    x.textAlign = 'center'
    x.fillText(g.kanji, 92, y)
    x.textAlign = 'left'
    x.fillStyle = '#34271d'
    x.font = '600 28px Outfit, sans-serif'
    let title = g.title
    while (title.length > 4 && x.measureText(title).width > W - 320) title = title.slice(0, -1)
    if (title !== g.title) title = `${title.slice(0, -1)}…`
    x.fillText(title, 132, y - 6)
    if (g.completedAt) {
      x.fillStyle = '#8b755c'
      x.font = '400 20px Outfit, sans-serif'
      x.fillText(
        new Date(g.completedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
        132,
        y + 22,
      )
    }
    y += lineH
  }
  if (extra > 0) {
    x.fillStyle = '#8b755c'
    x.font = '500 24px Outfit, sans-serif'
    x.textAlign = 'center'
    x.fillText(`…y ${extra} más`, W / 2, y + 4)
  }

  // Footer
  x.textAlign = 'center'
  x.fillStyle = '#c8372a'
  x.font = '400 30px "Yuji Syuku", "Zen Maru Gothic", serif'
  x.fillText('七転八起 · cae siete veces, levántate ocho', W / 2, H - 64)
  x.fillStyle = '#8b755c'
  x.font = '400 20px Outfit, sans-serif'
  x.fillText('DARUMA · metas y objetivos', W / 2, H - 34)

  await shareOrDownload(canvas, `daruma-logros-${year}.png`)
}
