import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowUp, Minus, Radio, Trophy } from 'lucide-react'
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
    <div className="glass flex min-h-0 flex-col rounded-md p-4 lg:col-span-8">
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
        <div className="space-y-2">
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
    <div className="glass flex min-h-0 flex-col rounded-md p-4 lg:col-span-4">
      <div className="mb-3 flex items-baseline gap-2">
        <Trophy className="size-4 self-center text-ember-400" />
        <span className="font-display text-sm font-bold uppercase tracking-wide text-white">{t('VRS ranking')}</span>
        {d?.date && <span className="ml-auto text-[11px] text-zinc-500">{new Date(d.date).toLocaleDateString(lang === 'lt' ? 'lt-LT' : 'en-GB', { day: 'numeric', month: 'short' })}</span>}
      </div>
      {err ? <Empty text={t('Ranking is unavailable right now.')} /> : !d ? <Skel n={8} /> : (
        <ol className="space-y-0.5">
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

type Move = { name: string; skin: string; wear: string | null; st: boolean; sv: boolean; img: string | null; price: number; prev: number; ch: number; vol: number; url: string | null }
const eur = (n: number) => new Intl.NumberFormat('lt-LT', { style: 'currency', currency: 'EUR', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n)

function MoveCard({ x, i }: { x: Move; i: number }) {
  const [ok, setOk] = useState(false)
  const down = x.ch < 0
  const col = down ? '#f87171' : '#34d399'
  const [weapon, ...rest] = x.skin.split(' | ')
  const Wrap = (x.url ? 'a' : 'div') as 'a'
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }}>
      <Wrap {...(x.url ? { href: x.url, target: '_blank', rel: 'noopener' } : {})} title={x.name}
        className="group relative block overflow-hidden rounded-md border border-white/[0.06] bg-gradient-to-b from-white/[0.04] to-black/30 p-3 transition-colors hover:border-white/20"
        style={{ boxShadow: `inset 0 -2px 0 ${col}` }}>
        <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-display text-sm font-bold tabular-nums" style={{ color: col, background: down ? 'rgba(248,113,113,.12)' : 'rgba(52,211,153,.12)' }}>
          {down ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />}{Math.abs(x.ch).toFixed(1)}%
        </span>
        <div className="absolute inset-x-0 top-6 mx-auto h-16 w-24 rounded-full blur-2xl" style={{ background: col, opacity: 0.1 }} />
        <div className="relative h-20">
          {!ok && <div className="absolute inset-x-6 inset-y-3 animate-pulse rounded-md bg-white/[0.05]" />}
          {x.img && <img src={x.img} alt="" decoding="async" loading="lazy" onLoad={() => setOk(true)} className={cn('h-20 w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,.6)] transition duration-500 group-hover:scale-105', ok ? 'opacity-100' : 'opacity-0')} />}
        </div>
        <div className="relative mt-2 truncate text-[10px] uppercase tracking-wider text-zinc-500">{weapon}</div>
        <div className="relative truncate text-[13px] font-semibold text-white">{rest.join(' | ') || weapon}</div>
        <div className="relative flex items-center gap-1.5 text-[10px] text-zinc-500">
          {x.st && <span className="font-bold text-orange-400">StatTrak™</span>}
          {x.sv && <span className="font-bold text-yellow-300">Souvenir</span>}
          <span className="truncate">{x.wear || ''}</span>
        </div>
        <div className="relative mt-1.5 flex items-baseline gap-2">
          <span className="font-display text-lg font-bold tabular-nums text-white">{eur(x.price)}</span>
          <span className="text-[11px] tabular-nums text-zinc-500 line-through">{eur(x.prev)}</span>
        </div>
      </Wrap>
    </motion.div>
  )
}

function Skins() {
  const { t } = useI18n()
  const [tab, setTab] = useState<'drops' | 'rises'>('drops')
  const [more, setMore] = useState(false)
  const [s, set] = useState<{ d: { drops: Move[]; rises: Move[]; fetchedAt: string } | null; err: boolean }>({ d: null, err: false })
  useEffect(() => {
    fetch('/api/skins').then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => set({ d, err: false }), () => set({ d: null, err: true }))
  }, [])
  const list = s.d ? s.d[tab] : []
  return (
    <div className="glass rounded-md p-4 lg:col-span-12">
      <div className="mb-3 flex flex-wrap items-center gap-1">
        <span className="mr-3 font-display text-sm font-bold uppercase tracking-wide text-white">{t('Skin market')}</span>
        {([['drops', t('Biggest drops')], ['rises', t('Biggest rises')]] as const).map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); setMore(false) }} className={cn('relative inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wide transition-colors', tab === k ? 'text-white' : 'text-zinc-500 hover:text-zinc-300')}>
            {k === 'drops' ? <ArrowDown className="size-3.5 text-red-400" /> : <ArrowUp className="size-3.5 text-emerald-400" />}{l}
            {tab === k && <motion.span layoutId="skin-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-ember-500" />}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-zinc-500">{t('Last 24 h vs 7-day median price')}</span>
      </div>
      {s.err ? <Empty text={t('Skin prices are unavailable right now.')} /> : !s.d ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-48 animate-pulse rounded-md bg-white/[0.04]" />)}</div>
      ) : list.length === 0 ? <Empty text={t('No big price moves today.')} /> : (
        <>
          <div key={tab} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {list.slice(0, more ? 24 : 12).map((x, i) => <MoveCard key={x.name} x={x} i={i} />)}
          </div>
          {list.length > 12 && (
            <div className="mt-3 flex justify-center">
              <button onClick={() => setMore((m) => !m)} className="rounded-full border border-white/10 px-4 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white">{more ? t('Show less') : t('Show more')} ({list.length})</button>
            </div>
          )}
        </>
      )}
      <div className="mt-2.5 text-[11px] text-zinc-600">{t('Prices: Skinport sales, updated every few hours. Click a skin to open it on Skinport.')}</div>
    </div>
  )
}

export function ProPanel() {
  const { t } = useI18n()
  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <PanelHeader index="08" eyebrow={t('Pro scene')} title={t('Pro CS2 scene')} accent="#e0a23a" />
      <Reveal className="grid gap-3 lg:grid-cols-12 lg:gap-4">
        <Matches />
        <Rankings />
        <Skins />
      </Reveal>
    </div>
  )
}
