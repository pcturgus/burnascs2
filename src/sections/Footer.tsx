import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { LINKS } from '@/data/content'
import { Meteors } from '@/components/fx/Meteors'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { BrandIcon } from '@/components/fx/BrandIcon'

export function Footer() {
  const { t } = useI18n()
  return (
    <footer className="container relative pb-32 pt-8 lg:pb-12">
      <a href={LINKS.streameriai} target="_blank" rel="noopener sponsored" className="group glass relative flex flex-col items-center gap-5 overflow-hidden rounded-[2rem] p-6 text-center sm:flex-row sm:text-left">
        <Meteors number={16} />
        <BorderBeam from="#a855f7" to="#ec4899" size={260} duration={10} />
        <span className="absolute left-4 top-4 rounded-full border border-white/10 bg-black/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest text-zinc-400">{t('Ad')}</span>
        <img src="/img/streameriai.webp" alt="Streameriai.Lt" className="relative size-24 rounded-full shadow-[0_0_40px_-6px_#a855f7] transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105" />
        <div className="relative flex-1">
          <div className="font-display text-2xl font-bold text-white">Streameriai.Lt</div>
          <p className="mt-1 max-w-xl text-sm text-zinc-400">{t('One platform connecting Twitch, Kick and YouTube creators in Lithuania. Real-time analytics, rankings and community.')}</p>
        </div>
        <span className="relative inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-sm font-bold text-white">{t('Visit')} <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
      </a>

      <div className="relative mt-16 overflow-hidden">
        <div className="text-outline select-none text-center font-display text-[clamp(5rem,22vw,18rem)] font-bold uppercase leading-[0.8]" aria-hidden>Burnas</div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} Burnas</span>
          <div className="flex items-center gap-4">
            <a href={LINKS.twitch} target="_blank" rel="noopener" className="hover:text-[#9146ff]"><BrandIcon name="twitch" /></a>
            <a href={LINKS.youtube} target="_blank" rel="noopener" className="hover:text-[#ff0033]"><BrandIcon name="youtube" /></a>
            <a href={LINKS.steam} target="_blank" rel="noopener" className="hover:text-white"><BrandIcon name="steam" /></a>
            <a href={LINKS.x} target="_blank" rel="noopener" className="hover:text-white"><BrandIcon name="x" /></a>
            <a href={LINKS.discord} target="_blank" rel="noopener" className="hover:text-[#5865f2]"><BrandIcon name="discord" /></a>
          </div>
        </div>
      </div>
    </footer>
  )
}
