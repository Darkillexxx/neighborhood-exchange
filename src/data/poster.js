// Draws the "Share your story" poster onto a canvas, so it can be shared or
// saved as a PNG. Colours are read from the design tokens in index.css.

function token(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

const DOTS = [
  [0.5, 0.5, 0.07, '--blue'],
  [0.28, 0.34, 0.05, '--pink'],
  [0.7, 0.28, 0.06, '--yellow'],
  [0.78, 0.6, 0.05, '--sky'],
  [0.34, 0.7, 0.06, '--green'],
  [0.58, 0.78, 0.04, '--lilac'],
  [0.18, 0.54, 0.035, '--orange'],
]

/**
 * @param {{ neighbourhood: string, lines: string[], kept: string }} story
 * @returns {Promise<Blob>} a 1080 × 1920 PNG (the size of a phone story)
 */
export async function renderPoster({ neighbourhood, lines, kept }) {
  await document.fonts?.ready
  const width = 1080
  const height = 1920
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const sans = token('--font-sans')
  const mono = token('--font-mono')
  const pad = 96

  ctx.fillStyle = token('--bg')
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = token('--ink')
  ctx.textBaseline = 'top'

  ctx.font = `600 72px ${sans}`
  ctx.fillText('kiez', pad, pad)
  ctx.font = `36px ${mono}`
  ctx.fillText(neighbourhood.toUpperCase(), pad, pad + 100)

  const size = 640
  const left = (width - size) / 2
  for (const [x, y, r, colour] of DOTS) {
    ctx.beginPath()
    ctx.arc(left + x * size, 360 + y * size, r * size, 0, Math.PI * 2)
    ctx.fillStyle = token(colour)
    ctx.fill()
  }

  ctx.fillStyle = token('--ink')
  ctx.font = `500 112px ${sans}`
  lines.forEach((line, i) => ctx.fillText(line, pad, 1080 + i * 124))

  ctx.font = `40px ${mono}`
  ctx.fillText(kept, pad, 1500)
  ctx.fillText('Second-hand, next door.', pad, height - pad - 40)

  return new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/png'))
}
