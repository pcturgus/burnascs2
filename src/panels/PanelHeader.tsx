import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { HyperText } from '@/components/magicui/hyper-text'

export function PanelHeader({ index, eyebrow, title, accent, right }: { index: string; eyebrow: string; title: string; accent: string; right?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      tl.from('.ph-line', { scaleX: 0, transformOrigin: 'left', duration: 0.9 })
        .from('.ph-in', { y: 18, opacity: 0, duration: 0.7, stagger: 0.06 }, 0.05)
        .from('.ph-bg', { xPercent: 6, opacity: 0, duration: 1.4 }, 0)
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <div ref={ref} className="relative flex shrink-0 flex-wrap items-end gap-3 overflow-hidden px-1 pb-1 pt-2 lg:pt-1">
      <div aria-hidden className="ph-bg text-outline pointer-events-none absolute -top-3 right-0 select-none whitespace-nowrap font-display text-7xl font-bold uppercase leading-none lg:text-8xl">{eyebrow}</div>
      <div className="relative">
        <div className="ph-in mb-1.5 flex items-center gap-2.5">
          <span className="font-display text-[11px] font-bold tracking-[0.2em]" style={{ color: accent }}>{index}</span>
          <span className="ph-line h-px w-8" style={{ background: accent }} />
          <span className="eyebrow">{eyebrow}</span>
        </div>
        <HyperText as="h2" duration={700} delay={150} animateOnHover className="ph-in py-0 font-display text-2xl font-bold uppercase tracking-tight text-white sm:text-3xl">{title}</HyperText>
      </div>
      {right && <div className="ph-in relative ml-auto flex items-center gap-2">{right}</div>}
    </div>
  )
}
