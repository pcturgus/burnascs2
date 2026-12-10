import { lazy, Suspense, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Flame, Heart, Mouse } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, lvlColor, lvlFromElo, premColor } from '@/lib/format'
import type { Leetify, TwitchState } from '@/lib/types'
import { CROSSHAIR_CODE, LINKS, MOUSE, RIVE_SRC } from '@/data/content'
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
import { Reveal } from '@/components/fx/Reveal'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { useToast } from '@/components/ui/toast'
import { CrosshairSvg } from './SettingsPanel'
import { FormDots, MatchList } from './MatchList'
import { prepRows } from '@/lib/matches'
import { useMemo as useMemo2 } from 'react'
import type { TabId } from '@/App'

const RiveBadge = lazy(() => import('@/components/fx/RiveBadge'))

export function Overview({ lt, tw, go }: { lt: Leetify; tw: TwitchState | null; go: (t: TabId) => void }) {
  const { t, lang } = useI18n()
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const prem = lt.ranks.premier || 0
  const elo = lt.ranks.faceit_elo || 0
  const lvl = lt.ranks.faceit || lvlFromElo(elo)
  const all = useMemo2(() => prepRows(lt), [lt])

  const copy = async () => {
    try { await navigator.clipboard.writeText(CROSSHAIR_CODE); setCopied(true); toast(t('Crosshair code copied to clipboard!')); setTimeout(() => setCopied(false), 1800) }
    catch { toast(t('Unable to copy')) }
  }

  const stats = [
    { label: 'Premier', value: prem, color: premColor(prem) },
    { label: 'FACEIT ELO', value: elo, color: lvlColor(lvl) },
    { label: 'Leetify', value: lt.ranks.leetify || 0, dec: 2, color: '#22d3ee', prefix: '+' },
    { label: t('Win Rate'), value: (lt.winrate || 0) * 100, dec: 1, color: '#34d399', suffix: '%' },
  ]

  return (
    <Reveal className="grid gap-3 lg:h-full lg:min-h-[620px] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto_minmax(0,0.62fr)] lg:gap-4">
      {/* Hero */}
      <div className="order-1 relative flex flex-col gap-6 overflow-hidden rounded-[1.75rem] p-5 lg:order-none sm:flex-row sm:items-center sm:p-8 lg:col-span-8 lg:min-h-0 lg:p-6 xl:p-8">
        <div className="flex min-w-0 flex-1 flex-col justify-center">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <img src="/img/cs2-logo.webp" alt="Counter-Strike 2" className="h-5 w-auto opacity-90 sm:h-6" />
          <span className="h-4 w-px bg-white/15" />
          {tw?.live ? (
            <button onClick={() => go('twitch')} className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 py-0.5 pl-1 pr-3 text-[11px] font-bold uppercase tracking-widest text-red-300">
              <LiveLottie className="size-5" /> {t('LIVE')} · {tw.viewers ?? 0} {t('viewers')}
            </button>
          ) : (
            <span className="eyebrow">{t('Last updated')}: {fdate(lt.fetchedAt, lang)}</span>
          )}
        </div>
        <h1 className="whitespace-nowrap font-display font-bold uppercase leading-[0.82] tracking-tight" style={{ fontSize: 'clamp(3.5rem, min(5.6vw, 13vh), 7.5rem)' }}>
          <SplitText text="BURNAS" className="drop-shadow-[0_10px_60px_rgba(255,77,31,.35)]" charClassName="text-ember-gradient" delay={0.25} stagger={0.06} />
        </h1>
        <p className="mt-4 max-w-md text-base text-zinc-300 sm:text-lg lg:mt-3 lg:text-base"><ShinyText>{t('Counter-Strike 2 player & streamer from Lithuania')}</ShinyText></p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3 lg:mt-5">
          <Magnet>
            <Button asChild variant="twitch" size="lg" className="lg:h-11 lg:px-5">
              <a href={LINKS.twitch} target="_blank" rel="noopener">{tw?.live ? <LiveLottie className="-ml-1 size-6" /> : <BrandIcon name="twitch" />}{t('Watch live')}</a>
            </Button>
          </Magnet>
          <Magnet><ShimmerButton href={LINKS.donate} className="h-12 px-6 text-base lg:h-11 lg:px-5"><Heart className="size-4 fill-current" /> {t('DONATE')}</ShimmerButton></Magnet>
          <div className="short-hide flex items-center gap-1.5 lg:ml-2">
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

        {/* Avatar */}
        <TiltCard className="glass mx-auto aspect-square w-full max-w-[280px] shrink-0 rounded-[2rem] p-2.5 sm:w-[38%] lg:h-full lg:max-h-[340px] lg:w-auto">
          <div className="relative h-full overflow-hidden rounded-[1.6rem]">
            <img src="/img/avatar.webp" alt="Burnas" className="size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            {RIVE_SRC && <Suspense fallback={null}><RiveBadge src={RIVE_SRC} className="absolute right-3 top-3 size-16" /></Suspense>}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4" style={{ transform: 'translateZ(40px)' }}>
              <div>
                <div className="eyebrow !text-zinc-300">Premier</div>
                <div className="font-display text-2xl font-bold sm:text-3xl" style={{ color: premColor(prem) }}><NumberTicker value={prem} delay={0.6} /></div>
              </div>
              <div className="text-right">
                <div className="eyebrow !text-zinc-300">FACEIT</div>
                <div className="flex items-center justify-end gap-1.5 font-display text-xl font-bold" style={{ color: lvlColor(lvl) }}>
                  <span className="grid size-6 place-items-center rounded-full border-2 text-xs" style={{ borderColor: lvlColor(lvl) }}>{lvl}</span>{elo}
                </div>
              </div>
            </div>
          </div>
          <BorderBeam size={240} duration={8} />
        </TiltCard>
      </div>

      {/* Recent matches */}
      <div className="order-3 glass flex flex-col rounded-[1.75rem] p-4 lg:order-none lg:col-span-4 lg:row-span-3 lg:row-start-1 lg:col-start-9 lg:min-h-0">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25"><Flame className="size-4" /></span>
          <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-white">{t('Recent matches')}</h3>
        </div>
        <div className="mb-3"><FormDots all={all} n={10} /></div>
        <MatchList all={all} compact limit={30} onAll={() => go('matches')} className="max-h-[560px] lg:max-h-none lg:flex-1" />
      </div>

      {/* Ranks ribbon */}
      <button onClick={() => go('stats')} className="order-2 glass group grid grid-cols-2 lg:order-none overflow-hidden rounded-2xl text-left md:grid-cols-4 lg:col-span-8">
        {stats.map((s, i) => (
          <div key={s.label} className="relative border-white/[0.06] px-5 py-3.5 transition-colors group-hover:bg-white/[0.02] md:border-l md:first:border-l-0 [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0">
            <div className="eyebrow">{s.label}</div>
            <div className="mt-0.5 font-display text-2xl font-bold sm:text-3xl" style={{ color: s.color }}>{s.prefix}<NumberTicker value={s.value} decimals={s.dec || 0} delay={0.5 + i * 0.1} />{s.suffix}</div>
          </div>
        ))}
      </button>

      {/* Crosshair */}
      <SpotlightCard className="order-4 flex flex-col p-5 lg:order-none lg:col-span-5 lg:min-h-0" color="rgba(0,255,212,.10)">
        <div className="mb-3 flex items-center justify-between">
          <span className="eyebrow !text-zinc-300">{t('Crosshair')}</span>
          <button onClick={() => go('settings')} className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-white">{t('More')} <ArrowUpRight className="size-3" /></button>
        </div>
        <div className="flex min-h-0 flex-1 items-center gap-4">
          <div className="relative grid aspect-square h-full max-h-28 min-h-20 place-items-center overflow-hidden rounded-2xl border border-white/10">
            <img src="/img/yt/1.webp" alt="" className="absolute inset-0 size-full object-cover opacity-70" />
            <div className="relative"><CrosshairSvg size={56} /></div>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2 text-center">
            {[['Length', '3'], ['Thick', '1'], ['Gap', '5']].map(([k, v]) => (
              <div key={k} className="tile !px-2 !py-2"><div className="eyebrow !tracking-widest">{k}</div><div className="font-display text-lg font-bold text-white">{v}</div></div>
            ))}
          </div>
        </div>
        <button onClick={copy} className="mt-3 flex h-10 items-center gap-2 rounded-xl border border-[#00ffd4]/30 bg-[#00ffd4]/10 px-3 text-left transition hover:bg-[#00ffd4]/20">
          <code className="flex-1 truncate font-mono text-[11px] text-[#00ffd4]">{CROSSHAIR_CODE}</code>
          <span className="flex items-center gap-1 text-xs font-bold text-[#00ffd4]">{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{t(copied ? 'Copied' : 'Copy Code')}</span>
        </button>
      </SpotlightCard>

      {/* Mouse */}
      <SpotlightCard className="order-5 flex flex-col p-5 lg:order-none lg:col-span-3 lg:min-h-0" color="rgba(236,72,153,.12)">
        <div className="mb-3 flex items-center justify-between">
          <span className="eyebrow !text-zinc-300">{t('Mouse')}</span>
          <Mouse className="size-4 text-pink-400" />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2">
          {MOUSE.rows.slice(0, 4).map(([k, v]) => (
            <div key={k} className="tile flex flex-col justify-center !py-2"><div className="eyebrow">{t(k)}</div><div className="font-display text-xl font-bold text-white">{v}</div></div>
          ))}
        </div>
      </SpotlightCard>

    </Reveal>
  )
}
