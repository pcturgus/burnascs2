import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const cardVariants = cva('relative rounded-3xl text-card-foreground', {
  variants: {
    variant: {
      glass: 'glass',
      solid: 'bg-zinc-950/80 border border-white/10',
      inset: 'rounded-2xl bg-black/30 border border-white/[0.06]',
    },
    pad: { none: '', sm: 'p-4', default: 'p-5 sm:p-6', lg: 'p-6 sm:p-8' },
  },
  defaultVariants: { variant: 'glass', pad: 'default' },
})

export interface CardProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, variant, pad, ...props }, ref) => (
  <div ref={ref} className={cn(cardVariants({ variant, pad }), className)} {...props} />
))
Card.displayName = 'Card'

export function CardTitle({ className, children, icon, right }: { className?: string; children: React.ReactNode; icon?: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className={cn('mb-4 flex flex-wrap items-center gap-2.5', className)}>
      {icon && <span className="grid size-8 place-items-center rounded-lg bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25 [&_svg]:size-4">{icon}</span>}
      <h3 className="font-display text-base font-bold uppercase tracking-[0.12em] text-white">{children}</h3>
      {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
    </div>
  )
}
