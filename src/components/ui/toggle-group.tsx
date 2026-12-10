import * as React from 'react'
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group'
import { cn } from '@/lib/utils'

export const ToggleGroup = React.forwardRef<React.ElementRef<typeof ToggleGroupPrimitive.Root>, React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>>(
  ({ className, ...props }, ref) => (
    <ToggleGroupPrimitive.Root ref={ref} className={cn('inline-flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1', className)} {...props} />
  ),
)
ToggleGroup.displayName = 'ToggleGroup'

export const ToggleGroupItem = React.forwardRef<React.ElementRef<typeof ToggleGroupPrimitive.Item>, React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item>>(
  ({ className, ...props }, ref) => (
    <ToggleGroupPrimitive.Item
      ref={ref}
      className={cn(
        'rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-400 transition-all hover:text-white data-[state=on]:bg-ember-500 data-[state=on]:text-white data-[state=on]:shadow-[0_4px_18px_-4px] data-[state=on]:shadow-ember-500',
        className,
      )}
      {...props}
    />
  ),
)
ToggleGroupItem.displayName = 'ToggleGroupItem'
