import { fmt, isn, mean } from '@/lib/format'
import type { Leetify, Match } from '@/lib/types'

export type Aim = { k: keyof Match; en: string; sh: string; unit: string; dec: number; low: boolean }
export const AIM: Aim[] = [
  { k: 'rx', en: 'Reaction', sh: 'Reaction', unit: ' ms', dec: 0, low: true },
  { k: 'pa', en: 'Preaim', sh: 'Preaim', unit: '°', dec: 1, low: true },
  { k: 'ac', en: 'Accuracy', sh: 'Acc.', unit: '%', dec: 1, low: false },
  { k: 'hs', en: 'Headshot', sh: 'HS', unit: '%', dec: 1, low: false },
  { k: 'sp', en: 'Spray', sh: 'Spray', unit: '%', dec: 1, low: false },
]
export const num = (m: Match, k: keyof Match) => (isn(m[k]) ? (m[k] as number) : null)
export const avgOf = (rows: Match[], k: keyof Match) => mean(rows.map((r) => num(r, k)).filter(isn))
export const fv = (a: Aim, v: number | null) => (isn(v) ? fmt(v, a.dec) + a.unit : '—')
export const goodness = (avg: number | null, v: number | null, low: boolean) => {
  if (!isn(v) || !isn(avg) || !avg) return 0
  let d = (v - avg) / avg
  if (low) d = -d
  return d > 0.08 ? 1 : d < -0.08 ? -1 : 0
}
export const gcol = (g: number) => (g > 0 ? '#34d399' : g < 0 ? '#f87171' : '#e5e7eb')
export const outCol = (o: string) => (o === 'win' ? '#34d399' : o === 'loss' ? '#f87171' : '#d1d5db')

export function prepRows(lt: Leetify): Match[] {
  const all = (lt.recent_matches || []).map((m) => ({ ...m }))
  all.forEach((m, i) => {
    let older: Match | null = null
    for (let j = i + 1; j < all.length; j++) if (all[j].rt === 11) { older = all[j]; break }
    const gap = older ? (new Date(m.t).getTime() - new Date(older.t).getTime()) / 36e5 : null
    m._dl = m.rt === 11 && older && gap !== null && gap <= 8 && isn(m.r) && isn(older.r) ? m.r - older.r : null
    m._kd = isn(m.k) && isn(m.d) ? (m.d ? m.k / m.d : m.k) : null
  })
  return all
}
export function streak(all: Match[]) {
  let n = 0, best = 0, run = 0
  const o = all[0]?.o
  for (let i = 0; i < all.length && all[i].o === o; i++) n++
  for (let i = all.length - 1; i >= 0; i--) { if (all[i].o === 'win') { run++; best = Math.max(best, run) } else run = 0 }
  return { txt: n + (o === 'win' ? 'W' : o === 'loss' ? 'L' : 'T'), col: outCol(o || ''), best }
}

export function tagFor(m: Match, t: (k: string) => string): [string, string] | null {
  const s = m.s
  if (!s || m.o === 'tie') return null
  const [a, b] = s
  if (Math.max(a, b) >= 16) return [t('OT'), '#a78bfa']
  if (m.o === 'win' && b <= 4) return [t('Dominated'), '#34d399']
  if (m.o === 'loss' && a <= 4) return [t('Stomped'), '#f87171']
  if (Math.abs(a - b) <= 2) return [t('Close'), '#fbbf24']
  return null
}
