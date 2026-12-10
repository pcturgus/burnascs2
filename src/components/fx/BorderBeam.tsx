// Magic UI — Border Beam
import { cn } from '@/lib/utils'

export function BorderBeam({ className, size = 220, duration = 9, delay = 0, from = '#ff4d1f', to = '#ffb38a' }: { className?: string; size?: number; duration?: number; delay?: number; from?: string; to?: string }) {
  return (
    <div
      style={{ '--size': size, '--duration': duration, '--delay': `-${delay}s`, '--from': from, '--to': to } as React.CSSProperties}
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] [border:1.5px_solid_transparent]',
        '![mask-clip:padding-box,border-box] ![mask-composite:intersect] [mask:linear-gradient(transparent,transparent),linear-gradient(white,white)]',
        'after:absolute after:aspect-square after:w-[calc(var(--size)*1px)] after:animate-border-beam after:[animation-delay:var(--delay)] after:[background:linear-gradient(to_left,var(--from),var(--to),transparent)] after:[offset-anchor:90%_50%] after:[offset-path:rect(0_auto_auto_0_round_calc(var(--size)*1px))]',
        className,
      )}
    />
  )
}
