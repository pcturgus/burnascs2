// Colour-matching and budget logic for the Skins tab (combos, loadouts, sets, wear value).
export type Wear = 'FN' | 'MW' | 'FT' | 'WW' | 'BS'
export type MItem = { n: string; w: string; p: string; c: 'k' | 'g' | 'w'; r?: string; i: string; pr: Partial<Record<Wear, number>>; sp?: Partial<Record<Wear, number>>; q: number; u: Partial<Record<Wear, string | null>> }
export type Fp = { h: number[]; m: number; d: number; l: number; x: string | null }
export type Theme = 'all' | 'red' | 'gold' | 'green' | 'blue' | 'purple' | 'mono'

export const WEAR_ORDER: Wear[] = ['FN', 'MW', 'FT', 'WW', 'BS']
export const WEAR_NAME: Record<Wear, string> = { FN: 'Factory New', MW: 'Minimal Wear', FT: 'Field-Tested', WW: 'Well-Worn', BS: 'Battle-Scarred' }
export const THEMES: { id: Theme; label: string; sw: string }[] = [
  { id: 'all', label: 'All colours', sw: 'conic-gradient(#ef4444,#f59e0b,#22c55e,#3b82f6,#a855f7,#ef4444)' },
  { id: 'red', label: 'Red', sw: '#ef4444' },
  { id: 'gold', label: 'Gold', sw: '#f59e0b' },
  { id: 'green', label: 'Green', sw: '#22c55e' },
  { id: 'blue', label: 'Blue', sw: '#3b82f6' },
  { id: 'purple', label: 'Purple', sw: '#a855f7' },
  { id: 'mono', label: 'Black & white', sw: 'linear-gradient(135deg,#f4f4f5 50%,#18181b 50%)' },
]
// 30° hue bins -> theme groups
const GROUP: Record<Exclude<Theme, 'all' | 'mono'>, number[]> = { red: [11, 0], gold: [1, 2], green: [3, 4, 5], blue: [6, 7, 8], purple: [9, 10] }

export type Skin = MItem & { fp?: Fp; price: number; wear: Wear; url: string | null }

/** cheapest available wear of an item */
export function cheapest(it: MItem): { price: number; wear: Wear } | null {
  let best: { price: number; wear: Wear } | null = null
  for (const w of WEAR_ORDER) { const p = it.pr[w]; if (p != null && (!best || p < best.price)) best = { price: p, wear: w } }
  return best
}

export function prepare(items: MItem[], fps: Record<string, Fp>): Skin[] {
  const out: Skin[] = []
  for (const it of items) { const c = cheapest(it); if (c) out.push({ ...it, fp: fps[it.n], price: c.price, wear: c.wear, url: it.u[c.wear] || null }) }
  return out
}

// Most guns have a big black/grey body, so even a 20 % coloured pattern defines the look:
// colour counts ~4x more than grey when deciding a skin's theme.
const vivid = (f: Fp) => Math.min(1, (1 - f.m) * 4)
function colourWeight(f: Fp, t: Exclude<Theme, 'all' | 'mono'>) {
  return vivid(f) * GROUP[t].reduce((a, b) => a + (f.h[b] || 0), 0)
}
/** how strongly a skin belongs to a theme, 0..1 */
export function themeWeight(s: Skin, t: Theme): number {
  if (t === 'all') return 1
  const f = s.fp
  if (!f) return 0
  if (t === 'mono') {
    const maxColour = Math.max(...(Object.keys(GROUP) as (keyof typeof GROUP)[]).map((g) => colourWeight(f, g)))
    return f.m >= 0.8 && maxColour < 0.35 ? f.m : 0
  }
  return colourWeight(f, t)
}
export const inTheme = (s: Skin, t: Theme) => t === 'all' || themeWeight(s, t) >= 0.35

/** colour similarity 0..1: hue match weighted by how colourful both skins are, else grey-level match */
export function similarity(a?: Fp, b?: Fp): number {
  if (!a || !b) return 0
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.h.length; i++) { dot += a.h[i] * b.h[i]; na += a.h[i] ** 2; nb += b.h[i] ** 2 }
  const cos = na && nb ? dot / Math.sqrt(na * nb) : 0
  const cw = (vivid(a) + vivid(b)) / 2
  const grey = 1 - Math.abs(a.m - b.m) - Math.abs(a.d - b.d) * 0.5
  return Math.max(0, Math.min(1, cos * cw + Math.max(0, grey) * (1 - cw)))
}

export type Combo = { k: Skin; g: Skin; total: number; score: number }
export function combos(skins: Skin[], theme: Theme, budget: number, limit = 12): Combo[] {
  const ks = skins.filter((s) => s.c === 'k' && s.fp && s.price < budget && inTheme(s, theme))
  const gs = skins.filter((s) => s.c === 'g' && s.fp && s.price < budget && inTheme(s, theme))
  const all: Combo[] = []
  for (const g of gs) for (const k of ks) {
    const total = g.price + k.price
    if (total > budget) continue
    const score = similarity(g.fp, k.fp)
    if (score >= 0.72) all.push({ k, g, total, score })
  }
  // cheapest first among good matches, but keep variety (max 2 per glove / per knife finish)
  all.sort((a, b) => a.total - b.total)
  const perG = new Map<string, number>(), perK = new Map<string, number>(), out: Combo[] = []
  for (const c of all) {
    const gi = perG.get(c.g.n) || 0, ki = perK.get(c.k.p) || 0
    if (gi >= 2 || ki >= 2) continue
    perG.set(c.g.n, gi + 1); perK.set(c.k.p, ki + 1); out.push(c)
    if (out.length >= limit) break
  }
  return out
}

export const SLOTS = [
  { id: 'knife', label: 'Knife', pick: (s: Skin) => s.c === 'k', share: 0.42 },
  { id: 'gloves', label: 'Gloves', pick: (s: Skin) => s.c === 'g', share: 0.3 },
  { id: 'ak', label: 'AK-47', pick: (s: Skin) => s.w === 'AK-47', share: 0.08 },
  { id: 'awp', label: 'AWP', pick: (s: Skin) => s.w === 'AWP', share: 0.07 },
  { id: 'm4', label: 'M4', pick: (s: Skin) => s.w === 'M4A4' || s.w === 'M4A1-S', share: 0.06 },
  { id: 'usp', label: 'USP-S', pick: (s: Skin) => s.w === 'USP-S', share: 0.03 },
  { id: 'glock', label: 'Glock-18', pick: (s: Skin) => s.w === 'Glock-18', share: 0.02 },
  { id: 'deagle', label: 'Desert Eagle', pick: (s: Skin) => s.w === 'Desert Eagle', share: 0.02 },
] as const
export type Loadout = { slots: { id: string; label: string; s: Skin | null }[]; total: number; note: string | null }

/** themed loadout that fits the budget; `seed` shuffles between equally good options */
export function loadout(skins: Skin[], theme: Theme, budget: number, seed: number): Loadout {
  let rnd = seed * 9301 + 49297
  const rand = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280)
  // every wear is its own candidate, so a bigger budget buys a better wear of the same skin
  const expand = (s: Skin): Skin[] => WEAR_ORDER.filter((w) => s.pr[w] != null).map((w) => ({ ...s, price: s.pr[w]!, wear: w, url: s.u[w] || null }))
  const cand = SLOTS.map((sl) => skins.filter((s) => sl.pick(s) && inTheme(s, theme)).flatMap(expand).sort((a, b) => a.price - b.price))
  const chosen: (Skin | null)[] = cand.map((c) => c[0] || null)
  let note: string | null = null
  const sum = () => chosen.reduce((a, s) => a + (s ? s.price : 0), 0)
  // too tight: drop knife, then gloves
  if (sum() > budget && chosen[0]) { chosen[0] = null; note = 'no-knife' }
  if (sum() > budget && chosen[1]) { chosen[1] = null; note = 'no-knife-gloves' }
  // upgrade each slot towards its share of the budget (knife & gloves first), random among the 3 best fits
  for (let pass = 0; pass < 2; pass++) {
    SLOTS.forEach((sl, i) => {
      if (!chosen[i] && (i === 0 || i === 1) && note) return
      const cur = chosen[i]
      const free = budget - sum() + (cur ? cur.price : 0)
      const target = pass === 0 ? Math.min(free, budget * sl.share) : free
      const fits = cand[i].filter((s) => s.price <= target)
      if (!fits.length) return
      const top = fits.slice(-3)
      chosen[i] = top[Math.floor(rand() * top.length)]
    })
  }
  return { slots: SLOTS.map((sl, i) => ({ id: sl.id, label: sl.label, s: chosen[i] })), total: sum(), note }
}

export const SETS = ['Asiimov', 'Fade', 'Doppler', 'Neo-Noir', 'Printstream', 'Hyper Beast', 'Redline', 'Case Hardened', 'Crimson Web', 'Slaughter', 'Tiger Tooth', 'Vulcan', 'Bloodsport', 'Cyrex', 'Kill Confirmed', 'Wildfire', 'Fever Dream', 'Nightmare', 'Desolate Space', 'Neon Rider']

export function setItems(skins: Skin[], pattern: string) {
  const list = skins.filter((s) => s.p === pattern).sort((a, b) => (a.c === b.c ? a.price - b.price : a.c === 'w' ? -1 : b.c === 'w' ? 1 : a.c === 'g' ? 1 : -1))
  const guns = list.filter((s) => s.c === 'w')
  return { list, guns, gunsTotal: guns.reduce((a, s) => a + s.price, 0), total: list.reduce((a, s) => a + s.price, 0) }
}

export type WearDeal = { s: Skin; from: Wear; to: Wear; a: number; b: number; prem: number }
/** cheapest step up to a better wear, judged on Skinport's suggested (fair) prices so one odd listing can't fake a deal */
export function wearDeals(skins: Skin[], limit = 18): WearDeal[] {
  const out: WearDeal[] = []
  for (const s of skins) {
    if (s.c !== 'w' || !s.sp) continue
    for (const [from, to] of [['FT', 'MW'], ['MW', 'FN'], ['WW', 'FT']] as [Wear, Wear][]) {
      const a = s.sp[from], b = s.sp[to]
      if (a == null || b == null || a < 3 || s.pr[to] == null) continue
      const prem = (b - a) / a
      if (prem >= -0.05 && prem < 0.2) out.push({ s, from, to, a, b, prem })
    }
  }
  return out.sort((x, y) => x.prem - y.prem).slice(0, limit)
}
