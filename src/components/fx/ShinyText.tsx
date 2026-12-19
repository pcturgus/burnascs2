// Magic UI — Animated Shiny Text
import { AnimatedShinyText } from '@/components/magicui/animated-shiny-text'
import { cn } from '@/lib/utils'

export function ShinyText({ children, className }: { children: React.ReactNode; className?: string }) {
  return <AnimatedShinyText shimmerWidth={140} className={cn('mx-0 max-w-none text-zinc-400 [--shiny-color:#fff]', className)}>{children}</AnimatedShinyText>
}
