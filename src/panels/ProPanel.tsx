import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowUp, Flag, Minus, Radio, Trophy, User } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { mapImg } from '@/data/maps'
import { cn } from '@/lib/utils'
import { Reveal } from '@/components/fx/Reveal'
import { PanelHeader } from './PanelHeader'

type Team = { name: string; tag?: string; logo?: string | null; cc?: string; rank?: number; score: number | null }
type PMatch = { id: string; at: string; status: string; bo?: number; event?: string; eventLogo?: string | null; t1: Team; t2: Team; win: 0 | 1 | 2; maps: { n: string; a: number | null; b: number | null }[] }
type Ranked = Team & { rank: number; points: number; change: number; region?: string }

/* one fetch per section; the server caches each for hours, so this is cheap */
const cache = new Map<string, Promise<any>>()
function useCito<T>(qs: string) {
  const [s, set] = useState<{ d: T | null; err: string | null }>({ d: null, err: null })
  useEffect(() => {
    let off = false
    set((p) => ({ ...p, err: null }))
    if (!cache.has(qs)) cache.set(qs, fetch('/api/cito?' + qs).then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error || 'HTTP ' + r.status); return j }))
    cache.get(qs)!.then((d) => !off && set({ d, err: null }), (e) => { cache.delete(qs); if (!off) set({ d: null, err: String(e.message || e) }) })
    return () => { off = true }
  }, [qs])
  return s
}


function Logo({ t, size = 'size-7' }: { t: Team; size?: string }) {
  const [bad, setBad] = useState(false)
  // many team logos are black: a light tile + thin glow keeps them visible on the dark UI
  if (t.logo && !bad) return (
    <span className={cn(size, 'grid shrink-0 place-items-center rounded bg-white/[0.07] p-0.5 ring-1 ring-white/[0.06]')}>
      <img src={t.logo} alt="" loading="lazy" onError={() => setBad(true)} className="size-full object-contain [filter:drop-shadow(0_0_1px_rgba(255,255,255,.55))]" />
    </span>
  )
  return <span className={cn(size, 'grid shrink-0 place-items-center rounded bg-white/[0.06] font-display text-[10px] font-bold text-zinc-400')}>{(t.tag || t.name).slice(0, 3).toUpperCase()}</span>
}

function Empty({ text }: { text: string }) {
  return <div className="grid min-h-[120px] place-items-center px-4 text-center text-sm text-zinc-500">{text}</div>
}
function Skel({ n = 5 }: { n?: number }) {
  return <div className="space-y-2 p-1">{Array.from({ length: n }, (_, i) => <div key={i} className="h-14 animate-pulse rounded-md bg-white/[0.04]" />)}</div>
}

function MatchRow({ m, lang, past }: { m: PMatch; lang: string; past: boolean }) {
  const d = new Date(m.at)
  const live = m.status === 'live'
  const loc = lang === 'lt' ? 'lt-LT' : 'en-GB'
  const day = d.toLocaleDateString(loc, { weekday: 'short', day: 'numeric', month: 'short' })
  const time = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
  const side = (t: Team, n: 1 | 2) => (
    <div className={cn('flex min-w-0 items-center gap-2.5', n === 2 && 'flex-row-reverse text-right')}>
      <Logo t={t} />
      <div className="min-w-0">
        <div className={cn('truncate text-sm font-bold', past && m.win && m.win !== n ? 'text-zinc-500' : 'text-white')}>{t.name}</div>
        {t.rank ? <div className="text-[10px] text-zinc-500">#{t.rank}</div> : null}
      </div>
    </div>
  )
  return (
    <div className={cn('group relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-md border border-white/[0.05] bg-black/25 px-3.5 py-2.5 transition-colors hover:border-ember-500/40 hover:bg-white/[0.03]', live && 'border-red-500/40')}>
      {side(m.t1, 1)}
      <div className="flex min-w-[88px] flex-col items-center">
        {past || live ? (
          <div className="font-display text-xl font-bold tabular-nums">
            <span className={m.win === 1 ? 'text-emerald-400' : 'text-zinc-300'}>{m.t1.score ?? '–'}</span>
            <span className="mx-1.5 text-zinc-600">:</span>
            <span className={m.win === 2 ? 'text-emerald-400' : 'text-zinc-300'}>{m.t2.score ?? '–'}</span>
          </div>
        ) : (
          <div className="font-display text-lg font-bold text-white tabular-nums">{time}</div>
        )}
        <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-zinc-500">
          {live ? <span className="inline-flex items-center gap-1 font-bold text-red-400"><Radio className="size-3 animate-pulse" />Live</span> : <span>{day}</span>}
          {m.bo ? <span>· BO{m.bo}</span> : null}
        </div>
      </div>
      {side(m.t2, 2)}
      <div className="col-span-3 -mt-0.5 flex min-w-0 items-center gap-2 text-[11px] text-zinc-500">
        {m.eventLogo && <img src={m.eventLogo} alt="" loading="lazy" className="size-4 shrink-0 object-contain" />}
        <span className="truncate">{m.event}</span>
        {past && m.maps.length > 0 && (
          <span className="ml-auto hidden shrink-0 gap-1 sm:flex">
            {m.maps.slice(0, 5).map((x, i) => (
              <span key={i} className="inline-flex items-center gap-1 rounded bg-white/[0.05] px-1.5 py-0.5 tabular-nums">
                {mapImg('de_' + x.n.toLowerCase()) && <img src={mapImg('de_' + x.n.toLowerCase())!} alt="" className="size-3.5 rounded-sm object-cover" />}
                {x.n}{x.a != null && x.b != null ? ` ${x.a}–${x.b}` : ''}
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  )
}

function Matches() {
  const { t, lang } = useI18n()
  const { d, err } = useCito<{ upcoming: PMatch[]; recent: PMatch[] }>('s=matches')
  const [tab, setTab] = useState<'up' | 'rec'>('up')
  const live = (d?.upcoming || []).filter((m) => m.status === 'live')
  const list = tab === 'up' ? (d?.upcoming || []).filter((m) => m.status !== 'live') : d?.recent || []
  return (
    <div className="glass flex min-h-0 flex-col rounded-md p-4 lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1">
      <div className="mb-3 flex items-center gap-1">
        {([['up', t('Upcoming')], ['rec', t('Results')]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={cn('relative px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wide transition-colors', tab === k ? 'text-white' : 'text-zinc-500 hover:text-zinc-300')}>
            {l}
            {tab === k && <motion.span layoutId="pro-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-ember-500" />}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-zinc-500">{t('Times in your time zone')}</span>
      </div>
      {err ? <Empty text={t('Pro match data is unavailable right now.')} /> : !d ? <Skel /> : (
        <div data-lenis-prevent className="space-y-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto thin-scroll lg:pr-1">
          {live.length > 0 && tab === 'up' && live.map((m) => <MatchRow key={m.id} m={m} lang={lang} past={false} />)}
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-2">
              {list.length ? list.map((m) => <MatchRow key={m.id} m={m} lang={lang} past={tab === 'rec'} />) : <Empty text={t('No matches to show.')} />}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

function Rankings() {
  const { t, lang } = useI18n()
  const { d, err } = useCito<{ teams: Ranked[]; date?: string }>('s=rankings')
  return (
    <div className="glass flex min-h-0 flex-col rounded-md p-4 lg:col-span-3 lg:col-start-10 lg:row-start-1">
      <div className="mb-3 flex items-baseline gap-2">
        <Trophy className="size-4 self-center text-ember-400" />
        <span className="font-display text-sm font-bold uppercase tracking-wide text-white">{t('VRS ranking')}</span>
        {d?.date && <span className="ml-auto text-[11px] text-zinc-500">{new Date(d.date).toLocaleDateString(lang === 'lt' ? 'lt-LT' : 'en-GB', { day: 'numeric', month: 'short' })}</span>}
      </div>
      {err ? <Empty text={t('Ranking is unavailable right now.')} /> : !d ? <Skel n={8} /> : (
        <ol data-lenis-prevent className="space-y-0.5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto thin-scroll lg:pr-1">
          {d.teams.map((x) => (
            <li key={x.rank + x.name} className={cn('flex items-center gap-2.5 rounded px-2 py-1.5 hover:bg-white/[0.04]', x.rank <= 3 && 'bg-ember-500/[0.06]')}>
              <span className={cn('w-6 text-right font-display text-sm font-bold tabular-nums', x.rank <= 3 ? 'text-ember-400' : 'text-zinc-500')}>{x.rank}</span>
              <Logo t={x} size="size-6" />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{x.name}</span>
              <span className="text-[11px] tabular-nums text-zinc-500">{x.points}</span>
              <span className={cn('inline-flex w-8 items-center justify-end gap-0.5 text-[11px] font-bold tabular-nums', x.change > 0 ? 'text-emerald-400' : x.change < 0 ? 'text-red-400' : 'text-zinc-600')}>
                {x.change > 0 ? <ArrowUp className="size-3" /> : x.change < 0 ? <ArrowDown className="size-3" /> : <Minus className="size-3" />}{x.change ? Math.abs(x.change) : ''}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

type Player = { name: string; team?: string; img?: string | null; cc?: string; maps: number; rating: number; adr: number; kast: number; kd: number; kills: number; ok: number }
const METRICS = [
  { k: 'rating', l: 'Rating', f: (v: number) => v.toFixed(2) },
  { k: 'adr', l: 'ADR', f: (v: number) => v.toFixed(1) },
  { k: 'kd', l: 'K/D', f: (v: number) => v.toFixed(2) },
  { k: 'kast', l: 'KAST', f: (v: number) => Math.round(v * 100) + '%' },
  { k: 'ok', l: 'Opening kills', f: (v: number) => String(v) },
] as const
type MKey = (typeof METRICS)[number]['k']

function Face({ p, size = 'size-9' }: { p: Player; size?: string }) {
  const [bad, setBad] = useState(false)
  return p.img && !bad
    ? <img src={p.img} alt="" loading="lazy" onError={() => setBad(true)} className={cn(size, 'shrink-0 rounded-md bg-white/[0.06] object-cover object-top')} />
    : <span className={cn(size, 'grid shrink-0 place-items-center rounded-md bg-white/[0.06] text-zinc-500')}><User className="size-4" /></span>
}

function Players() {
  const { t } = useI18n()
  const { d, err } = useCito<{ players: Player[]; lt: Player[] }>('s=players')
  const [m, setM] = useState<MKey>('rating')
  const [all, setAll] = useState(false)
  const metric = METRICS.find((x) => x.k === m)!
  const list = (d?.players || []).slice().sort((a, b) => (b[m] as number) - (a[m] as number))
  const max = list.length ? (list[0][m] as number) : 1
  const min = list.length ? (list[Math.min(list.length, 40) - 1][m] as number) : 0
  const bar = (v: number) => 12 + 88 * (max > min ? (v - min) / (max - min) : 1) // spread the small differences
  return (
    <>
      <div className="glass flex min-h-0 flex-col rounded-md p-4 lg:col-span-4 lg:col-start-6 lg:row-span-2 lg:row-start-1">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="font-display text-sm font-bold uppercase tracking-wide text-white">{t('Top players')}</span>
          <span className="text-[11px] text-zinc-500">{t('VRS top 30 teams · last 90 days · min. 20 maps')}</span>
          <div className="inline-flex flex-wrap rounded-md border border-white/10 p-0.5">
            {METRICS.map((x) => (
              <button key={x.k} onClick={() => setM(x.k)} className={cn('rounded px-2.5 py-1 text-xs font-semibold transition-colors', m === x.k ? 'bg-ember-500/20 text-white' : 'text-zinc-400 hover:text-zinc-200')}>{t(x.l)}</button>
            ))}
          </div>
        </div>
        {err ? <Empty text={t('Player stats are unavailable right now.')} /> : !d ? <Skel n={6} /> : list.length === 0 ? <Empty text={t('No player stats yet.')} /> : (
          <>
            <ol data-lenis-prevent className="space-y-1 lg:min-h-0 lg:flex-1 lg:overflow-y-auto thin-scroll lg:pr-1">
              {list.slice(0, 40).map((p, i) => (
                <li key={p.name + p.team} className={cn('grid-cols-[28px_auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md px-2 py-1.5 hover:bg-white/[0.04]', i < 3 && 'bg-ember-500/[0.06]', i >= 10 && !all ? 'hidden lg:grid' : 'grid')}>
                  <span className={cn('text-right font-display text-sm font-bold tabular-nums', i < 3 ? 'text-ember-400' : 'text-zinc-500')}>{i + 1}</span>
                  <Face p={p} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2"><span className="truncate text-sm font-bold text-white">{p.name}</span>{p.cc && <span className="rounded bg-white/[0.06] px-1 text-[9px] font-bold text-zinc-400">{p.cc}</span>}</div>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="w-28 truncate text-[11px] text-zinc-500">{p.team}</span>
                      <span className="hidden h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06] sm:block"><span className="block h-full rounded-full bg-gradient-to-r from-ember-600 to-amber-300" style={{ width: `${bar(p[m] as number)}%` }} /></span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-lg font-bold tabular-nums text-white">{metric.f(p[m] as number)}</div>
                    <div className="text-[10px] text-zinc-500">{p.maps} {t('maps')}</div>
                  </div>
                </li>
              ))}
            </ol>
            {list.length > 10 && <div className="mt-2 flex justify-center lg:hidden"><button onClick={() => setAll((x) => !x)} className="rounded-full border border-white/10 px-4 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white">{all ? t('Show less') : t('Show more')} ({Math.min(40, list.length)})</button></div>}
          </>
        )}
      </div>
      <div className="glass flex min-h-0 flex-col rounded-md p-4 lg:col-span-3 lg:col-start-10 lg:row-start-2">
        <div className="mb-3 flex items-center gap-2"><Flag className="size-4 text-ember-400" /><span className="font-display text-sm font-bold uppercase tracking-wide text-white">{t('Lithuanians in the pro scene')}</span></div>
        {err ? <Empty text={t('Player stats are unavailable right now.')} /> : !d ? <Skel n={2} /> : d.lt.length === 0 ? <Empty text={t('No Lithuanian players in the top 200 right now.')} /> : (
          <div data-lenis-prevent className="space-y-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto thin-scroll lg:pr-1">
            {d.lt.map((p) => (
              <div key={p.name} className="flex items-center gap-3 rounded-md bg-black/25 p-3">
                <Face p={p} size="size-14" />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-display text-xl font-bold text-white">{p.name}</div>
                  <div className="truncate text-xs text-zinc-400">{p.team}</div>
                </div>
                <div className="grid grid-cols-2 gap-x-3 text-right text-[11px] text-zinc-500">
                  <span>Rating</span><b className="font-display text-sm text-white tabular-nums">{p.rating.toFixed(2)}</b>
                  <span>ADR</span><b className="font-display text-sm text-white tabular-nums">{p.adr.toFixed(0)}</b>
                  <span>K/D</span><b className="font-display text-sm text-white tabular-nums">{p.kd.toFixed(2)}</b>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="mt-auto pt-3 text-[11px] text-zinc-600">{t('From the top 200 players by rating over the last 90 days.')}</div>
      </div>
    </>
  )
}

export function ProPanel() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[620px] lg:gap-4">
      <PanelHeader index="08" eyebrow={t('Pro scene')} title={t('Pro CS2 scene')} accent="#e0a23a" />
      {/* desktop: one screen, three columns that each scroll on their own; phone: stacked */}
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-4">
        <Matches />
        <Players />
        <Rankings />
      </Reveal>
    </div>
  )
}
