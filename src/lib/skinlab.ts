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
export type ComboMode = 'closest' | 'cheap' | 'match'

/** every wear of a skin as its own buyable option (cheapest first) */
export const expand = (s: Skin): Skin[] =>
  WEAR_ORDER.filter((w) => s.pr[w] != null).map((w) => ({ ...s, price: s.pr[w]!, wear: w, url: s.u[w] || null })).sort((a, b) => a.price - b.price)

function seeded(seed: number) {
  let x = (seed * 2654435761) % 4294967296 || 1
  return () => ((x = (x * 1664525 + 1013904223) % 4294967296) / 4294967296)
}

/**
 * Knife + gloves that match in colour and fit the budget.
 * closest: spends as much of the budget as possible (better wears / pricier finishes)
 * cheap:   cheapest matching pairs
 * match:   best colour match first
 * seed > 0 shuffles among the good results ("Another set").
 */
export function combos(skins: Skin[], theme: Theme, budget: number, mode: ComboMode = 'closest', seed = 0, limit = 300): Combo[] {
  const ks = skins.filter((s) => s.c === 'k' && s.fp && s.price < budget && inTheme(s, theme))
  const gs = skins.filter((s) => s.c === 'g' && s.fp && s.price < budget && inTheme(s, theme))
  const all: Combo[] = []
  for (const g of gs) {
    const gw = expand(g)
    for (const k of ks) {
      if (g.price + k.price > budget) continue
      const score = similarity(g.fp, k.fp)
      if (score < 0.72) continue
      const kw = expand(k)
      if (mode === 'closest') {
        // best wear pair that still fits: spend the budget
        let best: Combo | null = null
        for (const a of gw) for (const b of kw) {
          const t = a.price + b.price
          if (t <= budget && (!best || t > best.total)) best = { k: b, g: a, total: t, score }
        }
        if (best) all.push(best)
      } else {
        all.push({ k: kw[0], g: gw[0], total: gw[0].price + kw[0].price, score })
      }
    }
  }
  const rank = (c: Combo) =>
    mode === 'cheap' ? -c.total : mode === 'match' ? c.score : (c.total / budget) * 0.65 + c.score * 0.35
  all.sort((a, b) => rank(b) - rank(a))
  let pool = all.slice(0, seed ? 400 : all.length)
  if (seed) { const r = seeded(seed); pool = pool.map((c) => [r(), c] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]) }
  // variety: each glove skin at most 6 times, each exact knife (e.g. Karambit | Fade) at most 2 times
  const perG = new Map<string, number>(), perK = new Map<string, number>(), out: Combo[] = []
  for (const c of pool) {
    const gi = perG.get(c.g.n) || 0, ki = perK.get(c.k.n) || 0
    if (gi >= 6 || ki >= 2) continue
    perG.set(c.g.n, gi + 1); perK.set(c.k.n, ki + 1); out.push(c)
    if (out.length >= limit) break
  }
  return out.sort((a, b) => rank(b) - rank(a))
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
export type Loadout = { slots: { id: string; label: string; s: Skin | null; fit: number }[]; total: number; note: string | null }

/**
 * Themed loadout inside the budget. Budget is split by slot share (knife & gloves get most,
 * like SteamAnalyst's "Balanced"); money a slot can't use flows on to the next slots, and a
 * last pass upgrades knife, gloves and rifles with what's left. Gloves are picked to match the knife.
 * Within a slot we prefer skins that are strongly in the theme, among the priciest that fit.
 * `rolls[i]` re-rolls slot i.
 */
export function loadout(skins: Skin[], theme: Theme, budget: number, opts: { knife: boolean; gloves: boolean; seed: number; rolls: number[] }): Loadout {
  const cand = SLOTS.map((sl) => skins.filter((s) => sl.pick(s) && s.fp && inTheme(s, theme)).flatMap(expand).sort((a, b) => a.price - b.price))
  const use = SLOTS.map((sl) => (sl.id === 'knife' ? opts.knife : sl.id === 'gloves' ? opts.gloves : true))
  const chosen: (Skin | null)[] = SLOTS.map(() => null)
  let note: string | null = null
  const sum = () => chosen.reduce((a, s) => a + (s ? s.price : 0), 0)
  const minOf = (i: number) => (use[i] && cand[i][0] ? cand[i][0].price : 0)
  // can't afford a knife/gloves at all? drop them first
  const floor = () => SLOTS.reduce((a, _, i) => a + minOf(i), 0)
  if (floor() > budget && use[0]) { use[0] = false; note = 'no-knife' }
  if (floor() > budget && use[1]) { use[1] = false; note = 'no-knife-gloves' }

  const pick = (i: number, cap: number, band = 0.55) => {
    let fits = cand[i].filter((s) => s.price <= cap)
    if (i === 1 && chosen[0]) { // gloves must go with the knife
      const m = fits.filter((s) => similarity(s.fp, chosen[0]!.fp) >= 0.7)
      if (m.length) fits = m
    }
    if (!fits.length) return null
    const top = fits[fits.length - 1].price
    const inBand = fits.filter((s) => s.price >= top * band) // the priciest that fit…
    const ranked = inBand.map((s) => ({ s, v: themeWeight(s, theme) * (0.7 + 0.3 * (s.price / top)) })).sort((a, b) => b.v - a.v)
    const r = seeded(opts.seed * 31 + i * 7 + (opts.rolls[i] || 0) * 101)
    const opt = ranked.slice(0, 4) // …then the most on-theme, with a little variety
    return opt[Math.floor(r() * opt.length)].s
  }
  // reserve the cheapest option of every later slot so earlier slots can't starve them
  const reserve = (from: number) => SLOTS.reduce((a, _, j) => a + (j > from && use[j] && !chosen[j] ? minOf(j) : 0), 0)
  SLOTS.forEach((sl, i) => {
    if (!use[i]) return
    const free = budget - sum() - reserve(i)
    chosen[i] = pick(i, Math.max(minOf(i), Math.min(free, budget * sl.share)))
  })
  // leftover: upgrade knife, gloves, AK, AWP, M4 in that order
  for (const i of [0, 1, 2, 3, 4]) {
    if (!use[i] || !chosen[i]) continue
    const cap = budget - sum() + chosen[i]!.price
    const up = pick(i, cap, 0.85) // spend the rest: only clearly pricier options
    if (up && up.price > chosen[i]!.price) chosen[i] = up
  }
  if (sum() > budget) for (let i = SLOTS.length - 1; i >= 0 && sum() > budget; i--) if (chosen[i]) chosen[i] = cand[i][0] || null
  return { slots: SLOTS.map((sl, i) => ({ id: sl.id, label: sl.label, s: chosen[i], fit: chosen[i] ? themeWeight(chosen[i]!, theme) : 0 })), total: sum(), note }
}

export const SETS = ['Asiimov', 'Fade', 'Doppler', 'Neo-Noir', 'Printstream', 'Hyper Beast', 'Redline', 'Case Hardened', 'Crimson Web', 'Slaughter', 'Tiger Tooth', 'Vulcan', 'Bloodsport', 'Cyrex', 'Kill Confirmed', 'Wildfire', 'Fever Dream', 'Nightmare', 'Desolate Space', 'Neon Rider']

export function setItems(skins: Skin[], pattern: string) {
  const list = skins.filter((s) => s.p === pattern).sort((a, b) => (a.c === b.c ? a.price - b.price : a.c === 'w' ? -1 : b.c === 'w' ? 1 : a.c === 'g' ? 1 : -1))
  const guns = list.filter((s) => s.c === 'w')
  return { list, guns, gunsTotal: guns.reduce((a, s) => a + s.price, 0), total: list.reduce((a, s) => a + s.price, 0) }
}
