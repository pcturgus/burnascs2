import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Select({ value, onValueChange, options, className }: { value: string; onValueChange: (v: string) => void; options: { value: string; label: React.ReactNode }[]; className?: string }) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger className={cn('inline-flex h-9 items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 text-xs font-semibold text-zinc-200 outline-none hover:border-white/20 focus-visible:ring-2 focus-visible:ring-ember-400/60', className)}>
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon><ChevronDown className="size-3.5 opacity-60" /></SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={6} className="z-[100] min-w-[10rem] overflow-hidden rounded-xl border border-white/10 bg-zinc-950/95 p-1 text-sm text-white shadow-2xl backdrop-blur-xl animate-in fade-in-0 zoom-in-95">
          <SelectPrimitive.Viewport>
            {options.map((o) => (
              <SelectPrimitive.Item key={o.value} value={o.value} className="relative flex cursor-pointer select-none items-center rounded-lg py-1.5 pl-7 pr-3 text-xs font-medium outline-none data-[highlighted]:bg-white/10">
                <SelectPrimitive.ItemIndicator className="absolute left-2"><Check className="size-3.5 text-ember-400" /></SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
