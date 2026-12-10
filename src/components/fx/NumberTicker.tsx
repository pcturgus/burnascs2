// Magic UI — Number Ticker
import { useEffect, useRef } from 'react'
import { useInView, useMotionValue, useSpring } from 'motion/react'
import { cn } from '@/lib/utils'

export function NumberTicker({ value, decimals = 0, className, delay = 0 }: { value: number; decimals?: number; className?: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const mv = useMotionValue(0)
  const spring = useSpring(mv, { damping: 40, stiffness: 120 })
  const inView = useInView(ref, { once: true, margin: '0px' })
  useEffect(() => {
    if (!inView) return
    const id = setTimeout(() => mv.set(value), delay * 1000)
    return () => clearTimeout(id)
  }, [inView, value, delay, mv])
  useEffect(
    () =>
      spring.on('change', (v) => {
        if (ref.current) ref.current.textContent = Number(v).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      }),
    [spring, decimals],
  )
  return <span ref={ref} className={cn('tabular-nums', className)}>{(0).toFixed(decimals)}</span>
}
