import { Fragment, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BarChart3, Crosshair, Gem, Heart, Home, MonitorPlay, Package, Swords, Trophy, Users } from 'lucide-react'
import { useLeetify, useLive } from '@/lib/data'
import { useI18n } from '@/lib/i18n'
import type { Leetify, LiveState } from '@/lib/types'
import { LINKS } from '@/data/content'
import { cn } from '@/lib/utils'
import { LangToggle, LiveDot } from '@/components/cs/Chrome'
import { Tooltip } from '@/components/ui/tooltip'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { ClickSpark } from '@/components/fx/ClickSpark'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { BackdropProvider } from '@/components/cs/Backdrop'
import { PremierBadge } from '@/components/cs/PremierBadge'
import { Overview } from '@/panels/Overview'
const StatsPanel = lazy(() => import('@/panels/StatsPanel').then((m) => ({ default: m.StatsPanel })))
const MatchesPanel = lazy(() => import('@/panels/MatchesPanel').then((m) => ({ default: m.MatchesPanel })))
const SettingsPanel = lazy(() => import('@/panels/SettingsPanel').then((m) => ({ default: m.SettingsPanel })))
const GearPanel = lazy(() => import('@/panels/GearPanel').then((m) => ({ default: m.GearPanel })))
const WatchPanel = lazy(() => import('@/panels/WatchPanel').then((m) => ({ default: m.WatchPanel })))
const ProPanel = lazy(() => import('@/panels/ProPanel').then((m) => ({ default: m.ProPanel })))
const SkinsPanel = lazy(() => import('@/panels/SkinsPanel').then((m) => ({ default: m.SkinsPanel })))

export const TABS = [
  { id: 'overview', label: 'Home', icon: Home, color: '#e0a23a' },
  { id: 'stats', label: 'Profile', icon: BarChart3, color: '#e0a23a' },
  { id: 'matches', label: 'Matches', icon: Swords, color: '#e0a23a' },
  { id: 'settings', label: 'Settings', icon: Crosshair, color: '#00ffd4' },
  { id: 'gear', label: 'Gear', icon: Package, color: '#e0a23a' },
  { id: 'watch', label: 'Watch', icon: MonitorPlay, color: '#9146ff' },
  { id: 'pro', label: 'Pro', icon: Trophy, color: '#e0a23a' },
  { id: 'skins', label: 'Skins', icon: Gem, color: '#e0a23a' },
] as const
export type TabId = (typeof TABS)[number]['id']

function TabIcon({ tab, className }: { tab: (typeof TABS)[number]; className?: string }) {
  const Icon = tab.icon
  return <Icon className={className} />
}

/* ---------- CS2 main-menu style top bar ---------- */
function TopBar({ tab, go, tw, lt }: { tab: TabId; go: (t: TabId) => void; tw: LiveState | null; lt: Leetify }) {
  const { t } = useI18n()
  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 20 }}
      className="relative z-30 shrink-0 border-b border-white/[0.07] bg-[linear-gradient(180deg,rgba(8,11,16,.92),rgba(13,17,23,.75))] backdrop-blur-xl"
    >
      <div className="flex h-14 items-center gap-3 px-3 lg:h-16 lg:px-6">
        <button onClick={() => go('overview')} className="flex items-center gap-3">
          <span className="relative">
            <img src="/img/avatar.webp" alt="" className="size-9 rounded-[4px] object-cover ring-1 ring-white/15 lg:size-10" />
            {tw?.live && <span className="absolute -right-1 -top-1"><LiveDot /></span>}
          </span>
          <span className="hidden text-left sm:block">
            <span className="block font-display text-xl font-bold uppercase leading-none tracking-wide text-white">Burnas</span>
            <span className="mt-1 block"><PremierBadge value={lt.ranks.premier || 0} size="sm" className="!h-[18px] !px-2 !text-[13px]" /></span>
          </span>
        </button>

        {/* tabs (desktop) */}
        <nav className="mx-auto hidden h-full items-stretch lg:flex">
          {TABS.map((x, i) => {
            const on = tab === x.id
            return (
              <Fragment key={x.id}>
              {x.id === 'pro' && <span aria-hidden className="mx-1 my-auto h-6 w-px bg-white/15 2xl:mx-2" />}
              <Tooltip content={`${t(x.label)} · ${i + 1}`} side="bottom">
                <button
                  onClick={() => go(x.id)}
                  className={cn('group relative flex items-center gap-2 px-2 font-display text-[14px] font-semibold uppercase tracking-wide transition-colors xl:px-2.5 xl:text-[15px] 2xl:px-4 2xl:text-[17px]', on ? 'text-white' : 'text-slate-400 hover:text-slate-100')}
                >
                  <TabIcon tab={x} className={cn('hidden size-4 transition-colors 2xl:block', on ? '' : 'opacity-60 group-hover:opacity-100')} />
                  {t(x.label)}
                  {x.id === 'watch' && tw?.live && <LiveDot />}
                  {on && (
                    <motion.span layoutId="tab-under" className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-sm" style={{ background: x.color, boxShadow: `0 0 16px 1px ${x.color}` }} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />
                  )}
                  {on && <motion.span layoutId="tab-glow" className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,rgba(224,162,58,.14),transparent_70%)]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                </button>
              </Tooltip>
              </Fragment>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          {tw?.live ? (
            <a href={tw.url} target="_blank" rel="noopener" className="hidden h-9 items-center gap-2 rounded-md border border-red-500/50 bg-red-500/15 px-3 font-display text-sm font-semibold uppercase text-red-200 xl:flex">
              <LiveDot /><BrandIcon name={tw.platform === 'youtube' ? 'youtube' : 'twitch'} className="size-3.5" />{t('LIVE')}{tw.viewers != null ? ` · ${tw.viewers}` : ''}
            </a>
          ) : (
            <button onClick={() => go('watch')} className="hidden h-9 items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 font-display text-sm font-semibold uppercase text-slate-300 hover:text-white xl:flex">
              <BrandIcon name="twitch" className="size-3.5 text-[#a970ff]" /><BrandIcon name="youtube" className="size-3.5 text-[#ff0033]" />{t('OFFLINE')}
            </button>
          )}
          <Tooltip content={t('Players')} side="bottom">
            <a href="/zaidejai" aria-label={t('Players')} className="flex h-9 items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 font-display text-sm font-semibold uppercase text-slate-300 hover:border-ember-500/50 hover:text-white">
              <Users className="size-4 text-ember-400" /><span className="hidden 2xl:inline">{t('Players')}</span>
            </a>
          </Tooltip>
          <LangToggle />
          <ShimmerButton href={LINKS.donate} className="h-9 px-3 lg:px-4"><Heart className="size-4 fill-current" /><span className="hidden sm:inline">{t('Donate')}</span></ShimmerButton>
        </div>
      </div>
    </motion.header>
  )
}

function MobileDock({ tab, go }: { tab: TabId; go: (t: TabId) => void }) {
  const { t } = useI18n()
  return (
    <nav className="glass-strong fixed inset-x-2 bottom-2 z-50 flex items-center rounded-lg !bg-[#0b0f15]/92 p-1 lg:hidden" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      {TABS.map((x) => {
        const on = tab === x.id
        return (
          <button key={x.id} onClick={() => go(x.id)} className="relative flex flex-1 flex-col items-center gap-0.5 rounded-md py-1.5 font-display text-[10px] font-semibold uppercase" style={{ color: on ? '#fff' : '#8b95a5' }}>
            {on && <motion.span layoutId="dock-pill" className="absolute inset-x-1 bottom-0 h-[3px] rounded-t" style={{ background: x.color, boxShadow: `0 0 12px ${x.color}` }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative" style={{ color: on ? x.color : undefined }}><TabIcon tab={x} className="size-[18px]" /></span>
            <span className="relative max-w-full truncate px-0.5">{t(x.label)}</span>
          </button>
        )
      })}
    </nav>
  )
}

const readHash = (): TabId => {
  const raw = location.hash.replace('#', '')
  const h = raw === 'youtube' || raw === 'twitch' ? 'watch' : raw
  return (TABS.find((x) => x.id === h)?.id as TabId) || 'overview'
}

export default function App() {
  const { data: lt, live } = useLeetify()
  const tw = useLive()
  const [tab, setTab] = useState<TabId>(readHash)
  const ytStart = useMemo(() => location.hash === '#youtube', [])
  const [dir, setDir] = useState(1)
  const idx = TABS.findIndex((x) => x.id === tab)
  const coarse = useMemo(() => matchMedia('(pointer: coarse)').matches, [])

  // backdrop: the map played most in recent games
  const baseMap = useMemo(() => {
    const c: Record<string, number> = {}
    ;(lt.recent_matches || []).slice(0, 40).forEach((m) => { if (m.m) c[m.m] = (c[m.m] || 0) + 1 })
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || 'de_mirage'
  }, [lt])

  const go = useCallback((next: TabId) => {
    setTab((cur) => {
      if (cur === next) return cur
      setDir(TABS.findIndex((x) => x.id === next) > TABS.findIndex((x) => x.id === cur) ? 1 : -1)
      history.replaceState(null, '', next === 'overview' ? location.pathname : '#' + next)
      return next
    })
  }, [])

  useEffect(() => {
    const onHash = () => go(readHash())
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey || e.altKey) return
      const n = parseInt(e.key, 10)
      if (n >= 1 && n <= TABS.length) go(TABS[n - 1].id)
    }
    addEventListener('hashchange', onHash)
    addEventListener('keydown', onKey)
    return () => { removeEventListener('hashchange', onHash); removeEventListener('keydown', onKey) }
  }, [go])

  // mobile swipe between tabs
  const touch = useRef<{ x: number; y: number; t: number; skip: boolean } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    const el = e.target as HTMLElement
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), skip: !!el.closest('[data-noswipe],iframe,table') }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s || s.skip) return
    const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - s.t < 600) {
      const n = idx + (dx < 0 ? 1 : -1)
      if (n >= 0 && n < TABS.length) go(TABS[n].id)
    }
  }

  const panel = {
    overview: <Overview lt={lt} tw={tw} go={go} />,
    stats: <StatsPanel lt={lt} live={live} />,
    matches: <MatchesPanel lt={lt} />,
    settings: <SettingsPanel />,
    gear: <GearPanel />,
    watch: <WatchPanel tw={tw} initialList={ytStart ? 'yt' : 'clips'} />,
    pro: <ProPanel />,
    skins: <SkinsPanel />,
  }[tab]

  return (
    <BackdropProvider baseMap={baseMap} dim={tab === 'overview' ? 0 : 0.35}>
      <div className="noise relative z-10 flex h-[100svh] flex-col overflow-hidden">
        <TopBar tab={tab} go={go} tw={tw} lt={lt} />
        <main className="relative min-h-0 flex-1" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={tab} custom={dir}
              variants={{
                enter: (d: number) => ({ opacity: 0, x: d * 40, filter: 'blur(10px)' }),
                center: { opacity: 1, x: 0, filter: 'blur(0px)' },
                exit: (d: number) => ({ opacity: 0, x: d * -30, filter: 'blur(6px)' }),
              }}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <ScrollArea className="h-full" innerClassName="mx-auto min-h-full max-w-[1800px] px-3 pb-28 pt-3 lg:h-full lg:px-6 lg:pb-5 lg:pt-5">
                <Suspense fallback={<div className="glass h-[60vh] animate-pulse rounded-lg" />}>{panel}</Suspense>
              </ScrollArea>
            </motion.div>
          </AnimatePresence>
        </main>
        <MobileDock tab={tab} go={go} />
        {coarse && <ClickSpark color="#f6d08a" />}
      </div>
    </BackdropProvider>
  )
}
