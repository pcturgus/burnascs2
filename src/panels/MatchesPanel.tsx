import { Fragment, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, ExternalLink, Star, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { TIERS, dayKey, fday, fmt, ftime, isn, mapColor, mapName, mean, premColor, sgn } from '@/lib/format'
import type { Leetify, Match } from '@/lib/types'
import { Card, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip } from '@/components/ui/tooltip'
import { Reveal } from '@/components/fx/Reveal'
import { cn } from '@/lib/utils'
import { PanelHeader } from './PanelHeader'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'

type Aim = { k: keyof Match; en: string; sh: string; unit: string; dec: number; low: boolean }
const AIM: Aim[] = [
  { k: 'rx', en: 'Reaction', sh: 'Reaction', unit: ' ms', dec: 0, low: true },
  { k: 'pa', en: 'Preaim', sh: 'Preaim', unit: '°', dec: 1, low: true },
  { k: 'ac', en: 'Accuracy', sh: 'Acc.', unit: '%', dec: 1, low: false },
  { k: 'hs', en: 'Headshot', sh: 'HS', unit: '%', dec: 1, low: false },
  { k: 'sp', en: 'Spray', sh: 'Spray', unit: '%', dec: 1, low: false },
]
const num = (m: Match, k: keyof Match) => (isn(m[k]) ? (m[k] as number) : null)
const avgOf = (rows: Match[], k: keyof Match) => mean(rows.map((r) => num(r, k)).filter(isn))
const fv = (a: Aim, v: number | null) => (isn(v) ? fmt(v, a.dec) + a.unit : '—')
const goodness = (avg: number | null, v: number | null, low: boolean) => {
  if (!isn(v) || !isn(avg) || !avg) return 0
  let d = (v - avg) / avg
  if (low) d = -d
  return d > 0.08 ? 1 : d < -0.08 ? -1 : 0
}
const gcol = (g: number) => (g > 0 ? '#34d399' : g < 0 ? '#f87171' : '#e5e7eb')
const outCol = (o: string) => (o === 'win' ? '#34d399' : o === 'loss' ? '#f87171' : '#d1d5db')

function prepRows(lt: Leetify): Match[] {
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
function streak(all: Match[]) {
  let n = 0, best = 0, run = 0
  const o = all[0]?.o
  for (let i = 0; i < all.length && all[i].o === o; i++) n++
  for (let i = all.length - 1; i >= 0; i--) { if (all[i].o === 'win') { run++; best = Math.max(best, run) } else run = 0 }
  return { txt: n + (o === 'win' ? 'W' : o === 'loss' ? 'L' : 'T'), col: outCol(o || ''), best }
}

/* ---------------- Premier chart ---------------- */
function PremierChart({ all }: { all: Match[] }) {
  const { t, lang } = useI18n()
  const [hover, setHover] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pm = useMemo(() => all.filter((x) => x.rt === 11 && isn(x.r)).slice().reverse(), [all])
  const n = pm.length
  if (n < 2) return null
  const vals = pm.map((x) => x.r as number)
  const mx = Math.max(...vals), mn = Math.min(...vals), last = vals[n - 1], net = last - vals[0]
  const wins = all.filter((x) => x.o === 'win').length, loss = all.filter((x) => x.o === 'loss').length
  const st = streak(all)
  const W = 1000, H = 300, pl = 78, pr = 20, pt = 24, pb = 40, iw = W - pl - pr, ih = H - pt - pb
  const ymin = Math.floor((mn - 300) / 1000) * 1000, ymax = Math.ceil((mx + 300) / 1000) * 1000
  const step = ymax - ymin > 7000 ? 2000 : 1000
  const xo = (i: number) => pl + (iw * i) / (n - 1)
  const yo = (v: number) => pt + ih * (1 - (v - ymin) / (ymax - ymin))
  const line = pm.map((m, i) => `${i ? 'L' : 'M'}${xo(i).toFixed(1)} ${yo(m.r!).toFixed(1)}`).join(' ')
  const area = `${line} L${xo(n - 1)} ${H - pb} L${xo(0)} ${H - pb} Z`
  const stops: { o: number; c: string }[] = []
  for (let k = TIERS.length - 1; k >= 0; k--) {
    const [a, b, c] = TIERS[k]; const lo = Math.max(a, ymin), hi = Math.min(b, ymax)
    if (hi > lo) stops.push({ o: (yo(hi) - pt) / ih, c }, { o: (yo(lo) - pt) / ih, c })
  }
  const ip = vals.indexOf(mx)
  const grid: number[] = []
  for (let v = ymin; v <= ymax; v += step) grid.push(v)
  const ticks = Array.from({ length: 5 }, (_, k) => Math.round((k * (n - 1)) / 4))
  const hm = hover != null ? pm[hover] : null

  const tiles = [
    { l: 'Record', v: `${wins}W – ${loss}L`, c: '#fff' },
    { l: 'Net change', v: sgn(net), c: net >= 0 ? '#34d399' : '#f87171' },
    { l: 'Peak', v: fmt(mx), c: premColor(mx) },
    { l: 'Lowest', v: fmt(mn), c: premColor(mn) },
    { l: 'Streak', v: st.txt, c: st.col },
    { l: 'Best win streak', v: st.best + 'W', c: '#34d399' },
  ]

  return (
    <div>
      <div className="mb-3 grid grid-cols-3 gap-2 2xl:grid-cols-6">
        {tiles.map((x) => (
          <div key={x.l} className="tile !px-3 !py-1.5"><div className="eyebrow truncate">{t(x.l)}</div><div className="whitespace-nowrap font-display text-base font-bold" style={{ color: x.c }}>{x.v}</div></div>
        ))}
      </div>
      <div className="relative">
        <svg
          ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-pan-y select-none"
          onPointerMove={(e) => {
            const r = svgRef.current!.getBoundingClientRect()
            const x = ((e.clientX - r.left) / r.width) * W
            setHover(Math.max(0, Math.min(n - 1, Math.round(((x - pl) / iw) * (n - 1)))))
          }}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="pg" gradientUnits="userSpaceOnUse" x1="0" y1={pt} x2="0" y2={H - pb}>
              {stops.map((s, i) => <stop key={i} offset={s.o.toFixed(4)} stopColor={s.c} />)}
            </linearGradient>
            <linearGradient id="pgFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <mask id="pgMask"><rect x="0" y="0" width={W} height={H} fill="url(#pgFade)" /></mask>
            <filter id="glow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {TIERS.map(([a, b, c]) => { const lo = Math.max(a, ymin), hi = Math.min(b, ymax); return hi > lo ? <rect key={c} x={pl} y={yo(hi)} width={iw} height={yo(lo) - yo(hi)} fill={c} opacity=".05" /> : null })}
          {grid.map((v) => (
            <g key={v}><line x1={pl} x2={W - pr} y1={yo(v)} y2={yo(v)} stroke="#fff" strokeOpacity=".06" strokeDasharray="3 5" /><text x={pl - 10} y={yo(v) + 4} textAnchor="end" fontSize="19" fill="#71717a">{fmt(v)}</text></g>
          ))}
          {ticks.map((ix) => <text key={ix} x={xo(ix)} y={H - 8} textAnchor="middle" fontSize="19" fill="#71717a">{fday(pm[ix].t, lang)}</text>)}
          <motion.path d={area} fill="url(#pg)" mask="url(#pgMask)" initial={{ opacity: 0 }} whileInView={{ opacity: 0.35 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.8 }} />
          <motion.path d={line} fill="none" stroke="url(#pg)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }} />
          {[ip, ...(ip !== n - 1 ? [n - 1] : [])].map((i) => {
            const x = xo(i), y = yo(vals[i]), anchor = x < pl + 60 ? 'start' : x > W - pr - 60 ? 'end' : 'middle'
            return (
              <motion.g key={i} initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 2 }}>
                <circle cx={x} cy={y} r="6" fill={premColor(vals[i])} stroke="#fff" strokeWidth="2" />
                <text x={x} y={y - 14} textAnchor={anchor} fontSize="20" fontWeight="800" fill="#fff" stroke="#07070a" strokeWidth="4" paintOrder="stroke">{(i === ip ? t('PEAK') : t('NOW')) + ' ' + fmt(vals[i])}</text>
              </motion.g>
            )
          })}
          {hm && hover != null && (
            <g>
              <line x1={xo(hover)} x2={xo(hover)} y1={pt} y2={H - pb} stroke="#fff" strokeOpacity=".25" />
              <circle cx={xo(hover)} cy={yo(hm.r!)} r="6" fill="#fff" />
            </g>
          )}
        </svg>
        <AnimatePresence>
          {hm && hover != null && (
            <motion.div
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="glass-strong pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl px-3 py-2 text-xs"
              style={{ left: `${Math.max(12, Math.min(88, (xo(hover) / W) * 100))}%` }}
            >
              <div className="font-bold text-white">{fday(hm.t, lang)} {ftime(hm.t)} · {mapName(hm.m)}</div>
              <div><b style={{ color: outCol(hm.o) }}>{t(hm.o.toUpperCase())}</b> {hm.s ? `${hm.s[0]}–${hm.s[1]}` : ''} · <b style={{ color: premColor(hm.r!) }}>{fmt(hm.r!)}</b>{hover > 0 ? ` (${sgn(hm.r! - pm[hover - 1].r!)})` : ''}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/* ---------------- Map stats ---------------- */
function MapStats({ all, map, setMap }: { all: Match[]; map: string; setMap: (m: string) => void }) {
  const { t } = useI18n()
  const arr = useMemo(() => {
    const by: Record<string, { m: string; n: number; w: number; l: number; t: number; net: number; dn: number; wr: number }> = {}
    all.forEach((m) => {
      const k = m.m || '?'
      const o = (by[k] ||= { m: k, n: 0, w: 0, l: 0, t: 0, net: 0, dn: 0, wr: 0 })
      o.n++
      if (m.o === 'win') o.w++; else if (m.o === 'loss') o.l++; else o.t++
      if (m._dl != null) { o.net += m._dl; o.dn++ }
    })
    return Object.values(by).map((o) => ({ ...o, wr: o.w / o.n })).sort((a, b) => b.n - a.n)
  }, [all])
  const elig = arr.filter((o) => o.n >= 5)
  const best = elig.reduce<typeof arr[0] | null>((a, o) => (!a || o.wr > a.wr ? o : a), null)
  let worst = elig.reduce<typeof arr[0] | null>((a, o) => (!a || o.wr < a.wr ? o : a), null)
  if (best && worst && best.m === worst.m) worst = null

  return (
    <Card className="flex flex-col lg:min-h-0 lg:flex-1" pad="sm">
      <CardTitle className="mb-3" icon={<Star />} right={best && <Badge variant="ember" className="hidden sm:inline-flex">{t('Best')}: {mapName(best.m)} {Math.round(best.wr * 100)}%{worst ? ` · ${t('Worst')}: ${mapName(worst.m)} ${Math.round(worst.wr * 100)}%` : ''}</Badge>}>{t('Map stats')}</CardTitle>
      <ScrollArea className="-mx-1 px-1 lg:flex-1" innerClassName="grid gap-2 auto-rows-[minmax(92px,1fr)] grid-cols-[repeat(auto-fill,minmax(140px,1fr))] lg:min-h-full">
        {arr.map((o, i) => {
          const sel = map === o.m, col = mapColor(o.m), avgc = o.dn ? o.net / o.dn : null
          return (
            <motion.button
              key={o.m} onClick={() => setMap(sel ? 'all' : o.m)}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.04 }}
              whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }}
              className="relative flex flex-col justify-center overflow-hidden rounded-2xl border bg-black/30 p-3 text-left transition-colors"
              style={{ borderColor: sel ? col : 'rgba(255,255,255,.06)', boxShadow: sel ? `0 0 24px -4px ${col}66, inset 0 0 0 1px ${col}` : undefined }}
            >
              <div className="pointer-events-none absolute -right-6 -top-6 size-20 rounded-full blur-2xl" style={{ background: col, opacity: 0.18 }} />
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-[3px]" style={{ background: col }} />
                <b className="text-sm text-white">{mapName(o.m)}</b>
                <span className="ml-auto text-xs">{best?.m === o.m ? <span className="text-amber-400">★</span> : worst?.m === o.m ? <span className="text-red-400">▼</span> : null}</span>
              </div>
              <div className="mt-1 text-[10px] text-zinc-400">{o.n} {t('games')} · {o.w}W–{o.l}L{o.t ? `–${o.t}T` : ''}</div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/50">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.round(o.wr * 100)}%` }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 + i * 0.04 }} className="h-full rounded-full" style={{ background: o.wr >= 0.5 ? '#34d399' : '#f87171' }} />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px]">
                <b style={{ color: o.wr >= 0.5 ? '#34d399' : '#f87171' }}>{Math.round(o.wr * 100)}%</b>
                <span style={{ color: avgc == null ? '#9ca3af' : avgc >= 0 ? '#34d399' : '#f87171' }}>{avgc == null ? '—' : sgn(Math.round(avgc))} <span className="text-zinc-500">{t('Avg change')}</span></span>
              </div>
            </motion.button>
          )
        })}
      </ScrollArea>
    </Card>
  )
}

/* ---------------- Aim trends ---------------- */
function Spark({ vals, col }: { vals: number[]; col: string }) {
  if (vals.length < 2) return null
  const mn = Math.min(...vals), mx = Math.max(...vals), rg = mx - mn || 1
  const pts = vals.map((v, i) => `${((i * 100) / (vals.length - 1)).toFixed(1)},${(24 - ((v - mn) / rg) * 22).toFixed(1)}`).join(' ')
  return (
    <svg viewBox="0 0 100 26" preserveAspectRatio="none" className="mt-1 block h-7 w-full">
      <motion.polyline points={pts} fill="none" stroke={col} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
    </svg>
  )
}
function AimTrends({ all }: { all: Match[] }) {
  const { t } = useI18n()
  const chron = all.slice().reverse()
  const items = AIM.map((a) => {
    const vals = chron.map((m) => num(m, a.k)).filter(isn)
    if (vals.length < 4) return null
    const avg = mean(vals), r10 = mean(vals.slice(-10))!, prev = vals.slice(-30, -10), pa = prev.length ? mean(prev) : null
    let tr = 0
    if (pa) { let d = (r10 - pa) / pa; if (a.low) d = -d; tr = d > 0.03 ? 1 : d < -0.03 ? -1 : 0 }
    return { a, avg, vals: vals.slice(-30), tr }
  }).filter(Boolean) as { a: Aim; avg: number | null; vals: number[]; tr: number }[]
  if (!items.length) return null
  return (
    <div>
      <div className="mb-2 text-[11px] text-zinc-500">{t('last 10 vs previous 20')}</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {items.map(({ a, avg, vals, tr }) => {
          const col = tr > 0 ? '#34d399' : tr < 0 ? '#f87171' : '#a1a1aa'
          const Icon = tr > 0 ? TrendingUp : tr < 0 ? TrendingDown : Minus
          return (
            <div key={a.k} className="tile">
              <div className="eyebrow">{t(a.en)}</div>
              <div className="font-display text-xl font-bold text-white">{fv(a, avg)}</div>
              <Spark vals={vals} col={col} />
              <div className="mt-1 flex items-center gap-1 text-[10px] font-bold" style={{ color: col }}><Icon className="size-3" /> {t(tr > 0 ? 'Better' : tr < 0 ? 'Worse' : 'Stable')}</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ---------------- Match table ---------------- */
function tagFor(m: Match, t: (k: string) => string): [string, string] | null {
  const s = m.s
  if (!s || m.o === 'tie') return null
  const [a, b] = s
  if (Math.max(a, b) >= 16) return [t('OT'), '#a78bfa']
  if (m.o === 'win' && b <= 4) return [t('Dominated'), '#34d399']
  if (m.o === 'loss' && a <= 4) return [t('Stomped'), '#f87171']
  if (Math.abs(a - b) <= 2) return [t('Close'), '#fbbf24']
  return null
}

function Expanded({ m, avg }: { m: Match; avg: Record<string, number | null> }) {
  const { t } = useI18n()
  const lr = m.l || 0
  const T = (l: string, v: React.ReactNode, c?: string) => (
    <div className="tile !py-2"><div className="eyebrow">{l}</div><div className="mt-0.5 text-sm font-bold" style={{ color: c || '#e5e7eb' }}>{v}</div></div>
  )
  const rt = (x?: number) => (isn(x) ? (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2) : '—')
  const kd = isn(m.k) ? (m.d ? m.k / m.d : m.k) : null
  return (
    <div className="space-y-2 pb-4 pt-1">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {AIM.map((a) => {
          const v = num(m, a.k), av = avg[a.k as string], df = isn(v) && isn(av) ? v - av : null
          return (
            <div key={a.k} className="tile !py-2">
              <div className="eyebrow">{t(a.en)}</div>
              <div className="text-sm font-bold" style={{ color: gcol(goodness(av, v, a.low)) }}>{fv(a, v)}</div>
              <div className="text-[10px] text-zinc-500">{t('Your average')}: {fv(a, av)}{df == null ? '' : ` (${df >= 0 ? '+' : '−'}${fmt(Math.abs(df), a.dec)})`}</div>
            </div>
          )
        })}
      </div>
      {isn(m.k) && kd != null && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {T('K / D / A', <>{m.k} / {m.d} / {m.a} <span className="text-[10px] text-zinc-400">({kd.toFixed(2)})</span></>, kd >= 1 ? '#34d399' : '#f87171')}
          {T('ADR', isn(m.adr) ? fmt(m.adr) : '—')}
          {T(t('Damage'), isn(m.dmg) ? fmt(m.dmg) : '—')}
          {T(t('HS kills'), `${m.hsk || 0} (${m.k ? Math.round(((m.hsk || 0) / m.k) * 100) : 0}%)`)}
          {T('MVP', isn(m.mvp) ? m.mvp : '—')}
          {T(t('Multi-kills'), (m.mk || []).map((x, i) => (x > 0 ? `${i + 2}K×${x}` : '')).filter(Boolean).join(' · ') || '—')}
          {T(t('Trade (done / chances)'), isn(m.trd) ? `${m.trd} / ${m.tro}` : '—')}
          {T(t('Flashes (hit / thrown)'), isn(m.flh) ? `${m.flh} / ${m.flt}` : '—')}
          {T(t('CT rating'), rt(m.ctl), isn(m.ctl) && m.ctl < 0 ? '#f87171' : '#34d399')}
          {T(t('T rating'), rt(m.tl), isn(m.tl) && m.tl < 0 ? '#f87171' : '#34d399')}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-zinc-400">
        {m.s && <span>{t('Rounds')}: <b className="text-zinc-200">{m.s[0] + m.s[1]}</b></span>}
        <span>Leetify: <b style={{ color: lr >= 0 ? '#34d399' : '#f87171' }}>{(lr >= 0 ? '+' : '−') + Math.abs(lr).toFixed(2)}</b></span>
        {m.i && <a className="ml-auto inline-flex items-center gap-1 font-bold text-ember-400 hover:text-ember-300" target="_blank" rel="noopener" href={`https://leetify.com/app/match-details/${m.i}/overview`}>{t('Open on Leetify')} <ExternalLink className="size-3" /></a>}
      </div>
    </div>
  )
}

function MatchTable({ all, map, setMap }: { all: Match[]; map: string; setMap: (m: string) => void }) {
  const { t, lang } = useI18n()
  const [view, setView] = useState<'ov' | 'aim'>('ov')
  const [res, setRes] = useState('all')
  const [sort, setSort] = useState<{ k: string; d: number }>({ k: 't', d: -1 })
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const avg = useMemo(() => { const o: Record<string, number | null> = {}; AIM.forEach((a) => (o[a.k as string] = avgOf(all, a.k))); return o }, [all])
  const maps = useMemo(() => Array.from(new Set(all.map((m) => m.m).filter(Boolean) as string[])).sort(), [all])

  const rows = useMemo(() => {
    const val = (m: Match): number | string | null => {
      if (sort.k === 't') return new Date(m.t).getTime()
      if (sort.k === 'm') return mapName(m.m)
      if (sort.k === 'o') return m.o === 'win' ? 2 : m.o === 'tie' ? 1 : 0
      const v = (m as Record<string, unknown>)[sort.k]
      return isn(v) ? v : null
    }
    return all
      .filter((m) => (res === 'all' || m.o === res) && (map === 'all' || m.m === map))
      .sort((a, b) => {
        const x = val(a), y = val(b)
        if (x == null && y == null) return 0
        if (x == null) return 1
        if (y == null) return -1
        if (typeof x === 'string') return sort.d * x.localeCompare(y as string)
        return sort.d * (x - (y as number))
      })
  }, [all, res, map, sort])

  const sess = sort.k === 't' && sort.d === -1 && res === 'all' && map === 'all'
  const dayAgg = useMemo(() => {
    const o: Record<string, { n: number; w: number; l: number; net: number; kn: number }> = {}
    rows.forEach((m) => { const a = (o[dayKey(m.t)] ||= { n: 0, w: 0, l: 0, net: 0, kn: 0 }); a.n++; if (m.o === 'win') a.w++; else if (m.o === 'loss') a.l++; if (m._dl != null) { a.net += m._dl; a.kn++ } })
    return o
  }, [rows])
  const lim = rows.length
  const NC = 7

  const Th = ({ k, children, cls, right }: { k: string; children: React.ReactNode; cls?: string; right?: boolean }) => (
    <th onClick={() => setSort((s) => (s.k === k ? { k, d: -s.d } : { k, d: k === 'm' ? 1 : -1 }))} className={cn('eyebrow cursor-pointer select-none whitespace-nowrap py-2 pr-2.5 hover:text-zinc-300', right ? 'text-right' : 'text-left', cls)}>
      {children}{sort.k === k ? (sort.d === 1 ? ' ▲' : ' ▼') : ''}
    </th>
  )

  let lastDay: string | null = null
  return (
    <Card className="flex flex-col lg:h-full lg:min-h-0" pad="sm">
      <CardTitle className="mb-3" icon={<ChevronRight />} right={<span className="text-[11px] text-zinc-500">{rows.length} / {all.length}</span>}>{t('Recent matches')}</CardTitle>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as 'ov' | 'aim')}>
          <ToggleGroupItem value="ov">{t('Overview')}</ToggleGroupItem>
          <ToggleGroupItem value="aim">{t('Aim')}</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup type="single" value={res} onValueChange={(v) => v && setRes(v)} className="[&>button]:px-2">
          {[['all', 'All'], ['win', 'Wins'], ['loss', 'Losses'], ['tie', 'Ties']].map(([v, l]) => <ToggleGroupItem key={v} value={v}>{t(l)}</ToggleGroupItem>)}
        </ToggleGroup>
        <Select value={map} onValueChange={setMap} options={[{ value: 'all', label: t('All maps') }, ...maps.map((m) => ({ value: m, label: mapName(m) }))]} />
      </div>
      <ScrollArea className="-mx-2 max-h-[70svh] px-2 lg:max-h-none lg:flex-1">
        <table className="w-full text-[13px]" data-noswipe>
          <thead className="sticky top-0 z-10 bg-[#0d0d12]/95 backdrop-blur">
            <tr>
              <Th k="t">{t('Date')}</Th><Th k="m">{t('Map')}</Th><Th k="o">{t('Result')}</Th>
              {view === 'ov' ? (
                <>
                  <Th k="_dl" right>±</Th>
                  <Th k="r" right cls="hidden sm:table-cell">Premier</Th>
                  <Th k="_kd" right cls="hidden md:table-cell lg:hidden 2xl:table-cell">K / D / A</Th>
                </>
              ) : (
                AIM.slice(0, 4).map((a, ix) => <Th key={a.k} k={a.k as string} right cls={ix >= 2 ? 'hidden md:table-cell' : 'hidden sm:table-cell'}>{t(a.sh === 'Acc.' ? 'Accuracy' : a.en)}</Th>)
              )}
            </tr>
          </thead>
          <tbody>
            {!rows.length && <tr><td colSpan={NC} className="py-8 text-center text-zinc-500">{t('No matches match these filters')}</td></tr>}
            {rows.slice(0, lim).map((m, i) => {
              const key = m.i || m.t, isOpen = !!open[key], dk = dayKey(m.t)
              const header = sess && dk !== lastDay
              if (header) lastDay = dk
              const ag = dayAgg[dk], tg = tagFor(m, t), lr = m.l || 0, dl = m._dl, kd = m._kd
              return (
                <Fragment key={key}>
                  {header && (
                    <tr><td colSpan={NC} className="pb-1.5 pt-5">
                      <div className="flex items-center gap-2 text-[11px] font-bold text-zinc-300">
                        <span className="h-3 w-1 rounded-sm bg-ember-500" />{fday(m.t, lang)}
                        <span className="font-semibold text-zinc-500">· {ag.n} {t('games')} · {ag.w}W–{ag.l}L</span>
                        <Tooltip content={t('First match of the session excluded (previous rating unknown)')}>
                          <span className="ml-auto font-bold" style={{ color: ag.kn ? (ag.net >= 0 ? '#34d399' : '#f87171') : '#6b7280' }}>{ag.kn ? sgn(ag.net) : '—'}</span>
                        </Tooltip>
                      </div>
                    </td></tr>
                  )}
                  <motion.tr
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 16) * 0.025 }}
                    onClick={() => setOpen((o) => ({ ...o, [key]: !o[key] }))}
                    className={cn('cursor-pointer border-t border-white/[0.05] transition-colors hover:bg-white/[0.04]', isOpen && 'bg-white/[0.03]')}
                  >
                    <td className="whitespace-nowrap py-2.5 pr-3 text-xs text-zinc-400">
                      <motion.span animate={{ rotate: isOpen ? 90 : 0 }} className="mr-1 inline-block text-zinc-600">▸</motion.span>
                      {sess ? ftime(m.t) : `${fday(m.t, lang)} ${ftime(m.t)}`}
                    </td>
                    <td className="whitespace-nowrap py-2.5 pr-3 font-semibold text-white"><span className="mr-2 inline-block size-2 rounded-[2px]" style={{ background: mapColor(m.m) }} />{mapName(m.m)}</td>
                    <td className="whitespace-nowrap py-2.5 pr-3">
                      <Badge variant={m.o}>{t(m.o.toUpperCase())}</Badge>
                      <b className="ml-2 tabular-nums text-white">{m.s ? `${m.s[0]}–${m.s[1]}` : ''}</b>
                      {tg && <span className="ml-1.5 hidden text-[9px] font-bold sm:inline lg:hidden 2xl:inline" style={{ color: tg[1] }}>{tg[0]}</span>}
                    </td>
                    {view === 'ov' ? (
                      <>
                        <td className="py-2.5 pr-3 text-right font-bold tabular-nums" style={{ color: dl == null ? '#6b7280' : dl >= 0 ? '#34d399' : '#f87171' }}>{dl == null ? '—' : sgn(dl)}</td>
                        <td className="hidden py-2.5 pr-3 text-right font-display font-bold tabular-nums sm:table-cell" style={{ color: m.rt === 11 && isn(m.r) ? premColor(m.r) : '#6b7280' }}>{m.rt === 11 && isn(m.r) ? fmt(m.r) : '—'}</td>
                        <td className="hidden whitespace-nowrap py-2.5 pr-3 text-right text-xs tabular-nums md:table-cell lg:hidden 2xl:table-cell">{isn(m.k) && kd != null ? <>{m.k} / {m.d} / {m.a}<b className="ml-1.5" style={{ color: kd >= 1 ? '#34d399' : '#f87171' }}>{kd.toFixed(2)}</b></> : <span className="text-zinc-600">—</span>}</td>
                      </>
                    ) : (
                      AIM.slice(0, 4).map((a, ix) => (
                        <td key={a.k} className={cn('py-2.5 pr-3 text-right text-xs font-semibold tabular-nums', ix >= 2 ? 'hidden md:table-cell' : 'hidden sm:table-cell')} style={{ color: gcol(goodness(avg[a.k as string], num(m, a.k), a.low)) }}>{fv(a, num(m, a.k))}</td>
                      ))
                    )}
                  </motion.tr>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <tr>
                        <td colSpan={NC} className="p-0">
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                            <Expanded m={m} avg={avg} />
                          </motion.div>
                        </td>
                      </tr>
                    )}
                  </AnimatePresence>
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </ScrollArea>
    </Card>
  )
}

export function MatchesPanel({ lt }: { lt: Leetify }) {
  const { t } = useI18n()
  const all = useMemo(() => prepRows(lt), [lt])
  const [map, setMap] = useState('all')
  const n = all.filter((x) => x.rt === 11 && isn(x.r)).length
  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[640px] lg:gap-4">
      <PanelHeader index="03" eyebrow="Matches" title={t('Every game, tracked')} accent="#22c55e" right={<Badge>{t('Last {n} matches', { n })}</Badge>} />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-4">
        <div className="flex flex-col gap-3 lg:col-span-7 lg:min-h-0 lg:gap-4">
          <Card pad="sm" className="shrink-0">
            <Tabs defaultValue="prem">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-lg bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25"><TrendingUp className="size-4" /></span>
                <TabsList>
                  <TabsTrigger value="prem">{t('Premier rating')}</TabsTrigger>
                  <TabsTrigger value="aim">{t('Aim trends')}</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="prem"><PremierChart all={all} /></TabsContent>
              <TabsContent value="aim"><AimTrends all={all} /></TabsContent>
            </Tabs>
          </Card>
          <MapStats all={all} map={map} setMap={setMap} />
        </div>
        <div className="lg:col-span-5 lg:min-h-0">
          <MatchTable all={all} map={map} setMap={setMap} />
        </div>
      </Reveal>
    </div>
  )
}
