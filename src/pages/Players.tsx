import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { Search, UserPlus, X } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { lvlColor, lvlFromElo } from '@/lib/format'
import { useLeetify } from '@/lib/data'
import { useMe, type ListItem } from '@/lib/account'
import { PremierBadge } from '@/components/cs/PremierBadge'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { Avatar, Frame, LeetifyCredit, SteamButton } from './Frame'

const FILTERS = [
  { id: '', label: 'All' },
  { id: 'p20', label: 'Premier 20,000+' },
  { id: 'f10', label: 'FACEIT level 10' },
  { id: 'tw', label: 'Streamers' },
] as const

function Level({ lvl }: { lvl: number }) {
  const c = lvlColor(lvl)
  return <span className="grid size-9 shrink-0 place-items-center rounded-full font-display text-base font-bold" style={{ color: c, boxShadow: `inset 0 0 0 2.5px ${c}` }} title={`FACEIT ${lvl}`}>{lvl}</span>
}

function PlayerCard({ p }: { p: ListItem }) {
  const { t } = useI18n()
  const lvl = p.faceitLevel || (p.faceitElo ? lvlFromElo(p.faceitElo) : 0)
  return (
    <a href={`/p/${p.slug}`} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70 rounded-lg">
      <SpotlightCard className="flex h-full flex-col gap-3 p-4 transition-transform group-hover:-translate-y-0.5">
        <div className="flex items-center gap-3">
          <Avatar src={p.avatar} name={p.name} className="size-12 text-xl" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-xl font-bold uppercase leading-tight text-white">{p.name}</div>
            <div className="truncate text-[12px] text-slate-400">/p/{p.slug}</div>
          </div>
          {p.twitch && <BrandIcon name="twitch" className="size-4 shrink-0 text-[#a970ff]" />}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2">
          {p.premier ? <PremierBadge value={p.premier} size="sm" /> : <span className="text-[12px] text-slate-400">{p.hasLeetify ? t('No Premier rating') : t('No Leetify stats')}</span>}
          {lvl > 0 && <Level lvl={lvl} />}
        </div>
      </SpotlightCard>
    </a>
  )
}

export function Players() {
  const { t } = useI18n()
  const me = useMe()
  const { data: burnas } = useLeetify()
  const [q, setQ] = useState('')
  const [dq, setDq] = useState('')
  const [f, setF] = useState('')
  const [res, setRes] = useState<{ state: 'loading' | 'ok' | 'nodb' | 'error'; list: ListItem[]; total: number }>({ state: 'loading', list: [], total: 0 })
  const flag = useMemo(() => new URLSearchParams(location.search).get('login'), [])

  useEffect(() => { const id = setTimeout(() => setDq(q.trim()), 250); return () => clearTimeout(id) }, [q])
  useEffect(() => {
    let off = false
    const p = new URLSearchParams()
    if (dq) p.set('q', dq)
    if (f) p.set('f', f)
    fetch('/api/profiles?' + p.toString())
      .then(async (r) => {
        if (r.status === 503) return !off && setRes({ state: 'nodb', list: [], total: 0 })
        if (!r.ok) throw new Error()
        const j = await r.json()
        if (!off) setRes({ state: 'ok', list: j.profiles || [], total: j.total || 0 })
      })
      .catch(() => !off && setRes((s) => ({ ...s, state: 'error' })))
    return () => { off = true }
  }, [dq, f])

  return (
    <Frame me={me} active="players">
      <section className="flex flex-wrap items-end gap-6">
        <div className="min-w-0 flex-[999_1_520px]">
          <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="font-display text-5xl font-bold uppercase leading-[0.95] text-white lg:text-6xl">{t('Find any CS2 player')}</motion.h1>
          <p className="mt-3 max-w-xl text-[15px] text-slate-300">{t('Stats, ranks, gear and settings in one place. Sign in with Steam and your profile builds itself.')}</p>
        </div>
        <a href="/" className="group flex-[1_1_300px]">
          <SpotlightCard className="flex items-center gap-4 p-4">
            <img src="/img/avatar.webp" alt="" className="size-14 rounded-[4px] object-cover ring-1 ring-ember-500/50" />
            <div className="min-w-0">
              <div className="eyebrow !text-ember-400">{t('First profile on the site')}</div>
              <div className="font-display text-2xl font-bold uppercase leading-tight text-white">Burnas</div>
            </div>
            {burnas.ranks.premier ? <PremierBadge value={burnas.ranks.premier} size="sm" className="ml-auto" /> : null}
          </SpotlightCard>
        </a>
      </section>

      {flag && flag !== 'cancel' && (
        <div className="mt-5 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {flag === 'nodb' ? t('Sign-in is not ready yet: the database is not connected.') : t('Steam sign-in failed. Try again.')}
        </div>
      )}

      <section className="glass mt-6 rounded-lg p-4 lg:p-5">
        <label htmlFor="psearch" className="eyebrow">{t('Search by name')}</label>
        <div className="mt-2 flex h-12 items-center gap-3 rounded-md border border-white/10 bg-black/30 px-4 focus-within:border-ember-500/60">
          <Search className="size-5 text-slate-400" />
          <input id="psearch" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Player name')} autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-slate-500" />
          {q && <button onClick={() => setQ('')} aria-label={t('Clear search')} className="grid size-8 place-items-center rounded text-slate-400 hover:text-white"><X className="size-4" /></button>}
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={t('Filter')}>
          {FILTERS.map((x) => (
            <button key={x.id} onClick={() => setF(x.id)} aria-pressed={f === x.id}
              className={cn('h-10 rounded-md border px-4 font-display text-[14px] font-semibold uppercase tracking-wide transition', f === x.id ? 'border-ember-500 bg-ember-500 text-[#1a1206]' : 'border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/25')}>
              {t(x.label)}
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
          <h2 className="font-display text-2xl font-bold uppercase text-white">{t('Players')}</h2>
          {res.state === 'ok' && <span className="text-[13px] text-slate-400">{t('Profiles')}: {res.total}</span>}
        </div>
        {res.state === 'loading' && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
            {Array.from({ length: 8 }, (_, i) => <div key={i} className="glass h-[118px] animate-pulse rounded-lg" />)}
          </div>
        )}
        {res.state === 'ok' && res.list.length > 0 && (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">
            {res.list.map((p) => <PlayerCard key={p.slug} p={p} />)}
          </div>
        )}
        {res.state === 'ok' && res.list.length === 0 && (
          <div className="glass flex flex-col items-center gap-3 rounded-lg p-10 text-center text-slate-300">
            {dq || f ? t('Nothing matches your search.') : <>
              <UserPlus className="size-8 text-ember-400" />
              <div>{t('No profiles yet. Be the first one.')}</div>
              {!me.user && <SteamButton />}
            </>}
          </div>
        )}
        {res.state === 'nodb' && <div className="glass rounded-lg p-8 text-center text-slate-300">{t('Profiles are coming soon: the database is not connected yet.')}</div>}
        {res.state === 'error' && <div className="glass rounded-lg p-8 text-center text-slate-300">{t('Profiles are unavailable right now.')}</div>}
      </section>

      <section className="mt-10">
        <h2 className="mb-3 px-1 font-display text-2xl font-bold uppercase text-white">{t('How to create a profile')}</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            ['Sign in with Steam', 'No password needed. Steam only confirms the account is yours.'],
            ['Stats load on their own', 'Premier, FACEIT, ranks and matches come from Leetify and refresh every few hours.'],
            ['Fill in the rest', 'Gear, crosshair code, sensitivity, Twitch and YouTube links.'],
          ].map(([h, p], i) => (
            <div key={h} className="glass rounded-lg p-5">
              <div className="font-display text-4xl font-bold leading-none text-ember-400">{i + 1}</div>
              <div className="mt-3 font-display text-lg font-bold uppercase text-white">{t(h)}</div>
              <p className="mt-1 text-sm text-slate-300">{t(p)}</p>
            </div>
          ))}
        </div>
        {!me.user && me.db && !me.loading && <div className="mt-5"><SteamButton /></div>}
      </section>

      <LeetifyCredit className="mt-10 px-1" />
    </Frame>
  )
}
