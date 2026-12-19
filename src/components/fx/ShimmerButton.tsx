// Magic UI — Shimmer Button (as a link), ember theme
import { cn } from '@/lib/utils'

export function ShimmerButton({ children, className, href }: { children: React.ReactNode; className?: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      style={{ '--spread': '90deg', '--shimmer-color': '#fff3e0', '--radius': '0.75rem', '--speed': '2.6s', '--cut': '0.07em', '--bg': 'linear-gradient(110deg,#ff2d6f,#ff4d1f 45%,#ff9a3d)' } as React.CSSProperties}
      className={cn(
        'group relative z-0 inline-flex h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap border border-white/10 px-5 text-sm font-extrabold tracking-wide text-white [border-radius:var(--radius)] [background:var(--bg)]',
        'transform-gpu shadow-[0_10px_40px_-10px_#ff4d1f] transition-transform duration-300 ease-in-out hover:-translate-y-0.5 active:translate-y-px',
        className,
      )}
    >
      <div className="absolute inset-0 -z-30 overflow-visible blur-[2px] [container-type:size] motion-reduce:hidden">
        <div className="absolute inset-0 aspect-[1] h-[100cqh] animate-shimmer-slide rounded-none [mask:none]">
          <div className="absolute -inset-full w-auto rotate-0 animate-spin-around [background:conic-gradient(from_calc(270deg-(var(--spread)*0.5)),transparent_0,var(--shimmer-color)_var(--spread),transparent_var(--spread))] [translate:0_0]" />
        </div>
      </div>
      <span className="relative flex items-center gap-2">{children}</span>
      <div className="absolute inset-0 size-full rounded-[inherit] shadow-[inset_0_-8px_10px_#ffffff1f] transition-all duration-300 group-hover:shadow-[inset_0_-6px_10px_#ffffff3f] group-active:shadow-[inset_0_-10px_10px_#ffffff3f]" />
      <div className="absolute inset-[var(--cut)] -z-20 [border-radius:var(--radius)] [background:var(--bg)]" />
    </a>
  )
}
