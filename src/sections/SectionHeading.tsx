import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export function SectionHeading({ index, eyebrow, title, sub, bg, accent = '#ff4d1f', right, className }: {
  index: string; eyebrow: string; title: string; sub?: string; bg: string; accent?: string; right?: React.ReactNode; className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.sh-bg', { xPercent: 8 }, { xPercent: -14, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
      gsap.from('.sh-line', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } })
      gsap.from('.sh-in', { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true } })
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <div ref={ref} className={cn('relative mb-8 sm:mb-10', className)}>
      <div aria-hidden className="sh-bg text-outline pointer-events-none absolute -top-10 left-0 select-none whitespace-nowrap font-display text-[clamp(4rem,14vw,11rem)] font-bold uppercase leading-none">{bg}</div>
      <div className="relative flex flex-wrap items-end gap-4">
        <div>
          <div className="sh-in mb-3 flex items-center gap-3">
            <span className="font-display text-xs font-bold tracking-[0.2em]" style={{ color: accent }}>{index}</span>
            <span className="sh-line h-px w-10" style={{ background: accent }} />
            <span className="eyebrow">{eyebrow}</span>
          </div>
          <h2 className="sh-in font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-5xl">{title}</h2>
          {sub && <p className="sh-in mt-2 max-w-xl text-sm text-zinc-400">{sub}</p>}
        </div>
        {right && <div className="sh-in ml-auto">{right}</div>}
      </div>
    </div>
  )
}
