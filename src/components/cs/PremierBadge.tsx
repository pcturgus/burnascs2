// CS2-style Premier rating plate: slanted tier-coloured plate, thousands big, rest small.
import { premColor } from '@/lib/format'
import { cn } from '@/lib/utils'

export function PremierBadge({ value, size = 'md', className }: { value: number; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const c = premColor(value)
  const s = Math.max(0, Math.round(value)).toLocaleString('en-US')
  const [head, tail] = s.includes(',') ? [s.slice(0, s.lastIndexOf(',')), s.slice(s.lastIndexOf(','))] : [s, '']
  const sz = { sm: 'h-6 px-2.5 text-base', md: 'h-9 px-4 text-2xl', lg: 'h-14 px-6 text-[2.6rem]' }[size]
  return (
    <span className={cn('relative inline-flex -skew-x-12 items-center overflow-hidden rounded-[3px] font-display font-extrabold leading-none', sz, className)}
      style={{ background: `linear-gradient(100deg, ${c}26, ${c}10 60%, ${c}05)`, boxShadow: `inset 0 0 0 1px ${c}88, 0 0 24px -6px ${c}` }}>
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: c }} />
      <span className="skew-x-12 pl-1 tabular-nums" style={{ color: c }}>
        {head}<span className="text-[0.62em] opacity-90">{tail}</span>
      </span>
    </span>
  )
}
