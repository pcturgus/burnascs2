// React Bits — Spotlight Card (mouse-follow glow) + Aceternity-style glass
import { useRef } from 'react'
import { cn } from '@/lib/utils'

export function SpotlightCard({ children, className, color = 'rgba(255,77,31,0.16)' }: { children: React.ReactNode; className?: string; color?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        ref.current!.style.setProperty('--mx', `${e.clientX - r.left}px`)
        ref.current!.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
      className={cn('group/spot glass relative overflow-hidden rounded-3xl', className)}
      style={{ '--spot': color } as React.CSSProperties}
    >
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100" style={{ background: 'radial-gradient(520px circle at var(--mx) var(--my), var(--spot), transparent 45%)' }} />
      {children}
    </div>
  )
}
