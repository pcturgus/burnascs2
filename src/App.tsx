import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BarChart3, Crosshair, Cpu, Heart, LayoutGrid, Swords } from 'lucide-react'
import { useLeetify, useTwitch } from '@/lib/data'
import { useI18n, type Lang } from '@/lib/i18n'
import type { Leetify, TwitchState } from '@/lib/types'
import { LINKS, SPLINE_SCENE } from '@/data/content'
import { cn } from '@/lib/utils'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip } from '@/components/ui/tooltip'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { Spotlight } from '@/components/fx/Spotlight'
import { ClickSpark } from '@/components/fx/ClickSpark'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { Overview } from '@/panels/Overview'
import { StatsPanel } from '@/panels/StatsPanel'
import { MatchesPanel } from '@/panels/MatchesPanel'
import { SettingsPanel } from '@/panels/SettingsPanel'
import { GearPanel } from '@/panels/GearPanel'
import { TwitchPanel } from '@/panels/TwitchPanel'
import { YouTubePanel } from '@/panels/YouTubePanel'

const EmberScene = lazy(() => import('@/components/fx/EmberScene'))
const SplineScene = lazy(() => import('@/components/fx/SplineScene'))

export const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid, color: '#ff4d1f' },
  { id: 'stats', label: 'Stats', icon: BarChart3, color: '#f59e0b' },
  { id: 'matches', label: 'Matches', icon: Swords, color: '#22c55e' },
  { id: 'settings', label: 'Settings', icon: Crosshair, color: '#00ffd4' },
  { id: 'gear', label: 'Gear', icon: Cpu, color: '#ec4899' },
  { id: 'twitch', label: 'Twitch', icon: null, color: '#9146ff' },
  { id: 'youtube', label: 'YouTube', icon: null, color: '#ff0033' },
] as const
export type TabId = (typeof TABS)[number]['id']

function TabIcon({ tab, className }: { tab: (typeof TABS)[number]; className?: string }) {
  const Icon = tab.icon
  return Icon ? <Icon className={className} /> : <BrandIcon name={tab.id === 'twitch' ? 'twitch' : 'youtube'} className={className} />
}

function LiveDot() {
  return (
    <span className="relative flex size-2">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400" />
      <span className="relative inline-flex size-2 rounded-full bg-red-500" />
    </span>
  )
}

function LangToggle({ className }: { className?: string }) {
  const { lang, setLang } = useI18n()
  return (
    <ToggleGroup type="single" value={lang} onValueChange={(v) => v && setLang(v as Lang)} aria-label="Language" className={cn('p-0.5', className)}>
      <ToggleGroupItem value="lt" className="px-2 py-1 text-[11px]">LT</ToggleGroupItem>
      <ToggleGroupItem value="en" className="px-2 py-1 text-[11px]">EN</ToggleGroupItem>
    </ToggleGroup>
  )
}

function useMedia(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => { const mq = matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, [q])
  return m
}

function ago(iso: string | undefined, t: (k: string, v?: Record<string, string | number>) => string) {
  if (!iso) return ''
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (m < 2) return t('just now')
  if (m < 60) return t('{n} min ago', { n: m })
  if (m < 60 * 48) return t('{n} h ago', { n: Math.round(m / 60) })
  return t('{n} d ago', { n: Math.round(m / 1440) })
}

function TwitchMini({ tw, go, lt }: { tw: TwitchState | null; go: (t: TabId) => void; lt: Leetify }) {
  const { t } = useI18n()
  const live = !!tw?.live
  return (
    <div className="hidden flex-col gap-2 xl:flex">
      <button
        onClick={() => go('twitch')}
        className={cn('group relative overflow-hidden rounded-2xl border p-3 text-left transition-colors', live ? 'border-red-500/40 bg-gradient-to-br from-red-500/15 to-[#9146ff]/10' : 'border-white/[0.07] bg-white/[0.02] hover:border-[#9146ff]/40')}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-[#9146ff] text-white shadow-[0_0_20px_-4px_#9146ff]"><BrandIcon name="twitch" className="size-4" /></span>
          <span className="min-w-0">
            <span className="flex items-center gap-1.5 text-xs font-bold text-white">{live && <LiveDot />}{live ? t('Live now') : t('Stream offline')}</span>
            <span className="block truncate text-[11px] text-zinc-400">{live ? `${tw?.viewers ?? 0} ${t('viewers')}${tw?.game ? ' · ' + tw.game : ''}` : 'twitch.tv/burnascs2'}</span>
          </span>
        </div>
        {live && tw?.title && <div className="mt-2 line-clamp-2 text-[11px] text-zinc-300">{tw.title}</div>}
      </button>
      <div className="px-1 text-[10px] text-zinc-500">Leetify · {t('updated {x}', { x: ago(lt.fetchedAt, t) })}</div>
    </div>
  )
}

function Sidebar({ tab, go, tw, lt }: { tab: TabId; go: (t: TabId) => void; tw: TwitchState | null; lt: Leetify }) {
  const { t } = useI18n()
  const wide = useMedia('(min-width: 1280px)')
  return (
    <motion.aside
      initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}
      className="glass-strong relative z-20 hidden h-full w-[76px] shrink-0 flex-col rounded-[1.75rem] p-3 lg:flex xl:w-60"
    >
      <button onClick={() => go('overview')} className="mb-6 flex items-center gap-3 rounded-2xl p-1 xl:p-1.5">
        <span className="relative">
          <img src="/img/avatar.webp" alt="" className="size-11 rounded-xl object-cover ring-1 ring-white/15" />
          {tw?.live && <span className="absolute -right-0.5 -top-0.5"><LiveDot /></span>}
        </span>
        <span className="hidden text-left xl:block">
          <span className="block font-display text-base font-bold uppercase tracking-[0.2em] text-white">Burnas</span>
          <span className="block text-[10px] font-semibold uppercase tracking-widest" style={{ color: tw?.live ? '#f87171' : '#71717a' }}>{tw?.live ? `● ${t('LIVE')}` : 'CS2 · LT'}</span>
        </span>
      </button>

      <nav className="flex flex-col gap-1">
        {TABS.map((x, i) => {
          const on = tab === x.id
          const btn = (
            <button
              key={x.id} onClick={() => go(x.id)}
              className={cn('group relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors xl:px-3.5', on ? 'text-white' : 'text-zinc-400 hover:text-white')}
            >
              {on && <motion.span layoutId="side-pill" className="absolute inset-0 rounded-xl" style={{ background: `linear-gradient(90deg, ${x.color}2e, ${x.color}0a)`, boxShadow: `inset 0 0 0 1px ${x.color}44` }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              {on && <motion.span layoutId="side-bar" className="absolute -left-3 h-6 w-1 rounded-r-full" style={{ background: x.color, boxShadow: `0 0 12px ${x.color}` }} />}
              <span className="relative" style={{ color: on ? x.color : undefined }}><TabIcon tab={x} className="size-[18px]" /></span>
              <span className="relative hidden xl:inline">{t(x.label)}</span>
              <kbd className="relative ml-auto hidden rounded border border-white/10 px-1.5 text-[10px] font-medium text-zinc-500 group-hover:text-zinc-300 xl:inline">{i + 1}</kbd>
              {x.id === 'twitch' && tw?.live && <span className="absolute right-2 top-2 xl:hidden"><LiveDot /></span>}
            </button>
          )
          return wide ? btn : <Tooltip key={x.id} content={t(x.label)} side="right">{btn}</Tooltip>
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-3 xl:items-stretch">
        <TwitchMini tw={tw} go={go} lt={lt} />
        <div className="hidden items-center justify-center gap-1.5 xl:flex">
          {(['twitch', 'youtube', 'steam', 'x', 'discord'] as const).map((n) => (
            <a key={n} href={LINKS[n]} target="_blank" rel="noopener" aria-label={n} className="grid size-8 place-items-center rounded-lg text-zinc-500 transition hover:bg-white/5 hover:text-white"><BrandIcon name={n} className="size-3.5" /></a>
          ))}
        </div>
        <LangToggle className="flex-col xl:flex-row xl:justify-center" />
        <ShimmerButton href={LINKS.donate} className="h-11 w-full px-0 xl:px-4">
          <Heart className="size-4 fill-current" /><span className="hidden xl:inline">{t('DONATE')}</span>
        </ShimmerButton>
      </div>
    </motion.aside>
  )
}

function MobileHeader({ tw, go }: { tw: TwitchState | null; go: (t: TabId) => void }) {
  const { t } = useI18n()
  return (
    <header className="glass-strong relative z-20 mx-3 mt-3 flex h-14 shrink-0 items-center gap-2.5 rounded-2xl px-2.5 lg:hidden">
      <button onClick={() => go('overview')} className="flex items-center gap-2.5">
        <img src="/img/avatar.webp" alt="" className="size-9 rounded-lg object-cover ring-1 ring-white/15" />
        <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">Burnas</span>
      </button>
      {tw?.live && <button onClick={() => go('twitch')} className="flex items-center gap-1.5 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold text-red-300"><LiveDot />{t('LIVE')}</button>}
      <div className="ml-auto flex items-center gap-2">
        <LangToggle />
        <ShimmerButton href={LINKS.donate} className="h-9 px-3"><Heart className="size-4 fill-current" /></ShimmerButton>
      </div>
    </header>
  )
}

function MobileDock({ tab, go }: { tab: TabId; go: (t: TabId) => void }) {
  const { t } = useI18n()
  return (
    <nav className="glass-strong fixed inset-x-3 bottom-3 z-50 flex items-center rounded-2xl !bg-[#0b0b10]/90 p-1.5 lg:hidden" style={{ marginBottom: 'env(safe-area-inset-bottom)' }}>
      {TABS.map((x) => {
        const on = tab === x.id
        return (
          <button key={x.id} onClick={() => go(x.id)} className="relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9px] font-semibold" style={{ color: on ? '#fff' : '#a1a1aa' }}>
            {on && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-xl" style={{ background: x.color + '26', boxShadow: `inset 0 0 0 1px ${x.color}55` }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative" style={{ color: on ? x.color : undefined }}><TabIcon tab={x} className="size-[18px]" /></span>
            <span className="relative max-w-full truncate px-0.5">{t(x.label)}</span>
          </button>
        )
      })}
    </nav>
  )
}

const readHash = (): TabId => {
  const h = location.hash.replace('#', '')
  return (TABS.find((x) => x.id === h)?.id as TabId) || 'overview'
}

export default function App() {
  const { data: lt, live } = useLeetify()
  const tw = useTwitch()
  const [tab, setTab] = useState<TabId>(readHash)
  const [dir, setDir] = useState(1)
  const idx = TABS.findIndex((x) => x.id === tab)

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
    twitch: <TwitchPanel tw={tw} />,
    youtube: <YouTubePanel />,
  }[tab]

  return (
    <div className="noise relative h-[100svh] overflow-hidden">
      {/* persistent background */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <Spotlight className="-left-10 -top-40 md:-left-32 md:-top-20" />
        <div className="absolute inset-0">
          <Suspense fallback={null}>{SPLINE_SCENE ? <SplineScene scene={SPLINE_SCENE} className="size-full" /> : <EmberScene />}</Suspense>
        </div>
        <motion.div className="absolute inset-0 bg-[#07070a]" animate={{ opacity: tab === 'overview' ? 0 : 0.55 }} transition={{ duration: 0.8 }} />
      </div>

      <div className="flex h-full flex-col lg:flex-row lg:gap-4 lg:p-4">
        <Sidebar tab={tab} go={go} tw={tw} lt={lt} />
        <MobileHeader tw={tw} go={go} />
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
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
              <ScrollArea className="h-full" innerClassName="min-h-full px-3 pb-28 pt-3 lg:h-full lg:p-0">
                {panel}
              </ScrollArea>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <MobileDock tab={tab} go={go} />
      <ClickSpark />
    </div>
  )
}
