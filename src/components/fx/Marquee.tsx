// Magic UI — Marquee
import { Marquee as MMarquee } from '@/components/magicui/marquee'

export function Marquee({ children, className, reverse, pauseOnHover = true, repeat = 4, duration = '40s' }: { children: React.ReactNode; className?: string; reverse?: boolean; pauseOnHover?: boolean; repeat?: number; duration?: string }) {
  return (
    <MMarquee reverse={reverse} pauseOnHover={pauseOnHover} repeat={repeat} className={className} style={{ '--duration': duration, '--gap': '1.25rem' } as React.CSSProperties}>
      {children}
    </MMarquee>
  )
}
