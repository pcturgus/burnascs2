import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember-400/70 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[.97]',
  {
    variants: {
      variant: {
        default: 'bg-ember-500 text-white shadow-[0_8px_30px_-8px] shadow-ember-500/70 hover:bg-ember-400',
        glass: 'glass text-white hover:bg-white/[0.08] hover:border-white/20',
        twitch: 'bg-[#9146ff] text-white shadow-[0_8px_30px_-10px] shadow-[#9146ff] hover:bg-[#a46bff]',
        youtube: 'bg-[#ff0033] text-white shadow-[0_8px_30px_-10px] shadow-[#ff0033] hover:bg-[#ff2a52]',
        ghost: 'text-zinc-300 hover:text-white hover:bg-white/5',
        outline: 'border border-white/15 bg-transparent text-white hover:bg-white/5',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        default: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
})
Button.displayName = 'Button'

export { Button, buttonVariants }
