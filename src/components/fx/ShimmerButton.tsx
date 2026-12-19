// Magic UI — Shimmer Button (as a link), ember theme
import { cn } from '@/lib/utils'

export function ShimmerButton({ children, className, href }: { children: React.ReactNode; className?: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      style={{ '--spread': '90deg', '--shimmer-color': '#ffffff', '--radius': '0.375rem', '--speed': '2.6s', '--cut': '0.07em', '--bg': 'linear-gradient(110deg,#a8721d,#e0a23a 50%,#f2c46e)' } as React.CSSProperties}
      className={cn(
        'group relative z-0 inline-flex h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden whitespace-nowrap border border-white/10 px-5 font-display text-[15px] font-bold uppercase tracking-wide text-[#1a1206] [border-radius:var(--radius)] [background:var(--bg)]',
        'transform-gpu shadow-[0_10px_36px_-12px_#e0a23a] transition-transform duration-300 ease-in-out hover:-translate-y-0.5 active:translate-y-px',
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
