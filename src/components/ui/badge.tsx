import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]', {
  variants: {
    variant: {
      default: 'border-white/10 bg-white/5 text-zinc-300',
      ember: 'border-ember-500/30 bg-ember-500/10 text-ember-300',
      live: 'border-red-500/40 bg-red-500/15 text-red-400',
      win: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400',
      loss: 'border-red-500/30 bg-red-500/15 text-red-400',
      tie: 'border-white/15 bg-white/10 text-zinc-300',
    },
  },
  defaultVariants: { variant: 'default' },
})

export function Badge({ className, variant, ...props }: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
