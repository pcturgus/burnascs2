// Lenis smooth scrolling inside a panel (wrapper mode) + GSAP ScrollTrigger sync
import { useEffect, useRef } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export function ScrollArea({ children, className, innerClassName }: { children: React.ReactNode; className?: string; innerClassName?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return
    const l = new Lenis({ wrapper: wrap.current!, content: content.current!, duration: 1.05, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) })
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    // The content box is height-locked on desktop (lg:h-full), so Lenis never sees the panel grow
    // (e.g. "Show more"). Watch the panels inside it and recompute the scroll limit when they resize.
    const ro = new ResizeObserver(() => { l.resize(); ScrollTrigger.refresh() })
    const watch = () => { ro.disconnect(); Array.from(content.current!.children).forEach((c) => ro.observe(c)) }
    const mo = new MutationObserver(watch)
    mo.observe(content.current!, { childList: true, subtree: false })
    watch()
    return () => { gsap.ticker.remove(tick); ro.disconnect(); mo.disconnect(); l.destroy() }
  }, [])
  return (
    <div ref={wrap} data-scroller data-lenis-prevent className={cn('no-scrollbar min-h-0 overflow-y-auto overscroll-contain', className)}>
      <div ref={content} className={innerClassName}>{children}</div>
    </div>
  )
}
