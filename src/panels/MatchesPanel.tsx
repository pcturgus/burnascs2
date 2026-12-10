import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ExternalLink, Flame, Minus, TrendingDown, TrendingUp, Trophy, User, Users } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { TIERS, fday, fmt, ftime, isn, mapName, mean, premColor, sgn } from '@/lib/format'
import type { Leetify, Match, Mate } from '@/lib/types'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { AIM, fv, num, outCol, prepRows, streak, type Aim } from '@/lib/matches'
import { Card, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Reveal } from '@/components/fx/Reveal'
import { PanelHeader } from './PanelHeader'
import { FormDots, MatchList } from './MatchList'

/* ---------------- Premier chart ---------------- */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setSize({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, size] as const
}

export function PremierChart({ all, short, fill, height = 240 }: { all: Match[]; short?: boolean; fill?: boolean; height?: number }) {
  const { t, lang } = useI18n()
  const [hover, setHover] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [boxRef, box] = useSize<HTMLDivElement>()
  const pm = useMemo(() => all.filter((x) => x.rt === 11 && isn(x.r)).slice().reverse(), [all])
  const n = pm.length
  if (n < 2) return null
  const vals = pm.map((x) => x.r as number)
  const mx = Math.max(...vals), mn = Math.min(...vals), last = vals[n - 1], net = last - vals[0]
  const wins = all.filter((x) => x.o === 'win').length, loss = all.filter((x) => x.o === 'loss').length
  const st = streak(all)
  const W = Math.max(280, box.w || 640), H = fill ? Math.max(160, box.h || 240) : height, pl = 52, pr = 12, pt = 26, pb = 26, iw = W - pl - pr, ih = H - pt - pb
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
    <div className={fill ? 'flex h-full flex-col' : ''}>
      <div className={`mb-3 grid grid-cols-3 gap-2 2xl:grid-cols-6 ${short ? 'hidden' : ''}`}>
        {tiles.map((x) => (
          <div key={x.l} className="tile !px-3 !py-1.5"><div className="eyebrow truncate">{t(x.l)}</div><div className="whitespace-nowrap font-display text-base font-bold" style={{ color: x.c }}>{x.v}</div></div>
        ))}
      </div>
      <div ref={boxRef} className={fill ? 'relative min-h-[160px] flex-1' : 'relative'} style={fill ? undefined : { height }}>
        <svg
          ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full touch-pan-y select-none"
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
            <filter id="glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          {TIERS.map(([a, b, c]) => { const lo = Math.max(a, ymin), hi = Math.min(b, ymax); return hi > lo ? <rect key={c} x={pl} y={yo(hi)} width={iw} height={yo(lo) - yo(hi)} fill={c} opacity=".05" /> : null })}
          {grid.map((v) => (
            <g key={v}><line x1={pl} x2={W - pr} y1={yo(v)} y2={yo(v)} stroke="#fff" strokeOpacity=".06" strokeDasharray="3 5" /><text x={pl - 10} y={yo(v) + 4} textAnchor="end" fontSize="11" fill="#71717a">{fmt(v)}</text></g>
          ))}
          {ticks.map((ix) => <text key={ix} x={xo(ix)} y={H - 6} textAnchor="middle" fontSize="11" fill="#71717a">{fday(pm[ix].t, lang)}</text>)}
          <motion.path d={area} fill="url(#pg)" mask="url(#pgMask)" initial={{ opacity: 0 }} whileInView={{ opacity: 0.35 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.8 }} />
          <motion.path d={line} fill="none" stroke="url(#pg)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1] }} />
          {[ip, ...(ip !== n - 1 ? [n - 1] : [])].map((i) => {
            const x = xo(i), y = yo(vals[i]), anchor = x < pl + 50 ? 'start' : x > W - pr - 50 ? 'end' : 'middle'
            return (
              <motion.g key={i} initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 2 }}>
                <circle cx={x} cy={y} r="4.5" fill={premColor(vals[i])} stroke="#fff" strokeWidth="1.5" />
                <text x={x} y={y - 11} textAnchor={anchor} fontSize="12" fontWeight="800" fill="#fff" stroke="#07070a" strokeWidth="3.5" paintOrder="stroke">{(i === ip ? t('PEAK') : t('NOW')) + ' ' + fmt(vals[i])}</text>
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
export function AimTrends({ all }: { all: Match[] }) {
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

/* ---------------- Teammates ---------------- */
function MateAvatar({ src, color }: { src?: string; color: string }) {
  const [err, setErr] = useState(false)
  return (
    <span className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-zinc-900" style={{ boxShadow: `0 0 0 2px ${color}66, 0 4px 14px -4px ${color}88` }}>
      {src && !err ? (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setErr(true)} className="size-full object-cover" />
      ) : (
        <span className="grid size-full place-items-center bg-gradient-to-br from-zinc-700 to-zinc-900 text-zinc-400"><User className="size-5" /></span>
      )}
    </span>
  )
}

const MATE_COLORS = ['#ff7a3d', '#22d3ee', '#a78bfa', '#34d399', '#f472b6', '#facc15', '#60a5fa', '#fb7185']
function Teammates({ mates }: { mates: Mate[] }) {
  const { t } = useI18n()
  if (!mates.length) return <div className="grid flex-1 place-items-center py-8 text-center text-xs text-zinc-500">{t('No teammate data yet')}</div>
  const max = Math.max(...mates.map((m) => m.n))
  return (
    <ScrollArea className="-mx-1 px-1 lg:flex-1">
      <div className="space-y-1.5" data-noswipe>
        {mates.map((m, i) => {
          const c = MATE_COLORS[i % MATE_COLORS.length]
          const hasWl = m.w != null && m.l != null
          const wr = hasWl ? (m.w as number) / Math.max(1, m.n) : null
          return (
            <motion.a
              key={m.id} href={`https://leetify.com/app/profile/${m.id}`} target="_blank" rel="noopener"
              initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              className="group flex items-center gap-3 rounded-xl bg-white/[0.02] px-2.5 py-2 transition-colors hover:bg-white/[0.05]"
            >
              <MateAvatar src={m.avatar} color={c} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-semibold text-white">{m.name}</span>
                  <ExternalLink className="size-3 shrink-0 text-zinc-600 opacity-0 transition group-hover:opacity-100" />
                </span>
                <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.span className="block h-full rounded-full" style={{ background: c }} initial={{ width: 0 }} animate={{ width: `${(m.n / max) * 100}%` }} transition={{ duration: 0.9, delay: 0.1 + i * 0.04 }} />
                </span>
              </span>
              <span className="w-14 text-right">
                <span className="block font-display text-base font-bold text-white">{m.n}</span>
                <span className="block text-[10px] text-zinc-500">{t('games')}</span>
              </span>
              {hasWl && (
                <span className="w-16 text-right">
                  <span className="block font-display text-base font-bold" style={{ color: (wr as number) >= 0.5 ? '#34d399' : '#f87171' }}>{Math.round((wr as number) * 100)}%</span>
                  <span className="block text-[10px] tabular-nums text-zinc-500">{m.w}W–{m.l}L</span>
                </span>
              )}
            </motion.a>
          )
        })}
      </div>
    </ScrollArea>
  )
}

/* ---------------- Form summary (last 20) ---------------- */
function FormSummary({ all, mates }: { all: Match[]; mates: Mate[] }) {
  const { t } = useI18n()
  const last = all.slice(0, 20)
  const has = last.some((m) => isn(m.k))
  const av = (f: (m: Match) => number | null | undefined) => mean(last.map(f).filter(isn))
  const kd = av((m) => m._kd), adr = av((m) => m.adr), lr = av((m) => m.l)
  const hs = av((m) => (isn(m.k) && m.k ? ((m.hsk || 0) / m.k) * 100 : null))
  const multi = last.reduce((s, m) => s + ((m.mk || [])[2] || 0) + ((m.mk || [])[3] || 0), 0)
  const aces = last.reduce((s, m) => s + ((m.mk || [])[3] || 0), 0)
  const best = last.filter((m) => isn(m.l)).sort((a, b) => (b.l || 0) - (a.l || 0))[0]
  const w = last.filter((m) => m.o === 'win').length
  const tiles = [
    { l: 'K/D', v: kd != null ? kd.toFixed(2) : '—', c: kd != null && kd >= 1 ? '#34d399' : '#f87171' },
    { l: 'ADR', v: adr != null ? fmt(adr) : '—' },
    { l: 'HS %', v: hs != null ? fmt(hs) + '%' : '—' },
    { l: 'Leetify', v: lr != null ? (lr >= 0 ? '+' : '−') + Math.abs(lr).toFixed(2) : '—', c: lr != null && lr >= 0 ? '#34d399' : '#f87171' },
    { l: '4K + ACE', v: has ? String(multi) : '—', sub: aces ? `${aces} ACE` : undefined },
    { l: t('Win Rate'), v: Math.round((w / Math.max(1, last.length)) * 100) + '%', c: w * 2 >= last.length ? '#34d399' : '#f87171' },
  ]
  return (
    <Card pad="sm" className="flex flex-col lg:min-h-0 lg:flex-1">
      <Tabs defaultValue="form" className="flex flex-col lg:min-h-0 lg:flex-1">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-lg bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25"><Flame className="size-4" /></span>
        <TabsList>
          <TabsTrigger value="form">{t('Form')}</TabsTrigger>
          <TabsTrigger value="mates"><Users className="mr-1 inline size-3.5" />{t('Teammates')}</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="mates" className="flex flex-col data-[state=inactive]:hidden lg:min-h-0 lg:flex-1"><Teammates mates={mates} /></TabsContent>
      <TabsContent value="form" className="flex flex-col data-[state=inactive]:hidden lg:min-h-0 lg:flex-1">
      <div className="mb-3 flex items-center justify-between"><FormDots all={all} n={10} /><span className="text-[11px] text-zinc-500">{t('last {n}', { n: last.length })}</span></div>
      <div className="grid grid-cols-3 gap-2 lg:flex-1 lg:auto-rows-fr">
        {tiles.map((x) => (
          <div key={x.l} className="tile flex flex-col justify-center !px-3 !py-2">
            <div className="eyebrow">{x.l}</div>
            <div className="font-display text-lg font-bold" style={{ color: x.c || '#fff' }}>{x.v}</div>
            {x.sub && <div className="text-[10px] font-bold text-amber-400">{x.sub}</div>}
          </div>
        ))}
      </div>
      {best && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-amber-400/20 bg-gradient-to-r from-amber-400/10 to-transparent px-3 py-2.5 ">
          <Trophy className="size-5 shrink-0 text-amber-400" />
          <div className="min-w-0 flex-1">
            <div className="eyebrow !text-amber-300/80">{t('Best match')}</div>
            <div className="truncate text-sm font-semibold text-white">
              {mapName(best.m)} <span style={{ color: outCol(best.o) }}>{best.s ? `${best.s[0]}–${best.s[1]}` : ''}</span>
              {isn(best.k) && <span className="text-zinc-400"> · {best.k}/{best.d}/{best.a}</span>}
            </div>
          </div>
          <div className="font-display text-lg font-bold text-emerald-400">+{(best.l || 0).toFixed(2)}</div>
        </div>
      )}
      </TabsContent>
      </Tabs>
    </Card>
  )
}

export function MatchesPanel({ lt }: { lt: Leetify }) {
  const { t } = useI18n()
  const all = useMemo(() => prepRows(lt), [lt])
  const n = all.filter((x) => x.rt === 11 && isn(x.r)).length
  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[640px] lg:gap-4">
      <PanelHeader index="03" eyebrow="Matches" title={t('Every game, tracked')} accent="#22c55e" right={<Badge>{t('Last {n} matches', { n })}</Badge>} />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-4">
        <div className="flex flex-col gap-3 lg:col-span-5 lg:min-h-0 lg:gap-4">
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
          <FormSummary all={all} mates={lt.teammates || []} />
        </div>
        <Card pad="sm" className="flex flex-col lg:col-span-7 lg:min-h-0">
          <CardTitle className="mb-3" icon={<Flame />} right={<FormDots all={all} n={10} />}>{t('Recent matches')}</CardTitle>
          <MatchList all={all} className="lg:flex-1" />
        </Card>
      </Reveal>
    </div>
  )
}
