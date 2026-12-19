import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Flame, Heart, TrendingUp } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, isn, lvlColor, lvlFromElo, mean, premColor } from '@/lib/format'
import type { Leetify, TwitchState } from '@/lib/types'
import { LINKS, RIVE_SRC } from '@/data/content'
import { prepRows } from '@/lib/matches'
import { SplitText } from '@/components/fx/SplitText'
import { TiltCard } from '@/components/fx/TiltCard'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { Magnet } from '@/components/fx/Magnet'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { ShinyText } from '@/components/fx/ShinyText'
import { LightRays } from '@/components/magicui/light-rays'
import { Ripple } from '@/components/magicui/ripple'
import { ShineBorder } from '@/components/magicui/shine-border'
import { WordRotate } from '@/components/magicui/word-rotate'
import { Reveal } from '@/components/fx/Reveal'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Card } from '@/components/ui/card'
import { Tooltip } from '@/components/ui/tooltip'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { AimTrends, PremierChart } from './MatchesPanel'
import { FormDots, MatchList } from './MatchList'
import type { TabId } from '@/App'

const RiveBadge = lazy(() => import('@/components/fx/RiveBadge'))

function useIsLg() {
  const q = '(min-width: 1024px)'
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => { const mq = matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }, [])
  return m
}

export function Overview({ lt, tw, go }: { lt: Leetify; tw: TwitchState | null; go: (t: TabId) => void }) {
  const { t, lang } = useI18n()
  const isLg = useIsLg()
  const all = useMemo(() => prepRows(lt), [lt])
  const prem = lt.ranks.premier || 0
  const peak = Math.max(lt.premier_peak || 0, prem)
  const elo = lt.ranks.faceit_elo || 0
  const lvl = lt.ranks.faceit || lvlFromElo(elo)

  const last20 = all.slice(0, 20)
  const kd = mean(last20.map((m) => m._kd).filter(isn))
  const adr = mean(last20.map((m) => m.adr).filter(isn))

  const tiles: { label: string; value: number | null; dec?: number; color: string; prefix?: string; suffix?: string; sub?: string }[] = [
    { label: 'Premier', value: prem, color: premColor(prem), sub: `${t('Peak')} ${peak.toLocaleString('en-US')}` },
    { label: 'FACEIT ELO', value: elo, color: lvlColor(lvl), sub: `${t('Level')} ${lvl}` },
    { label: 'Leetify', value: lt.ranks.leetify || 0, dec: 2, color: '#22d3ee', prefix: '+', sub: t('rating') },
    { label: 'K/D', value: kd, dec: 2, color: kd != null && kd >= 1 ? '#34d399' : '#f87171', sub: t('last {n}', { n: 20 }) },
    { label: 'ADR', value: adr, dec: 0, color: '#fbbf24', sub: t('last {n}', { n: 20 }) },
    { label: t('Win Rate'), value: (lt.winrate || 0) * 100, dec: 1, color: '#34d399', suffix: '%', sub: `${lt.total_matches || 0} ${t('games')}` },
  ]

  return (
    <Reveal className="grid gap-3 lg:h-full lg:min-h-[620px] lg:grid-cols-12 lg:grid-rows-[auto_auto_minmax(0,1fr)] lg:gap-4">
      {/* Hero card */}
      <div className="glass relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6 lg:col-span-7">
        <div className="pointer-events-none absolute -left-24 -top-28 size-80 rounded-full bg-ember-500/20 blur-[90px]" />
        <LightRays color="rgba(255, 110, 50, 0.22)" count={8} blur={40} speed={12} length="85%" />
        <ShineBorder borderWidth={1} duration={16} shineColor={['#ff4d1f', '#ffb38a', '#a855f7']} />

        {/* small avatar on phones */}
        <img src="/img/avatar.webp" alt="Burnas" className="absolute right-4 top-4 size-[4.5rem] rounded-2xl object-cover ring-1 ring-white/15 sm:hidden" />

        <div className="relative flex items-center gap-6">
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-3 pr-20 sm:pr-0">
              <img src="/img/cs2-logo.webp" alt="Counter-Strike 2" className="h-5 w-auto opacity-90" />
              <span className="h-4 w-px bg-white/15" />
              {tw?.live ? (
                <button onClick={() => go('twitch')} className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 py-0.5 pl-1 pr-3 text-[11px] font-bold uppercase tracking-widest text-red-300">
                  <LiveLottie className="size-5" /> {t('LIVE')} · {tw.viewers ?? 0}
                </button>
              ) : (
                <span className="eyebrow">{t('Last updated')}: {fdate(lt.fetchedAt, lang)}</span>
              )}
            </div>
            <h1 className="whitespace-nowrap font-display font-bold uppercase leading-[0.85] tracking-tight" style={{ fontSize: 'clamp(3.25rem, min(5vw, 10vh), 6.5rem)' }}>
              <SplitText text="BURNAS" className="drop-shadow-[0_10px_60px_rgba(255,77,31,.35)]" charClassName="text-ember-gradient" delay={0.25} stagger={0.06} />
            </h1>
            <div className="mt-1 flex items-center gap-x-1.5 whitespace-nowrap text-sm sm:text-base">
              <ShinyText className="text-zinc-300">Counter-Strike 2</ShinyText>
              <span className="text-zinc-600">·</span>
              <WordRotate
                words={lang === 'lt' ? ['žaidėjas', 'streameris', 'turinio kūrėjas', 'iš Lietuvos 🇱🇹'] : ['player', 'streamer', 'content creator', 'from Lithuania 🇱🇹']}
                duration={2600}
                className="font-semibold text-ember-400"
                motionProps={{ initial: { opacity: 0, y: 14, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, exit: { opacity: 0, y: -14, filter: 'blur(6px)' }, transition: { duration: 0.35, ease: 'easeOut' } }}
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Magnet>
                <Button asChild variant="twitch" className={cn('h-11 px-5', tw?.live && 'animate-pulsate [--distance:10px] [--duration:1.6s] [--pulse-color:rgba(145,70,255,.45)]')}>
                  <a href={LINKS.twitch} target="_blank" rel="noopener">{tw?.live ? <LiveLottie className="-ml-1 size-6" /> : <BrandIcon name="twitch" />}{t('Watch live')}</a>
                </Button>
              </Magnet>
              <Magnet><ShimmerButton href={LINKS.donate} className="h-11 px-5"><Heart className="size-4 fill-current" /> {t('DONATE')}</ShimmerButton></Magnet>
              <div className="flex items-center gap-1.5">
                {(['youtube', 'steam', 'x', 'discord'] as const).map((n) => (
                  <Tooltip key={n} content={n === 'x' ? 'X' : n[0].toUpperCase() + n.slice(1)}>
                    <a href={LINKS[n]} target="_blank" rel="noopener" aria-label={n} className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:-translate-y-0.5 hover:border-white/25 hover:text-white">
                      <BrandIcon name={n} className="size-4" />
                    </a>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>

          {/* big avatar from tablet up */}
          <div className="relative hidden shrink-0 sm:block">
          <Ripple mainCircleSize={170} numCircles={5} mainCircleOpacity={0.5} className="-inset-24 [mask-image:radial-gradient(circle,white_35%,transparent_70%)]" />
          <TiltCard className="glass relative rounded-[1.6rem] p-2">
            <div className="relative size-40 overflow-hidden rounded-[1.25rem] md:size-48 xl:size-[min(15rem,26vh)]">
              <img src="/img/avatar.webp" alt="Burnas" className="size-full object-cover" />
              {RIVE_SRC && <Suspense fallback={null}><RiveBadge src={RIVE_SRC} className="absolute right-2 top-2 size-14" /></Suspense>}
            </div>
            <BorderBeam size={200} duration={8} />
          </TiltCard>
          </div>
        </div>
      </div>

      {/* Ranks & form ribbon */}
      <button onClick={() => go('stats')} className="glass group grid grid-cols-3 overflow-hidden rounded-2xl text-left md:grid-cols-6 lg:col-span-7">
        {tiles.map((s, i) => (
          <div key={s.label} className="relative border-white/[0.06] px-4 py-3 lg:px-3 xl:px-4 transition-colors group-hover:bg-white/[0.02] [&:nth-child(n+4)]:border-t md:border-l md:first:border-l-0 md:[&:nth-child(n+4)]:border-t-0">
            <div className="eyebrow truncate">{s.label}</div>
            <div className="mt-0.5 whitespace-nowrap font-display text-xl font-bold xl:text-2xl" style={{ color: s.color }}>
              {s.value == null ? '—' : <>{s.prefix}<NumberTicker value={s.value} decimals={s.dec || 0} delay={0.4 + i * 0.08} />{s.suffix}</>}
            </div>
            {s.sub && <div className="truncate text-[10px] text-zinc-500">{s.sub}</div>}
          </div>
        ))}
      </button>

      {/* Premier chart (desktop & tablet) */}
      <Card pad="sm" className="hidden flex-col md:flex lg:col-span-7 lg:min-h-0">
        <Tabs defaultValue="prem" className="flex min-h-0 flex-1 flex-col">
          <div className="mb-2 flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-lg bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25"><TrendingUp className="size-4" /></span>
            <TabsList>
              <TabsTrigger value="prem">{t('Premier rating')}</TabsTrigger>
              <TabsTrigger value="aim">{t('Aim trends')}</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="prem" className="min-h-0 flex-1 data-[state=inactive]:hidden">
            {isLg ? <PremierChart all={all} short fill /> : <PremierChart all={all} short height={220} />}
          </TabsContent>
          <TabsContent value="aim" className="data-[state=inactive]:hidden"><AimTrends all={all} /></TabsContent>
        </Tabs>
      </Card>

      {/* Recent matches */}
      <div className="glass relative flex flex-col rounded-[1.75rem] p-4 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:min-h-0">
        <ShineBorder borderWidth={1} duration={20} shineColor={['#34d399', '#22d3ee']} className="opacity-60" />
        <div className="mb-3 flex items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25"><Flame className="size-4" /></span>
          <h3 className="whitespace-nowrap font-display text-sm font-bold uppercase tracking-[0.12em] text-white">{t('Recent matches')}</h3>
          <div className="ml-auto hidden min-[400px]:block lg:hidden min-[1400px]:block"><FormDots all={all} n={10} /></div>
        </div>
        {isLg ? (
          <MatchList all={all} className="lg:flex-1" />
        ) : (
          <MatchList all={all} compact limit={10} onAll={() => go('matches')} />
        )}
      </div>
    </Reveal>
  )
}
