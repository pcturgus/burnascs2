// Magic UI — Shimmer Button
import { cn } from '@/lib/utils'

export function ShimmerButton({ children, className, href }: { children: React.ReactNode; className?: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={cn(
        'group relative inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-xl px-5 text-sm font-extrabold tracking-wide text-white',
        'bg-[linear-gradient(110deg,#ff2d6f,#ff4d1f_45%,#ff9a3d)] shadow-[0_10px_40px_-10px_#ff4d1f] transition-transform hover:-translate-y-0.5 active:scale-[.97]',
        className,
      )}
    >
      <span className="absolute inset-0 -translate-x-full bg-[linear-gradient(100deg,transparent_20%,rgba(255,255,255,.55)_50%,transparent_80%)] transition-transform duration-[900ms] ease-out group-hover:translate-x-full" />
      <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_-6px_12px_rgba(255,255,255,.18),inset_0_1px_0_rgba(255,255,255,.35)]" />
      <span className="relative flex items-center gap-2">{children}</span>
    </a>
  )
}
