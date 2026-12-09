import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useI18n } from '@/lib/i18n'
import { GEAR, PC } from '@/data/content'
import { TiltCard } from '@/components/fx/TiltCard'
import { SectionHeading } from './SectionHeading'

gsap.registerPlugin(ScrollTrigger)

const ITEMS = [...GEAR, ...PC]

function GearCard({ g, i }: { g: (typeof ITEMS)[number]; i: number }) {
  const { t } = useI18n()
  const isPc = i >= GEAR.length
  return (
    <TiltCard max={8} className="gear-card glass group h-[22rem] w-full shrink-0 overflow-hidden rounded-[2rem] p-6 lg:h-[26rem] lg:w-[24rem]">
      <div className="pointer-events-none absolute -bottom-24 left-1/2 size-72 -translate-x-1/2 rounded-full blur-3xl transition-opacity duration-500 group-hover:opacity-60" style={{ background: g.glow, opacity: 0.28 }} />
      <div className="relative flex h-full flex-col">
        <div className="flex items-start justify-between">
          <span className="eyebrow !text-zinc-300">{isPc ? t('PC Specs') : t('Gear')} · {t(g.kind)}</span>
          <span className="font-display text-5xl font-bold leading-none text-white/[0.06]">{String(i + 1).padStart(2, '0')}</span>
        </div>
        <div className="grid flex-1 place-items-center" style={{ transform: 'translateZ(60px)' }}>
          <img src={g.img} alt={g.name} loading="lazy" className="max-h-44 w-auto max-w-[85%] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,.6)] transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-105" />
        </div>
        <div style={{ transform: 'translateZ(30px)' }}>
          <div className="font-display text-xl font-bold leading-tight text-white">{g.name}</div>
          <div className="mt-2 h-0.5 w-10 rounded-full transition-all duration-500 group-hover:w-24" style={{ background: g.glow }} />
        </div>
      </div>
    </TiltCard>
  )
}

export function Gear() {
  const { t } = useI18n()
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const dist = () => track.current!.scrollWidth - window.innerWidth + 64
      const tween = gsap.to(track.current, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: { trigger: wrap.current, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      })
      gsap.utils.toArray<HTMLElement>('.gear-card').forEach((c) => {
        gsap.from(c, { opacity: 0.25, scale: 0.88, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 100%', end: 'left 60%', scrub: true } })
      })
    })
    mm.add('(max-width: 1023px)', () => {
      gsap.utils.toArray<HTMLElement>('.gear-card').forEach((c) => {
        gsap.from(c, { y: 50, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } })
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section id="gear" className="relative">
      <div ref={wrap} className="relative overflow-hidden py-24 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
        <div className="container">
          <SectionHeading index="04" eyebrow={t('Equipment')} title={t('Everything I play with')} bg="SETUP" accent="#ec4899" />
        </div>
        <div ref={track} className="container grid gap-4 sm:grid-cols-2 lg:flex lg:w-max lg:max-w-none lg:gap-6 lg:pl-[max(1rem,calc((100vw-1280px)/2+1rem))]">
          {ITEMS.map((g, i) => <GearCard key={g.name} g={g} i={i} />)}
        </div>
      </div>
    </section>
  )
}
