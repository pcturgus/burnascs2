// GSAP ScrollTrigger — reveal children on scroll
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { cn } from '@/lib/utils'

gsap.registerPlugin(ScrollTrigger)

export function Reveal({ children, className, stagger = 0.08, y = 40, selector = ':scope > *' }: { children: React.ReactNode; className?: string; stagger?: number; y?: number; selector?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from(ref.current!.querySelectorAll(selector), {
        y, opacity: 0, filter: 'blur(10px)', duration: 0.9, ease: 'power3.out', stagger,
        scrollTrigger: { trigger: ref.current, start: 'top 85%', once: true },
        clearProps: 'filter,transform',
      })
    }, ref)
    return () => ctx.revert()
  }, [stagger, y, selector])
  return <div ref={ref} className={cn(className)}>{children}</div>
}
