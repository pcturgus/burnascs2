// React Bits — Shiny Text
import { cn } from '@/lib/utils'

export function ShinyText({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn('animate-shine bg-clip-text text-transparent', className)}
      style={{ backgroundImage: 'linear-gradient(110deg, rgba(255,255,255,.55) 35%, #fff 50%, rgba(255,255,255,.55) 65%)', backgroundSize: '200% 100%' }}
    >
      {children}
    </span>
  )
}
