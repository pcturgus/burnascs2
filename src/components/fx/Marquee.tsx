// Magic UI — Marquee
import { cn } from '@/lib/utils'

export function Marquee({ children, className, reverse, pauseOnHover = true, repeat = 4, duration = '40s' }: { children: React.ReactNode; className?: string; reverse?: boolean; pauseOnHover?: boolean; repeat?: number; duration?: string }) {
  return (
    <div style={{ '--duration': duration, '--gap': '1.25rem' } as React.CSSProperties} className={cn('group flex overflow-hidden [gap:var(--gap)]', className)}>
      {Array.from({ length: repeat }).map((_, i) => (
        <div
          key={i}
          aria-hidden={i > 0}
          className={cn('flex shrink-0 animate-marquee items-center justify-around [gap:var(--gap)]', reverse && '[animation-direction:reverse]', pauseOnHover && 'group-hover:[animation-play-state:paused]')}
        >
          {children}
        </div>
      ))}
    </div>
  )
}
