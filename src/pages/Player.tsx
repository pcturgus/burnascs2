import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BarChart3, Check, Copy, Crosshair, ExternalLink, Package, Pencil, Swords, User, UserX } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { lvlColor, lvlFromElo } from '@/lib/format'
import { faceitUrl, leetifyUrl, steamUrl, twitchUrl, useChannelLive, useMe, usePlayerLeetify, useYtLive, youtubeUrl, type LoadState, type Profile } from '@/lib/account'
import { mergeLive } from '@/lib/data'
import type { Leetify, LiveState } from '@/lib/types'
import { PremierBadge } from '@/components/cs/PremierBadge'
import { LiveDot } from '@/components/cs/Chrome'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { Reveal } from '@/components/fx/Reveal'
import { CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import { StatsPanel } from '@/panels/StatsPanel'
import { MatchesPanel } from '@/panels/MatchesPanel'
import { Avatar, Frame, LeetifyCredit } from './Frame'

type Tab = 'about' | 'stats' | 'matches'
const TAB_META: { id: Tab; label: string; icon: typeof User }[] = [
  { id: 'about', label: 'About', icon: User },
  { id: 'stats', label: 'Profile', icon: BarChart3 },
  { id: 'matches', label: 'Matches', icon: Swords },
]

function NoLeetify({ state }: { state: LoadState }) {
  const { t } = useI18n()
  if (state === 'loading') return <div className="glass h-[420px] animate-pulse rounded-lg" />
  return (
    <div className="glass mx-auto mt-6 flex max-w-xl flex-col items-center gap-3 rounded-lg p-8 text-center">
      <BarChart3 className="size-8 text-ember-400" />
      <h2 className="font-display text-2xl font-bold uppercase text-white">{state === 'none' ? t('Leetify has no stats for this player yet') : t('Stats are unavailable right now.')}</h2>
      {state === 'none' && <p className="text-sm text-slate-300">{t('The player needs to sign in at leetify.com with Steam once. Stats show up here within a few hours.')}</p>}
    </div>
  )
}

function LinkBtn({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return <a href={href} target="_blank" rel="noopener nofollow" className={cn('inline-flex h-9 items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-3 text-[13px] font-semibold text-slate-200 transition hover:border-white/25 hover:text-white', className)}>{children}</a>
}

function About({ p, lt, state, tw, owner }: { p: Profile; lt: Leetify | null; state: LoadState; tw: LiveState | null; owner: boolean }) {
  const { t } = useI18n()
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const s = p.data.settings || {}, g = p.data.gear || {}, l = p.data.links || {}
  const prem = lt?.ranks.premier || p.premier || 0
  const elo = lt?.ranks.faceit_elo || p.faceitElo || 0
  const lvl = lt?.ranks.faceit || p.faceitLevel || (elo ? lvlFromElo(elo) : 0)
  const dpi = parseFloat(s.dpi || ''), sens = parseFloat((s.sens || '').replace(',', '.'))
  const edpi = dpi > 0 && sens > 0 ? Math.round(dpi * sens) : null
  const tiles = ([
    ['DPI', s.dpi], ['Sensitivity', s.sens], ['eDPI', edpi ? String(edpi) : ''], ['Resolution', s.res],
    ['Aspect Ratio', s.aspect], ['Scaling Mode', s.scaling], ['Refresh Rate', s.hz ? s.hz.replace(/\s*hz$/i, '') + ' Hz' : ''],
  ] as [string, string | undefined][]).filter((x) => x[1])
  const gear = ([['Mouse', g.mouse], ['Keyboard', g.keyboard], ['Headset', g.headset], ['Monitor', g.monitor], ['Mousepad', g.mousepad]] as [string, string | undefined][]).filter((x) => x[1])
  const copy = async () => {
    try { await navigator.clipboard.writeText(s.crosshair || '') } catch { /* ignore */ }
    setCopied(true); toast(t('Crosshair code copied')); setTimeout(() => setCopied(false), 1600)
  }

  return (
    <Reveal className="flex flex-col gap-3 lg:gap-4">
      <SpotlightCard className="relative overflow-hidden p-5 lg:p-7">
        <div className="relative flex flex-wrap items-center gap-5 lg:gap-7">
          <div className="relative">
            <Avatar src={p.avatar} name={p.name} className="size-24 text-5xl lg:size-28" />
            {tw?.live && <span className="absolute -right-1.5 -top-1.5"><LiveDot /></span>}
          </div>
          <div className="min-w-0 flex-[999_1_360px]">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-4xl font-bold uppercase leading-none text-white lg:text-5xl">{p.name}</h1>
              {tw?.live && (
                <a href={tw.url} target="_blank" rel="noopener" className="inline-flex h-7 items-center gap-2 rounded-md border border-red-500/50 bg-red-500/15 px-2.5 font-display text-[13px] font-semibold uppercase text-red-200">
                  <LiveDot /><BrandIcon name={tw.platform === 'youtube' ? 'youtube' : 'twitch'} className="size-3.5" />{t('LIVE')}{tw.viewers != null ? ` · ${tw.viewers}` : ''}
                </a>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {prem > 0 && <PremierBadge value={prem} size="md" />}
              {lvl > 0 && (
                <span className="inline-flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-full font-display text-base font-bold" style={{ color: lvlColor(lvl), boxShadow: `inset 0 0 0 2.5px ${lvlColor(lvl)}` }}>{lvl}</span>
                  {elo > 0 && <span className="font-display text-xl font-bold" style={{ color: lvlColor(lvl) }}>{elo.toLocaleString('en')} <span className="text-[10px] text-slate-400">ELO</span></span>}
                </span>
              )}
            </div>
            {p.bio && <p className="mt-3 max-w-2xl whitespace-pre-line text-[15px] text-slate-300">{p.bio}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkBtn href={steamUrl(p.steamId)}><BrandIcon name="steam" className="size-3.5" />Steam</LinkBtn>
              <LinkBtn href={leetifyUrl(p.steamId)}>Leetify <ExternalLink className="size-3" /></LinkBtn>
              {l.faceit && <LinkBtn href={faceitUrl(l.faceit)}><BrandIcon name="faceit" className="size-3.5 text-[#ff5500]" />FACEIT</LinkBtn>}
              {l.twitch && <LinkBtn href={twitchUrl(l.twitch)}><BrandIcon name="twitch" className="size-3.5 text-[#a970ff]" />Twitch</LinkBtn>}
              {l.youtube && <LinkBtn href={youtubeUrl(l.youtube)}><BrandIcon name="youtube" className="size-3.5 text-[#ff0033]" />YouTube</LinkBtn>}
            </div>
          </div>
          {owner && (
            <a href="/profilis" className="inline-flex h-10 items-center gap-2 rounded-md bg-ember-500 px-4 font-display text-[15px] font-bold uppercase text-[#1a1206] hover:bg-ember-400">
              <Pencil className="size-4" />{t('Edit profile')}
            </a>
          )}
        </div>
      </SpotlightCard>

      {state !== 'ok' && state !== 'loading' && <NoLeetify state={state} />}

      <div className="grid gap-3 lg:grid-cols-12 lg:gap-4">
        <SpotlightCard className="p-5 lg:col-span-7">
          <CardTitle icon={<Crosshair />}>{t('Settings')}</CardTitle>
          {tiles.length || s.crosshair ? <>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
              {tiles.map(([k, v]) => (
                <div key={k} className="tile">
                  <div className="eyebrow">{t(k)}</div>
                  <div className="mt-0.5 truncate font-display text-xl font-bold text-white">{v}</div>
                </div>
              ))}
            </div>
            {s.crosshair && (
              <div className="mt-4">
                <div className="eyebrow">{t('Crosshair code')}</div>
                <div className="mt-1.5 flex gap-2">
                  <code className="min-w-0 flex-1 truncate rounded-md border border-white/10 bg-black/40 px-3 py-2.5 font-mono text-[13px] text-[#00ffd4]">{s.crosshair}</code>
                  <button onClick={copy} className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 bg-white/[0.05] px-3 text-sm font-semibold text-white hover:bg-white/10">
                    {copied ? <Check className="size-4 text-emerald-400" /> : <Copy className="size-4" />}{t('Copy')}
                  </button>
                </div>
              </div>
            )}
          </> : <p className="text-sm text-slate-400">{owner ? t('Add your settings in the profile editor.') : t('The player has not added settings yet.')}</p>}
        </SpotlightCard>
        <SpotlightCard className="p-5 lg:col-span-5">
          <CardTitle icon={<Package />}>{t('Gear')}</CardTitle>
          {gear.length ? (
            <div className="divide-y divide-white/[0.06]">
              {gear.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 py-2.5">
                  <span className="eyebrow">{t(k)}</span>
                  <span className="text-right text-[14px] font-semibold text-white">{v}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-sm text-slate-400">{owner ? t('Add your gear in the profile editor.') : t('The player has not added gear yet.')}</p>}
        </SpotlightCard>
      </div>
    </Reveal>
  )
}

export function Player({ slug }: { slug: string }) {
  const { t } = useI18n()
  const me = useMe()
  const [res, setRes] = useState<{ state: 'loading' | 'ok' | 'missing' | 'nodb' | 'error'; p: Profile | null }>({ state: 'loading', p: null })
  const read = (): Tab => (['about', 'stats', 'matches'].includes(location.hash.slice(1)) ? (location.hash.slice(1) as Tab) : 'about')
  const [tab, setTab] = useState<Tab>(read)

  useEffect(() => {
    fetch('/api/profiles?slug=' + encodeURIComponent(slug))
      .then(async (r) => {
        if (r.status === 404) return setRes({ state: 'missing', p: null })
        if (r.status === 503) return setRes({ state: 'nodb', p: null })
        if (!r.ok) throw new Error()
        setRes({ state: 'ok', p: (await r.json()).profile })
      })
      .catch(() => setRes({ state: 'error', p: null }))
  }, [slug])

  const p = res.p
  const { state, data: lt } = usePlayerLeetify(p?.steamId)
  const twRaw = useChannelLive(p?.data.links?.twitch)
  const ytRaw = useYtLive(p?.data.links?.youtube)
  const links = p?.data.links || {}
  const tw = p ? mergeLive(twRaw, ytRaw, links.twitch ? twitchUrl(links.twitch) : '', links.youtube ? youtubeUrl(links.youtube) : '') : null
  const owner = !!(p && me.user && me.user.steamId === p.steamId)
  const tabs = TAB_META.filter((x) => x.id !== 'matches' || p?.data.showMatches !== false)

  useEffect(() => { if (p) document.title = `${p.name} · CS2` }, [p])
  useEffect(() => {
    const on = () => setTab(read())
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  const go = (x: Tab) => { setTab(x); history.replaceState(null, '', x === 'about' ? location.pathname : '#' + x) }

  const baseMap = useMemo(() => {
    const c: Record<string, number> = {}
    ;(lt?.recent_matches || []).slice(0, 40).forEach((m) => { if (m.m) c[m.m] = (c[m.m] || 0) + 1 })
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || 'de_mirage'
  }, [lt])

  const nav = p && (
    <nav className="hidden h-full items-stretch lg:flex">
      {tabs.map((x) => (
        <button key={x.id} onClick={() => go(x.id)} className={cn('relative flex items-center gap-2 px-4 font-display text-[16px] font-semibold uppercase tracking-wide', tab === x.id ? 'text-white' : 'text-slate-400 hover:text-white')}>
          <x.icon className="size-4" />{t(x.label)}
          {tab === x.id && <motion.span layoutId="ptab" className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-sm bg-ember-500 shadow-[0_0_16px_1px_#e0a23a]" />}
        </button>
      ))}
    </nav>
  )

  return (
    <Frame me={me} center={nav} baseMap={baseMap} wide>
      {res.state === 'loading' && <div className="glass h-[260px] animate-pulse rounded-lg" />}
      {res.state !== 'loading' && res.state !== 'ok' && (
        <div className="glass mx-auto mt-10 flex max-w-xl flex-col items-center gap-3 rounded-lg p-8 text-center">
          <UserX className="size-8 text-ember-400" />
          <h1 className="font-display text-3xl font-bold uppercase text-white">{res.state === 'missing' ? t('Player not found') : t('Profiles are unavailable right now.')}</h1>
          <a href="/zaidejai" className="font-semibold text-ember-400 hover:text-ember-300">{t('All players')}</a>
        </div>
      )}
      {p && <>
        <div className="mb-3 flex gap-1 rounded-md bg-black/30 p-1 lg:hidden" role="tablist">
          {tabs.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => go(x.id)} className={cn('flex h-10 flex-1 items-center justify-center gap-1.5 rounded font-display text-[14px] font-semibold uppercase', tab === x.id ? 'bg-ember-500 text-[#1a1206]' : 'text-slate-300')}>
              <x.icon className="size-4" />{t(x.label)}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            {tab === 'about' && <About p={p} lt={lt} state={state} tw={tw} owner={owner} />}
            {tab === 'stats' && (lt ? <StatsPanel lt={lt} live profileUrl={leetifyUrl(p.steamId)} faceitPeak={0} medals={false} index="01" /> : <NoLeetify state={state} />)}
            {tab === 'matches' && (lt ? <MatchesPanel lt={lt} /> : <NoLeetify state={state} />)}
          </motion.div>
        </AnimatePresence>
        <LeetifyCredit className="mt-8 px-1" />
      </>}
    </Frame>
  )
}
