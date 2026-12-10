// GSAP ScrollTrigger.batch — reveals items as they enter their scroll container (panel or window)
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export function Reveal({ children, className, stagger = 0.07, y = 28, selector = ':scope > *' }: { children: React.ReactNode; className?: string; stagger?: number; y?: number; selector?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = ref.current!
    const scroller = (el.closest('[data-scroller]') as HTMLElement) || undefined
    const ctx = gsap.context(() => {
      const items = el.querySelectorAll(selector)
      gsap.set(items, { opacity: 0, y, filter: 'blur(8px)' })
      ScrollTrigger.batch(items, {
        scroller, start: 'top 98%', once: true,
        onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.75, ease: 'power3.out', stagger, clearProps: 'filter,transform' }),
      })
    }, ref)
    return () => ctx.revert()
  }, [stagger, y, selector])
  return <div ref={ref} className={cn(className)}>{children}</div>
}
