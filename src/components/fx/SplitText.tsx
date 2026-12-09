// React Bits — Split Text (GSAP)
import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { cn } from '@/lib/utils'

export function SplitText({ text, className, charClassName, delay = 0, stagger = 0.05 }: { text: string; className?: string; charClassName?: string; delay?: number; stagger?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(ref.current!.querySelectorAll('.ch'), {
        yPercent: 120, rotateX: -80, opacity: 0, filter: 'blur(8px)',
        duration: 1.1, ease: 'expo.out', stagger, delay, clearProps: 'filter',
      })
    }, ref)
    return () => ctx.revert()
  }, [text, delay, stagger])
  return (
    <span ref={ref} className={cn('inline-block [perspective:600px]', className)} aria-label={text}>
      {text.split('').map((c, i) => (
        <span key={i} aria-hidden className={cn('ch inline-block origin-bottom will-change-transform', charClassName)}>{c === ' ' ? ' ' : c}</span>
      ))}
    </span>
  )
}
