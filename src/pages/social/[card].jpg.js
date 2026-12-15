import sharp from 'sharp'
import opentype from 'opentype.js'
import { cards } from '../../social'

export function getStaticPaths() {
  return Object.keys(cards).map(card => ({ params: { card } }))
}

const font = style => opentype.loadSync(
  `node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-${style}.woff`
)
const bold = font('normal')
const italic = font('italic')

function line(face, text, y, size, color) {
  const label = text.toUpperCase()
  const scale = Math.min(1, 715 / face.getAdvanceWidth(label, size))
  return `<path fill="${color}" d="${face.getPath(label, 66, y, size * scale).toPathData(2)}"/>`
}

export async function GET({ params }) {
  const [heading, emphasis, location] = cards[params.card]
  const range = await sharp('public/front-range.webp').resize(1200).linear(.34).png().toBuffer()
  const emblem = await sharp('public/favicon.svg', { density: 144 }).resize(300).png().toBuffer()
  const type = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="shade"><stop stop-color="#09243f"/><stop offset="1" stop-color="#09243f" stop-opacity="0"/></linearGradient></defs>
    <rect width="1050" height="630" fill="url(#shade)"/>
    ${line(bold, 'Monument Indoor Golf', 105, 42, '#f7ebd7')}
    ${line(bold, heading, 290, 134, '#ffffff')}
    ${line(italic, emphasis, 408, 132, '#ecc37b')}
    ${line(bold, location, 555, 34, '#f7ebd7')}
  </svg>`)
  const jpg = await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#09243f' } })
    .composite([
      { input: range, gravity: 'south', blend: 'screen' },
      { input: type },
      { input: emblem, left: 828, top: 140 },
    ]).jpeg({ quality: 90 }).toBuffer()
  return new Response(jpg, { headers: { 'Content-Type': 'image/jpeg' } })
}
