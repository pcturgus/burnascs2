import { Fragment, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, ChevronDown, ExternalLink, SlidersHorizontal } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { dayKey, fday, fmt, ftime, isn, mapColor, mapName, premColor, sgn } from '@/lib/format'
import type { Match } from '@/lib/types'
import { AIM, avgOf, fv, gcol, goodness, num, outCol, tagFor } from '@/lib/matches'
import { Select } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip } from '@/components/ui/tooltip'
import { Popover } from '@/components/ui/popover'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { cn } from '@/lib/utils'
import { mapImg } from '@/data/maps'
import { useBackdrop } from '@/components/cs/Backdrop'

const modeOf = (m: Match) => {
  const ds = (m.ds || '').toLowerCase()
  if (ds.includes('faceit')) return 'FACEIT'
  if (ds.includes('wingman') || m.rt === 7) return 'Wingman'
  if (m.rt === 11) return 'Premier'
  if (ds.includes('renown')) return 'Renown'
  if (ds.includes('matchmaking')) return 'Competitive'
  return ds ? ds : 'Premier'
}
const rt = (x?: number) => (isn(x) ? (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(2) : '—')

/* ---------- Form: last N results as dots ---------- */
export function FormDots({ all, n = 10 }: { all: Match[]; n?: number }) {
  const { t } = useI18n()
  const last = all.slice(0, n).reverse()
  return (
    <div className="flex items-center gap-1">
      {last.map((m, i) => (
        <Tooltip key={(m.i || m.t) + i} content={`${mapName(m.m)} ${m.s ? `${m.s[0]}–${m.s[1]}` : ''}`}>
          <motion.span
            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 + i * 0.04, type: 'spring', stiffness: 500, damping: 20 }}
            className="grid size-[18px] place-items-center rounded-[5px] text-[9px] font-extrabold text-black/80"
            style={{ background: outCol(m.o) }}
          >
            {m.o === 'win' ? t('W') : m.o === 'loss' ? t('L') : t('T')}
          </motion.span>
        </Tooltip>
      ))}
    </div>
  )
}

/* ---------- Expanded details ---------- */
function Details({ m, avg }: { m: Match; avg: Record<string, number | null> }) {
  const { t } = useI18n()
  const kd = isn(m.k) ? (m.d ? m.k / m.d : m.k) : null
  const lr = m.l || 0
  const Stat = ({ l, v, c, sub }: { l: string; v: React.ReactNode; c?: string; sub?: React.ReactNode }) => (
    <div className="rounded-xl bg-black/30 px-3 py-2">
      <div className="text-[9px] font-bold uppercase tracking-[0.14em] text-zinc-500">{l}</div>
      <div className="text-sm font-bold tabular-nums" style={{ color: c || '#f4f4f5' }}>{v}</div>
      {sub && <div className="text-[10px] text-zinc-500">{sub}</div>}
    </div>
  )
  return (
    <div className="space-y-2 px-3 pb-3 pt-1 @container">
      {isn(m.k) && kd != null && (
        <div className="grid grid-cols-2 gap-1.5 @[420px]:grid-cols-4 @[640px]:grid-cols-5">
          <Stat l="K / D / A" v={<>{m.k} / {m.d} / {m.a}</>} sub={<span style={{ color: kd >= 1 ? '#34d399' : '#f87171' }}>K/D {kd.toFixed(2)}</span>} />
          <Stat l="ADR" v={isn(m.adr) ? fmt(m.adr) : '—'} sub={isn(m.dmg) ? `${fmt(m.dmg)} ${t('Damage').toLowerCase()}` : undefined} />
          <Stat l={t('HS kills')} v={`${m.hsk || 0}`} sub={`${m.k ? Math.round(((m.hsk || 0) / m.k) * 100) : 0}%`} />
          <Stat l="MVP" v={isn(m.mvp) ? m.mvp : '—'} />
          <Stat l={t('Multi-kills')} v={(m.mk || []).map((x, i) => (x > 0 ? `${i + 2}K×${x}` : '')).filter(Boolean).join(' ') || '—'} />
          <Stat l={t('Trade (done / chances)')} v={isn(m.trd) ? `${m.trd} / ${m.tro}` : '—'} />
          <Stat l={t('Flashes (hit / thrown)')} v={isn(m.flh) ? `${m.flh} / ${m.flt}` : '—'} />
          <Stat l={t('CT rating')} v={rt(m.ctl)} c={isn(m.ctl) && m.ctl < 0 ? '#f87171' : '#34d399'} />
          <Stat l={t('T rating')} v={rt(m.tl)} c={isn(m.tl) && m.tl < 0 ? '#f87171' : '#34d399'} />
          <Stat l="Leetify" v={rt(lr)} c={lr >= 0 ? '#34d399' : '#f87171'} />
        </div>
      )}
      <div className="grid grid-cols-2 gap-1.5 @[420px]:grid-cols-5">
        {AIM.map((a) => {
          const v = num(m, a.k), av = avg[a.k as string]
          return <Stat key={a.k} l={t(a.en)} v={fv(a, v)} c={gcol(goodness(av, v, a.low))} sub={`${t('Your average')}: ${fv(a, av)}`} />
        })}
      </div>
      <div className="flex items-center gap-3 text-[11px] text-zinc-500">
        {m.s && <span>{t('Rounds')}: <b className="text-zinc-300">{m.s[0] + m.s[1]}</b></span>}
        {m.i && <a className="ml-auto inline-flex items-center gap-1 font-bold text-ember-400 hover:text-ember-300" target="_blank" rel="noopener" href={`https://leetify.com/app/match-details/${m.i}/overview`}>{t('Open on Leetify')} <ExternalLink className="size-3" /></a>}
      </div>
    </div>
  )
}

/* ---------- Match list ---------- */
type SortK = 't' | 'm' | 'o' | '_dl' | 'r' | '_kd' | 'adr' | 'l' | 'rx' | 'pa' | 'ac' | 'hs'

export function MatchList({ all, compact = false, onAll, className, limit }: { all: Match[]; compact?: boolean; onAll?: () => void; className?: string; limit?: number }) {
  const { t, lang } = useI18n()
  const { setPreview } = useBackdrop()
  useEffect(() => () => setPreview(null), [setPreview])
  const [view, setView] = useState<'ov' | 'aim'>('ov')
  const [res, setRes] = useState('all')
  const [map, setMap] = useState('all')
  const [mode, setMode] = useState('all')
  const [sort, setSort] = useState<{ k: SortK; d: number }>({ k: 't', d: -1 })
  const [open, setOpen] = useState<string | null>(null)

  const avg = useMemo(() => { const o: Record<string, number | null> = {}; AIM.forEach((a) => (o[a.k as string] = avgOf(all, a.k))); return o }, [all])
  const modes = useMemo(() => Array.from(new Set(all.map(modeOf))), [all])
  const maps = useMemo(() => Array.from(new Set(all.map((m) => m.m).filter(Boolean) as string[])).sort(), [all])

  const rows = useMemo(() => {
    const val = (m: Match): number | string | null => {
      if (sort.k === 't') return new Date(m.t).getTime()
      if (sort.k === 'm') return mapName(m.m)
      if (sort.k === 'o') return m.o === 'win' ? 2 : m.o === 'tie' ? 1 : 0
      const v = (m as Record<string, unknown>)[sort.k]
      return isn(v) ? v : null
    }
    const r = all
      .filter((m) => (res === 'all' || m.o === res) && (map === 'all' || m.m === map) && (mode === 'all' || modeOf(m) === mode))
      .sort((a, b) => {
        const x = val(a), y = val(b)
        if (x == null && y == null) return 0
        if (x == null) return 1
        if (y == null) return -1
        if (typeof x === 'string') return sort.d * x.localeCompare(y as string)
        return sort.d * (x - (y as number))
      })
    return r
  }, [all, res, map, mode, sort])
  const shown = limit ? rows.slice(0, limit) : rows

  const grouped = sort.k === 't' && sort.d === -1
  const dayAgg = useMemo(() => {
    const o: Record<string, { n: number; w: number; l: number; net: number; kn: number }> = {}
    rows.forEach((m) => { const a = (o[dayKey(m.t)] ||= { n: 0, w: 0, l: 0, net: 0, kn: 0 }); a.n++; if (m.o === 'win') a.w++; else if (m.o === 'loss') a.l++; if (m._dl != null) { a.net += m._dl; a.kn++ } })
    return o
  }, [rows])
  const today = dayKey(new Date().toISOString())
  const yest = dayKey(new Date(Date.now() - 864e5).toISOString())

  const H = ({ k, children, cls }: { k: SortK; children: React.ReactNode; cls?: string }) => (
    <button onClick={() => setSort((s) => (s.k === k ? { k, d: -s.d } : { k, d: k === 'm' ? 1 : -1 }))} className={cn('whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.14em] transition-colors hover:text-zinc-200', sort.k === k ? 'text-zinc-200' : 'text-zinc-500', cls)}>
      {children}{sort.k === k ? (sort.d === 1 ? ' ↑' : ' ↓') : ''}
    </button>
  )

  let lastDay: string | null = null
  return (
    <div className={cn('flex min-h-0 flex-col @container', className)}>
      {!compact && (
        <div className="mb-3 flex items-center gap-2">
          <ToggleGroup type="single" value={res} onValueChange={(v) => v && setRes(v)} className="min-w-0 [&>button]:px-2.5">
            {[['all', 'All'], ['win', 'Wins'], ['loss', 'Losses'], ['tie', 'Ties']].map(([v, l]) => <ToggleGroupItem key={v} value={v}>{t(l)}</ToggleGroupItem>)}
          </ToggleGroup>
          <Popover
            trigger={
              <button className={cn('relative ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors', view !== 'ov' || map !== 'all' || mode !== 'all' ? 'border-ember-500/50 bg-ember-500/10 text-white' : 'border-white/10 bg-black/40 text-zinc-300 hover:text-white')}>
                <SlidersHorizontal className="size-3.5" />{t('Filters')}
                {(view !== 'ov' || map !== 'all' || mode !== 'all') && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-ember-500 ring-2 ring-[#0b0b10]" />}
              </button>
            }
          >
            <div className="space-y-3">
              <div>
                <div className="eyebrow mb-1.5">{t('Columns')}</div>
                <ToggleGroup type="single" value={view} onValueChange={(v) => v && setView(v as 'ov' | 'aim')} className="w-full [&>button]:flex-1">
                  <ToggleGroupItem value="ov">{t('Overview')}</ToggleGroupItem>
                  <ToggleGroupItem value="aim">{t('Aim')}</ToggleGroupItem>
                </ToggleGroup>
              </div>
              <div>
                <div className="eyebrow mb-1.5">{t('Map')}</div>
                <Select value={map} onValueChange={setMap} className="w-full justify-between" options={[{ value: 'all', label: t('All maps') }, ...maps.map((m) => ({ value: m, label: mapName(m) }))]} />
              </div>
              {modes.length > 1 && (
                <div>
                  <div className="eyebrow mb-1.5">{t('Mode')}</div>
                  <Select value={mode} onValueChange={setMode} className="w-full justify-between" options={[{ value: 'all', label: t('All modes') }, ...modes.map((x) => ({ value: x, label: x }))]} />
                </div>
              )}
              {(view !== 'ov' || map !== 'all' || res !== 'all' || mode !== 'all') && (
                <button onClick={() => { setView('ov'); setMap('all'); setRes('all'); setMode('all') }} className="w-full rounded-lg py-1.5 text-xs font-semibold text-zinc-400 hover:bg-white/5 hover:text-white">{t('Reset')}</button>
              )}
              <div className="text-center text-[11px] text-zinc-500">{rows.length} / {all.length}</div>
            </div>
          </Popover>
        </div>
      )}

      {/* column header */}
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-2 pb-2 @[420px]:gap-3 @[420px]:px-3">
        <H k="m" cls="min-w-0 flex-1 text-left">{t('Map')}</H>
        <H k="o" cls="w-14 text-left @[420px]:w-[4.5rem]">{t('Result')}</H>
        <H k="_dl" cls="w-14 text-right @[420px]:w-[4.5rem]">± / Premier</H>
        {view === 'ov' ? (
          <>
            <H k="_kd" cls="hidden w-[5.5rem] text-right @[460px]:block">K / D / A</H>
            <H k="adr" cls="hidden w-12 text-right @[560px]:block">ADR</H>
            <H k="l" cls="hidden w-14 text-right @[640px]:block">Leetify</H>
          </>
        ) : (
          AIM.slice(0, 4).map((a, i) => <H key={a.k} k={a.k as SortK} cls={cn('hidden w-14 text-right', ['@[460px]:block', '@[540px]:block', '@[620px]:block', '@[700px]:block'][i])}>{t(a.en)}</H>)
        )}
        <span className="w-4" />
      </div>

      <ScrollArea className={cn('-mx-1 px-1', compact ? 'flex-1' : 'max-h-[70svh] lg:max-h-none lg:flex-1')}>
        <div className="space-y-1 pb-2 pt-1" data-noswipe onMouseLeave={() => setPreview(null)}>
          {!rows.length && <div className="py-10 text-center text-sm text-zinc-500">{t('No matches match these filters')}</div>}
          {shown.map((m, i) => {
            const key = m.i || m.t, isOpen = open === key, dk = dayKey(m.t)
            const header = grouped && dk !== lastDay
            if (header) lastDay = dk
            const ag = dayAgg[dk], tg = tagFor(m, t), dl = m._dl, kd = m._kd, oc = outCol(m.o)
            const dayLabel = dk === today ? t('Today') : dk === yest ? t('Yesterday') : fday(m.t, lang)
            return (
              <Fragment key={key}>
                {header && (
                  <div className="flex items-center gap-2 px-1 pb-1 pt-3 first:pt-1">
                    <span className="text-[11px] font-bold text-zinc-200">{dayLabel}</span>
                    <span className="text-[11px] text-zinc-500">{ag.n} {t('games')} · <span className="text-emerald-400">{ag.w}W</span>–<span className="text-red-400">{ag.l}L</span></span>
                    <span className="h-px flex-1 bg-white/[0.06]" />
                    {ag.kn > 0 && <span className="rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums" style={{ color: ag.net >= 0 ? '#34d399' : '#f87171', background: ag.net >= 0 ? 'rgba(52,211,153,.1)' : 'rgba(248,113,113,.1)' }}>{sgn(ag.net)}</span>}
                  </div>
                )}
                <motion.div
                  onMouseEnter={() => setPreview(m.m || null)}
                  initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 14) * 0.025 }}
                  className={cn('relative overflow-hidden rounded-xl border transition-colors', isOpen ? 'border-white/10 bg-white/[0.05]' : 'border-transparent bg-white/[0.02] hover:bg-white/[0.05]')}
                >
                  {mapImg(m.m) && (
                    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-2/3 opacity-[0.13] [mask-image:linear-gradient(90deg,#000,transparent)]" style={{ backgroundImage: `url(${mapImg(m.m)})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                  )}
                  <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: oc, boxShadow: `0 0 12px ${oc}` }} />
                  <button onClick={() => setOpen(isOpen ? null : key)} className="relative flex w-full items-center gap-2 py-2.5 pl-3 pr-2 text-left @[420px]:gap-3 @[420px]:pl-3.5 @[420px]:pr-3">
                    {/* map */}
                    <span className="flex min-w-0 flex-1 items-center gap-2 @[420px]:gap-2.5">
                      <span className="relative block h-7 w-10 shrink-0 overflow-hidden rounded-md @[420px]:h-9 @[420px]:w-14 @[420px]:rounded-lg" style={{ boxShadow: `0 0 0 1px ${mapColor(m.m)}55` }}>
                        {mapImg(m.m) ? (
                          <img src={mapImg(m.m)!} alt="" loading="lazy" className="size-full object-cover" />
                        ) : (
                          <span className="block size-full" style={{ background: `linear-gradient(135deg, ${mapColor(m.m)}55, ${mapColor(m.m)}11)` }} />
                        )}
                        <span className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-[13px] font-semibold text-white @[420px]:text-sm">{mapName(m.m)}</span>
                          {modes.length > 1 && <span className="shrink-0 rounded bg-white/[0.07] px-1 py-px text-[9px] font-bold uppercase tracking-wider text-zinc-400">{modeOf(m)}</span>}
                          {m.bp ? <Tooltip content={t('A banned player was in this match')}><span className="shrink-0 rounded bg-red-500/15 px-1 py-px text-[9px] font-bold text-red-400">⚠ BAN</span></Tooltip> : null}
                        </span>
                        <span className="block text-[11px] tabular-nums text-zinc-500">{grouped ? ftime(m.t) : `${fday(m.t, lang)} · ${ftime(m.t)}`}</span>
                      </span>
                    </span>
                    {/* score */}
                    <span className="w-14 @[420px]:w-[4.5rem]">
                      <span className="block font-display text-base font-bold leading-tight tabular-nums @[420px]:text-lg" style={{ color: oc }}>{m.s ? `${m.s[0]}–${m.s[1]}` : t(m.o.toUpperCase())}</span>
                      {tg && <span className="block truncate text-[10px] font-semibold" style={{ color: tg[1] }}>{tg[0]}</span>}
                    </span>
                    {/* rating */}
                    <span className="w-14 text-right @[420px]:w-[4.5rem]">
                      <span className="block text-sm font-bold tabular-nums" style={{ color: dl == null ? '#52525b' : dl >= 0 ? '#34d399' : '#f87171' }}>{dl == null ? '—' : sgn(dl)}</span>
                      <span className="block font-display text-[11px] font-bold tabular-nums" style={{ color: m.rt === 11 && isn(m.r) ? premColor(m.r) : '#52525b' }}>{m.rt === 11 && isn(m.r) ? fmt(m.r) : '—'}</span>
                    </span>
                    {view === 'ov' ? (
                      <>
                        <span className="hidden w-[5.5rem] text-right @[460px]:block">
                          <span className="block text-xs tabular-nums text-zinc-300">{isn(m.k) ? `${m.k} / ${m.d} / ${m.a}` : '—'}</span>
                          {kd != null && <span className="block text-[11px] font-bold tabular-nums" style={{ color: kd >= 1 ? '#34d399' : '#f87171' }}>{kd.toFixed(2)}</span>}
                        </span>
                        <span className="hidden w-12 text-right text-xs tabular-nums text-zinc-300 @[560px]:block">{isn(m.adr) ? fmt(m.adr) : '—'}</span>
                        <span className="hidden w-14 text-right text-xs font-semibold tabular-nums @[640px]:block" style={{ color: (m.l || 0) >= 0 ? '#34d399' : '#f87171' }}>{rt(m.l)}</span>
                      </>
                    ) : (
                      AIM.slice(0, 4).map((a, ix) => (
                        <span key={a.k} className={cn('hidden w-14 text-right text-xs font-semibold tabular-nums', ['@[460px]:block', '@[540px]:block', '@[620px]:block', '@[700px]:block'][ix])} style={{ color: gcol(goodness(avg[a.k as string], num(m, a.k), a.low)) }}>{fv(a, num(m, a.k))}</span>
                      ))
                    )}
                    <motion.span animate={{ rotate: isOpen ? 180 : 0 }} className="w-4 text-zinc-500"><ChevronDown className="size-4" /></motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                        <Details m={m} avg={avg} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Fragment>
            )
          })}
          {onAll && (
            <button onClick={onAll} className="mt-2 flex w-full items-center justify-center gap-1 rounded-xl border border-white/[0.06] py-2.5 text-xs font-bold text-zinc-400 transition hover:border-white/15 hover:text-white">
              {t('All matches')} <ArrowUpRight className="size-3.5" />
            </button>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}
