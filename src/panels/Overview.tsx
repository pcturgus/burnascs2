import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Heart, Swords, TrendingUp } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, isn, lvlColor, lvlFromElo, mean, mapName } from '@/lib/format'
import type { Leetify, TwitchState } from '@/lib/types'
import { LINKS, MEDALS, RIVE_SRC } from '@/data/content'
import { prepRows } from '@/lib/matches'
import { FACEIT_PEAK } from '@/lib/data'
import { SplitText } from '@/components/fx/SplitText'
import { TiltCard } from '@/components/fx/TiltCard'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { Magnet } from '@/components/fx/Magnet'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { ShinyText } from '@/components/fx/ShinyText'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { Marquee } from '@/components/fx/Marquee'
import { Reveal } from '@/components/fx/Reveal'
import { LightRays } from '@/components/magicui/light-rays'
import { ShineBorder } from '@/components/magicui/shine-border'
import { WordRotate } from '@/components/magicui/word-rotate'
import { PremierBadge } from '@/components/cs/PremierBadge'
import { Killfeed } from '@/components/cs/Killfeed'
import { Card } from '@/components/ui/card'
import { Tooltip } from '@/components/ui/tooltip'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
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

/* A stat row styled like the in-game HP/armor readout: value + thin bar */
function StatRow({ label, value, bar, color, sub }: { label: string; value: React.ReactNode; bar: number; color: string; sub?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-display text-[15px] font-medium text-slate-300">{label}</span>
        <span className="font-display text-xl font-bold tabular-nums" style={{ color }}>{value}{sub && <span className="ml-1.5 text-xs font-medium text-slate-500">{sub}</span>}</span>
      </div>
      <div className="mt-1 h-[3px] overflow-hidden bg-white/[0.07]">
        <div className="h-full origin-left animate-[grow_1.2s_cubic-bezier(.22,1,.36,1)_both]" style={{ width: `${Math.max(4, Math.min(100, bar))}%`, background: color, boxShadow: `0 0 8px ${color}` }} />
      </div>
    </div>
  )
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
  const hs = mean(last20.map((m) => (isn(m.k) && m.k ? ((m.hsk || 0) / m.k) * 100 : null)).filter(isn))
  const fav = useMemo(() => {
    const c: Record<string, number> = {}
    all.slice(0, 40).forEach((m) => { if (m.m) c[m.m] = (c[m.m] || 0) + 1 })
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0]
  }, [all])

  return (
    <Reveal className="grid gap-3 lg:h-full lg:min-h-[640px] lg:grid-cols-12 lg:gap-5">
      {/* ── Player card ───────────────────────────── */}
      <SpotlightCard className="order-3 flex flex-col gap-4 rounded-lg p-4 lg:order-none lg:col-span-3 lg:min-h-0 xl:p-5">
        <TiltCard max={6} className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-md lg:max-w-none">
          <div className="relative aspect-square max-h-[34vh] w-full overflow-hidden rounded-md lg:aspect-auto lg:h-[34vh]">
            <img src="/img/avatar.webp" alt="Burnas" className="size-full object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(10,14,20,.92))]" />
            {RIVE_SRC && <Suspense fallback={null}><RiveBadge src={RIVE_SRC} className="absolute right-2 top-2 size-14" /></Suspense>}
            <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between" style={{ transform: 'translateZ(40px)' }}>
              <div>
                <div className="font-display text-3xl font-extrabold uppercase leading-none text-white">Burnas</div>
                <div className="mt-0.5 font-display text-sm text-slate-300">🇱🇹 {lang === 'lt' ? 'Lietuva' : 'Lithuania'}</div>
              </div>
              {fav && <div className="text-right font-display text-xs uppercase text-slate-400">{t('Most played')}<div className="text-sm font-bold text-white">{mapName(fav)}</div></div>}
            </div>
          </div>
          <BorderBeam size={180} duration={9} />
        </TiltCard>

        {/* ranks */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-sm text-slate-400">CS2 Premier</div>
            <PremierBadge value={prem} size="md" className="mt-1" />
            <div className="mt-1 font-display text-xs text-slate-500">{t('Peak')} {peak.toLocaleString('en-US')}</div>
          </div>
          <Tooltip content={`FACEIT · ${t('Peak')} ${Math.max(FACEIT_PEAK, elo)}`}>
            <div className="flex items-center gap-2.5">
              <div className="grid size-12 place-items-center rounded-full font-display text-xl font-extrabold" style={{ color: lvlColor(lvl), boxShadow: `inset 0 0 0 3px ${lvlColor(lvl)}, 0 0 22px -4px ${lvlColor(lvl)}` }}>{lvl}</div>
              <div className="text-right">
                <div className="font-display text-sm text-slate-400">FACEIT</div>
                <div className="font-display text-xl font-bold" style={{ color: lvlColor(lvl) }}><NumberTicker value={elo} delay={0.4} /></div>
              </div>
            </div>
          </Tooltip>
        </div>

        {/* stat rows */}
        <button onClick={() => go('stats')} className="space-y-2.5 text-left">
          <StatRow label="Leetify" value={<>+<NumberTicker value={lt.ranks.leetify || 0} decimals={2} delay={0.5} /></>} bar={((lt.ranks.leetify || 0) / 5) * 100} color="#5d79ae" />
          <StatRow label="K/D" value={kd != null ? kd.toFixed(2) : '—'} sub={t('last {n}', { n: 20 })} bar={((kd || 0) / 2) * 100} color={kd != null && kd >= 1 ? '#4ade80' : '#f87171'} />
          <StatRow label="ADR" value={adr != null ? Math.round(adr) : '—'} bar={((adr || 0) / 130) * 100} color="#e0a23a" />
          <StatRow label="HS %" value={hs != null ? Math.round(hs) + '%' : '—'} bar={hs || 0} color="#f6d08a" />
          <StatRow label={t('Win Rate')} value={<><NumberTicker value={(lt.winrate || 0) * 100} decimals={1} delay={0.6} />%</>} sub={`${lt.total_matches || 0}`} bar={(lt.winrate || 0) * 100} color="#4ade80" />
        </button>

        {/* medals + socials */}
        <div className="mt-auto space-y-3">
          <div className="[mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
            <Marquee duration="40s" repeat={2}>
              {MEDALS.map((m, i) => <img key={i} src={m} alt="" className="h-8 w-auto opacity-80" />)}
            </Marquee>
          </div>
          <div className="flex items-center justify-between gap-1.5">
            {(['twitch', 'youtube', 'steam', 'x', 'discord'] as const).map((n) => (
              <a key={n} href={LINKS[n]} target="_blank" rel="noopener" aria-label={n} className="grid h-9 flex-1 place-items-center rounded-md border border-white/10 bg-white/[0.03] text-slate-400 transition hover:border-white/25 hover:text-white">
                <BrandIcon name={n} className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </SpotlightCard>

      {/* ── Center: title, actions, killfeed, chart ── */}
      <div className="order-1 flex flex-col gap-3 lg:order-none lg:col-span-5 lg:min-h-0 lg:gap-5">
        <div className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-[linear-gradient(160deg,rgba(30,39,52,.55),rgba(13,17,23,.35))] p-5 backdrop-blur-[2px] sm:p-6">
          <LightRays color="rgba(224, 162, 58, 0.2)" count={7} blur={36} speed={12} length="90%" />
          <ShineBorder borderWidth={1} duration={18} shineColor={['#e0a23a', '#5d79ae']} />
          <Killfeed all={all} className="absolute right-3 top-3 z-10 hidden xl:block" />
          <div className="relative">
            <div className="mb-2 flex items-center gap-3">
              <img src="/img/cs2-logo.webp" alt="Counter-Strike 2" className="h-5 w-auto opacity-90" />
              {tw?.live
                ? <button onClick={() => go('twitch')} className="inline-flex items-center gap-1.5 rounded-[3px] border border-red-500/50 bg-red-500/15 py-0.5 pl-1 pr-2.5 font-display text-sm font-semibold uppercase text-red-200"><LiveLottie className="size-5" />{t('LIVE')} · {tw.viewers ?? 0}</button>
                : <span className="font-display text-sm text-slate-500">{t('Last updated')}: {fdate(lt.fetchedAt, lang)}</span>}
            </div>
            <h1 className="whitespace-nowrap font-display font-extrabold uppercase leading-[0.82] tracking-tight" style={{ fontSize: 'clamp(4rem, min(8.4vw, 15vh), 10rem)' }}>
              <SplitText text="BURNAS" className="drop-shadow-[0_12px_50px_rgba(224,162,58,.35)]" charClassName="text-ember-gradient" delay={0.2} stagger={0.06} />
            </h1>
            <div className="mt-2 flex items-center gap-x-2 whitespace-nowrap font-display text-lg sm:text-xl">
              <ShinyText className="text-slate-300">Counter-Strike 2</ShinyText>
              <span className="text-slate-600">/</span>
              <WordRotate
                words={lang === 'lt' ? ['žaidėjas', 'streameris', 'turinio kūrėjas'] : ['player', 'streamer', 'content creator']}
                duration={2600} className="font-semibold text-ember-400"
                motionProps={{ initial: { opacity: 0, y: 14, filter: 'blur(6px)' }, animate: { opacity: 1, y: 0, filter: 'blur(0px)' }, exit: { opacity: 0, y: -14, filter: 'blur(6px)' }, transition: { duration: 0.35, ease: 'easeOut' } }}
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Magnet strength={0.2}>
                <a href={LINKS.twitch} target="_blank" rel="noopener"
                  className={cn('group relative inline-flex h-12 items-center gap-2.5 overflow-hidden rounded-[4px] bg-[#9146ff] px-6 font-display text-lg font-bold uppercase tracking-wide text-white shadow-[0_10px_30px_-10px_#9146ff] transition hover:bg-[#a46bff]', tw?.live && 'animate-pulsate [--distance:10px] [--duration:1.6s] [--pulse-color:rgba(145,70,255,.45)]')}>
                  <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent_20%,rgba(255,255,255,.35)_50%,transparent_80%)] transition-transform duration-700 group-hover:translate-x-full" />
                  {tw?.live ? <LiveLottie className="-ml-1 size-6" /> : <BrandIcon name="twitch" className="size-5" />}
                  {t('Watch stream')}
                </a>
              </Magnet>
              <Magnet strength={0.2}><ShimmerButton href={LINKS.donate} className="h-12 px-6 text-lg"><Heart className="size-4 fill-current" />{t('Donate')}</ShimmerButton></Magnet>
              <button onClick={() => go('matches')} className="inline-flex h-12 items-center gap-2 rounded-[4px] border border-white/15 bg-white/[0.04] px-5 font-display text-lg font-semibold uppercase text-slate-200 transition hover:border-white/30 hover:text-white">
                <Swords className="size-4" />{t('Matches')}
              </button>
            </div>
            <Killfeed all={all} className="mt-4 min-h-[86px] xl:hidden [&>div]:items-start" />
          </div>
        </div>

        <Card pad="sm" className="hidden rounded-lg md:flex md:flex-col lg:min-h-0 lg:flex-1">
          <Tabs defaultValue="prem" className="flex min-h-0 flex-1 flex-col">
            <div className="mb-2 flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-md bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25"><TrendingUp className="size-4" /></span>
              <TabsList className="rounded-md">
                <TabsTrigger value="prem" className="rounded font-display text-sm uppercase">{t('Premier rating')}</TabsTrigger>
                <TabsTrigger value="aim" className="rounded font-display text-sm uppercase">{t('Aim trends')}</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="prem" className="min-h-0 flex-1 data-[state=inactive]:hidden">
              {isLg ? <PremierChart all={all} short fill /> : <PremierChart all={all} short height={220} />}
            </TabsContent>
            <TabsContent value="aim" className="data-[state=inactive]:hidden"><AimTrends all={all} /></TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* ── Match history ─────────────────────────── */}
      <div className="glass relative order-2 flex flex-col rounded-lg p-4 lg:order-none lg:col-span-4 lg:min-h-0">
        <div className="mb-3 flex items-center gap-2.5">
          <h3 className="whitespace-nowrap font-display text-xl font-bold uppercase tracking-wide text-white">{t('Recent matches')}</h3>
          <div className="ml-auto hidden min-[400px]:block"><FormDots all={all} n={10} /></div>
        </div>
        {isLg ? <MatchList all={all} className="lg:flex-1" /> : <MatchList all={all} compact limit={10} onAll={() => go('matches')} />}
      </div>
    </Reveal>
  )
}
