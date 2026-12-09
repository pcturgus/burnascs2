import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { motion } from 'motion/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, Heart } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, lvlColor, lvlFromElo, premColor } from '@/lib/format'
import type { Leetify, TwitchState } from '@/lib/types'
import { LINKS, MEDALS, RIVE_SRC, SPLINE_SCENE } from '@/data/content'
import { SplitText } from '@/components/fx/SplitText'
import { Spotlight } from '@/components/fx/Spotlight'
import { TiltCard } from '@/components/fx/TiltCard'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { Magnet } from '@/components/fx/Magnet'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { Marquee } from '@/components/fx/Marquee'
import { ShinyText } from '@/components/fx/ShinyText'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { scrollToId, useLenis } from '@/components/fx/SmoothScroll'

gsap.registerPlugin(ScrollTrigger)

const EmberScene = lazy(() => import('@/components/fx/EmberScene'))
const SplineScene = lazy(() => import('@/components/fx/SplineScene'))
const RiveBadge = lazy(() => import('@/components/fx/RiveBadge'))

const SOCIALS = [
  { n: 'twitch', href: LINKS.twitch, c: '#9146ff' },
  { n: 'youtube', href: LINKS.youtube, c: '#ff0033' },
  { n: 'steam', href: LINKS.steam, c: '#66c0f4' },
  { n: 'x', href: LINKS.x, c: '#ffffff' },
  { n: 'discord', href: LINKS.discord, c: '#5865f2' },
] as const

export function Hero({ lt, tw }: { lt: Leetify; tw: TwitchState | null }) {
  const { t, lang } = useI18n()
  const lenis = useLenis()
  const root = useRef<HTMLElement>(null)
  const prem = lt.ranks.premier || 0
  const elo = lt.ranks.faceit_elo || 0
  const lvl = lt.ranks.faceit || lvlFromElo(elo)

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.to('.hero-bg', { yPercent: 25, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.hero-content', { yPercent: -12, opacity: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: '30% top', end: 'bottom top', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [])

  const stats = [
    { label: 'Premier', value: prem, color: premColor(prem) },
    { label: 'FACEIT ELO', value: elo, color: lvlColor(lvl) },
    { label: 'Leetify', value: lt.ranks.leetify || 0, dec: 2, color: '#22d3ee', prefix: '+' },
    { label: t('Win Rate'), value: (lt.winrate || 0) * 100, dec: 1, color: '#34d399', suffix: '%' },
  ]

  return (
    <section id="home" ref={root} className="relative isolate flex min-h-[100svh] flex-col overflow-hidden pt-24">
      {/* background layers */}
      <div className="hero-bg absolute inset-0 -z-10">
        <div className="grid-bg absolute inset-0" />
        <Spotlight className="-left-10 -top-40 md:-left-32 md:-top-20" />
        <div className="absolute inset-0">
          <Suspense fallback={null}>{SPLINE_SCENE ? <SplineScene scene={SPLINE_SCENE} className="size-full" /> : <EmberScene />}</Suspense>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#07070a] to-transparent" />
      </div>

      <div className="hero-content container relative flex flex-1 flex-col justify-center gap-10 pb-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-6 flex flex-wrap items-center gap-3">
            <img src="/img/cs2-logo.webp" alt="Counter-Strike 2" className="h-6 w-auto opacity-90" />
            <span className="h-4 w-px bg-white/15" />
            {tw?.live ? (
              <a href={LINKS.twitch} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 py-0.5 pl-1 pr-3 text-[11px] font-bold uppercase tracking-widest text-red-300">
                <LiveLottie className="size-5" /> {t('LIVE')} · {tw.viewers ?? 0} {t('viewers')}
              </a>
            ) : (
              <span className="eyebrow">{t('Last updated')}: {fdate(lt.fetchedAt, lang)}</span>
            )}
          </motion.div>

          <h1 className="font-display text-[clamp(4.5rem,15vw,10.5rem)] font-bold uppercase leading-[0.82] tracking-tight">
            <SplitText text="BURNAS" className="drop-shadow-[0_10px_60px_rgba(255,77,31,.35)]" charClassName="text-ember-gradient" delay={0.35} stagger={0.07} />
          </h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }} className="mt-5 max-w-md text-lg text-zinc-300">
            <ShinyText>{t('Counter-Strike 2 player & streamer from Lithuania')}</ShinyText>
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.15, duration: 0.8 }} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnet>
              <Button asChild variant="twitch" size="lg">
                <a href={LINKS.twitch} target="_blank" rel="noopener">
                  {tw?.live ? <LiveLottie className="-ml-1 size-6" /> : <BrandIcon name="twitch" />}
                  {t('Watch live')}
                </a>
              </Button>
            </Magnet>
            <Magnet>
              <ShimmerButton href={LINKS.donate} className="h-12 px-6 text-base">
                <Heart className="size-4 fill-current" /> {t('DONATE')}
              </ShimmerButton>
            </Magnet>
            <Magnet>
              <Button asChild variant="glass" size="lg">
                <a href={LINKS.youtube} target="_blank" rel="noopener"><BrandIcon name="youtube" className="size-4 text-[#ff0033]" /> YouTube</a>
              </Button>
            </Magnet>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="mt-7 flex items-center gap-2">
            {SOCIALS.map((s) => (
              <Tooltip key={s.n} content={s.n === 'x' ? 'X' : s.n[0].toUpperCase() + s.n.slice(1)}>
                <a href={s.href} target="_blank" rel="noopener" className="group grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:-translate-y-0.5 hover:border-white/25" style={{ ['--c' as string]: s.c }}>
                  <BrandIcon name={s.n} className="size-4 transition group-hover:text-[var(--c)]" />
                </a>
              </Tooltip>
            ))}
          </motion.div>
        </div>

        {/* avatar card */}
        <motion.div initial={{ opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.6, type: 'spring', stiffness: 80, damping: 14 }} className="mx-auto w-full max-w-[280px] sm:max-w-[340px] lg:mx-0">
          <TiltCard className="glass rounded-[2rem] p-3">
            <div className="relative overflow-hidden rounded-[1.6rem]">
              <img src="/img/avatar.webp" alt="Burnas" className="aspect-square w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              {RIVE_SRC && (
                <Suspense fallback={null}><RiveBadge src={RIVE_SRC} className="absolute right-3 top-3 size-16" /></Suspense>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4" style={{ transform: 'translateZ(40px)' }}>
                <div>
                  <div className="eyebrow !text-zinc-300">Premier</div>
                  <div className="font-display text-3xl font-bold" style={{ color: premColor(prem) }}><NumberTicker value={prem} delay={0.8} /></div>
                </div>
                <div className="text-right">
                  <div className="eyebrow !text-zinc-300">FACEIT</div>
                  <div className="flex items-center justify-end gap-1.5 font-display text-xl font-bold" style={{ color: lvlColor(lvl) }}>
                    <span className="grid size-6 place-items-center rounded-full border-2 text-xs" style={{ borderColor: lvlColor(lvl) }}>{lvl}</span>
                    {elo}
                  </div>
                </div>
              </div>
            </div>
            <BorderBeam size={260} duration={8} />
          </TiltCard>
        </motion.div>
      </div>

      {/* stat ribbon */}
      <div className="hero-content container relative pb-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.8 }} className="glass grid grid-cols-2 divide-white/[0.06] overflow-hidden rounded-2xl md:grid-cols-4 md:divide-x">
          {stats.map((s, i) => (
            <div key={s.label} className="relative px-5 py-4">
              <div className="eyebrow">{s.label}</div>
              <div className="mt-1 font-display text-3xl font-bold" style={{ color: s.color }}>
                {s.prefix}<NumberTicker value={s.value} decimals={s.dec || 0} delay={1.3 + i * 0.1} />{s.suffix}
              </div>
            </div>
          ))}
        </motion.div>
        <button onClick={() => scrollToId(lenis, 'stats')} className="mx-auto mt-6 flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500 hover:text-white">
          {t('Scroll')}
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}><ArrowDown className="size-4" /></motion.span>
        </button>
      </div>

      {/* medals marquee */}
      <div className="relative border-y border-white/[0.06] bg-black/30 py-4 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <Marquee duration="50s" repeat={3}>
          {MEDALS.map((m, i) => (
            <img key={i} src={m} alt={`Medal ${i + 1}`} loading="lazy" className="h-11 w-auto opacity-80 drop-shadow-[0_4px_10px_rgba(0,0,0,.6)] transition hover:scale-125 hover:opacity-100" />
          ))}
          <span className="eyebrow whitespace-nowrap px-4">{t('Medals')} · 22 {t('collected')}</span>
        </Marquee>
      </div>
    </section>
  )
}
