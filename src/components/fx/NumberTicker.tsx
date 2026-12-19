// Magic UI — Number Ticker
import { NumberTicker as MNumberTicker } from '@/components/magicui/number-ticker'
import { cn } from '@/lib/utils'

export function NumberTicker({ value, decimals = 0, className, delay = 0 }: { value: number; decimals?: number; className?: string; delay?: number }) {
  return <MNumberTicker value={value} decimalPlaces={decimals} delay={delay} className={cn('tracking-normal text-inherit', className)} />
}
