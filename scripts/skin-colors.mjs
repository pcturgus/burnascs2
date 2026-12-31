// Build step (runs on Vercel, whose servers can reach Steam's image CDN):
// downloads a small render of every knife / glove / main-weapon skin and stores a colour
// fingerprint per skin in public/data/skin-colors.json, used for combos and themed loadouts.
// Never fails the build: if Steam can't be reached the previous / empty file is kept.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { PNG } from 'pngjs'

const OUT = new URL('../public/data/skin-colors.json', import.meta.url)
const META = JSON.parse(await readFile(new URL('../api/_skinmeta.json', import.meta.url), 'utf8'))
const STEAM = 'https://community.akamai.steamstatic.com/economy/image/'
const BINS = 12 // 30° hue bins

await mkdir(new URL('../public/data/', import.meta.url), { recursive: true })
if (!process.env.VERCEL && !process.env.FORCE_COLORS) {
  try { await readFile(OUT) } catch { await writeFile(OUT, '{}') }
  console.log('[skin-colors] skipped (not on Vercel)')
  process.exit(0)
}

function rgb2hsv(r, g, b) {
  r /= 255; g /= 255; b /= 255
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn
  let h = 0
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx]
}

function fingerprint(png) {
  const hist = new Array(BINS).fill(0)
  let mono = 0, dark = 0, light = 0, n = 0, R = 0, G = 0, B = 0
  const { data } = png
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue
    const [h, s, v] = rgb2hsv(data[i], data[i + 1], data[i + 2])
    n++
    if (s < 0.22 || v < 0.16) { mono++; if (v < 0.35) dark++; else if (v > 0.7) light++; continue }
    const w = s * v // vivid pixels count more
    hist[Math.floor(h / (360 / BINS)) % BINS] += w
    R += data[i] * w; G += data[i + 1] * w; B += data[i + 2] * w
  }
  if (!n) return null
  const colourW = hist.reduce((a, b) => a + b, 0)
  const toHex = (x) => Math.round(x).toString(16).padStart(2, '0')
  return {
    h: hist.map((x) => Math.round((colourW ? x / colourW : 0) * 100) / 100), // normalised hue histogram
    m: Math.round((mono / n) * 100) / 100, // share of grey / black / white
    d: Math.round((dark / n) * 100) / 100,
    l: Math.round((light / n) * 100) / 100,
    x: colourW ? '#' + toHex(R / colourW) + toHex(G / colourW) + toHex(B / colourW) : null, // average vivid colour
  }
}

async function one(name, hash) {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), 8000)
  try {
    const r = await fetch(STEAM + hash + '/96fx96f', { signal: ctl.signal, headers: { Accept: 'image/png' } })
    if (!r.ok) return null
    const buf = Buffer.from(await r.arrayBuffer())
    if (buf[0] !== 0x89 || buf[1] !== 0x50) return null // not a PNG
    return fingerprint(PNG.sync.read(buf))
  } catch { return null } finally { clearTimeout(t) }
}

const started = Date.now()
const entries = Object.entries(META)
const out = {}
let i = 0, ok = 0
async function worker() {
  while (i < entries.length && Date.now() - started < 150000) {
    const [name, m] = entries[i++]
    const f = await one(name, m.i)
    if (f) { out[name] = f; ok++ }
  }
}
await Promise.all(Array.from({ length: 16 }, worker))
if (ok > entries.length * 0.5) {
  await writeFile(OUT, JSON.stringify(out))
  console.log(`[skin-colors] ${ok}/${entries.length} skins in ${Math.round((Date.now() - started) / 1000)}s`)
} else {
  try { await readFile(OUT) } catch { await writeFile(OUT, '{}') }
  console.log(`[skin-colors] only ${ok}/${entries.length} fetched, keeping previous file`)
}
