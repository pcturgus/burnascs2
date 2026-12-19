// Magic UI — Magic Card (mouse-follow gradient border + glow), glass theme
import { MagicCard } from '@/components/magicui/magic-card'
import { cn } from '@/lib/utils'

export function SpotlightCard({ children, className, color = 'rgba(224,162,58,0.14)', from = '#e0a23a', to = '#f6d08a' }: { children: React.ReactNode; className?: string; color?: string; from?: string; to?: string }) {
  return (
    <MagicCard
      gradientSize={280}
      gradientColor={color}
      gradientOpacity={1}
      gradientFrom={from}
      gradientTo={to}
      className={cn('rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,.06),0_20px_60px_-30px_rgba(0,0,0,.8)] backdrop-blur-xl', className)}
    >
      {children}
    </MagicCard>
  )
}
