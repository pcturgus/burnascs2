import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, ExternalLink, Play } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { LINKS, YT } from '@/data/content'
import { Button } from '@/components/ui/button'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { Meteors } from '@/components/fx/Meteors'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { Reveal } from '@/components/fx/Reveal'
import { cn } from '@/lib/utils'
import { PanelHeader } from './PanelHeader'

export function YouTubePanel() {
  const { t } = useI18n()
  const [sel, setSel] = useState(0)
  const [play, setPlay] = useState(false)
  const v = YT[sel]
  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[600px] lg:gap-4">
      <PanelHeader index="07" eyebrow="YouTube" title={t('Montages & highlights')} accent="#ff0033"
        right={<>
          <Button asChild variant="youtube" size="sm"><a href={`${LINKS.youtube}?sub_confirmation=1`} target="_blank" rel="noopener">{t('Subscribe')}</a></Button>
          <Button asChild variant="glass" size="sm"><a href={LINKS.youtube} target="_blank" rel="noopener">{t('Open on YouTube')} <ExternalLink /></a></Button>
        </>}
      />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-4">
        <div className="glass relative flex flex-col overflow-hidden rounded-[1.75rem] p-4 lg:col-span-8 lg:min-h-0">
          <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-[#ff0033] opacity-15 blur-[100px]" />
          <div className="relative flex min-h-0 flex-1 items-center justify-center lg:[container-type:size]">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 lg:w-[min(100cqw,calc(100cqh*16/9))]">
              <AnimatePresence mode="wait">
                {play ? (
                  <iframe key={'p' + v.id} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0`} allow="autoplay; fullscreen" allowFullScreen className="absolute inset-0 size-full border-0" title={v.t} />
                ) : (
                  <motion.button key={v.id} onClick={() => setPlay(true)} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="group absolute inset-0">
                    <img src={v.th} alt={v.t} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ff0033] text-white shadow-[0_0_50px_#ff0033] transition group-hover:scale-110"><Play className="size-7 fill-current" /></span>
                    <span className="absolute bottom-4 left-4 font-display text-2xl font-bold text-white">{v.t}</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-4 lg:min-h-0 lg:gap-4">
          <div className="glass flex flex-col gap-2 rounded-[1.75rem] p-3 lg:min-h-0 lg:flex-1">
            <div className="flex items-center gap-2 px-2 pt-1">
              <BrandIcon name="youtube" className="size-4 text-[#ff0033]" />
              <span className="eyebrow !text-zinc-300">{t('Videos')}</span>
              <a href={`${LINKS.youtube}/videos`} target="_blank" rel="noopener" className="ml-auto text-[11px] font-bold text-red-400 hover:text-white">{t('All videos')} →</a>
            </div>
            {YT.map((x, k) => (
              <button key={x.id} onClick={() => { setSel(k); setPlay(false) }} className={cn('relative flex items-center gap-3 rounded-2xl p-1.5 text-left transition-colors', sel === k ? '' : 'hover:bg-white/[0.04]')}>
                {sel === k && <motion.span layoutId="yt-pill" className="absolute inset-0 rounded-2xl bg-[#ff0033]/12 ring-1 ring-[#ff0033]/50" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                <img src={x.th} alt="" className="relative aspect-video w-32 rounded-xl object-cover" />
                <span className="relative text-sm font-bold text-white">{x.t}</span>
              </button>
            ))}
          </div>

          <a href={LINKS.streameriai} target="_blank" rel="noopener sponsored" className="group glass relative flex shrink-0 items-center gap-4 overflow-hidden rounded-[1.75rem] p-4">
            <Meteors number={10} />
            <BorderBeam from="#a855f7" to="#ec4899" size={200} duration={10} />
            <img src="/img/streameriai.webp" alt="Streameriai.Lt" className="relative size-14 rounded-full shadow-[0_0_30px_-6px_#a855f7] transition-transform duration-500 group-hover:rotate-6" />
            <div className="relative min-w-0 flex-1">
              <div className="flex items-center gap-2"><span className="font-display text-base font-bold text-white">Streameriai.Lt</span><span className="rounded-full border border-white/10 px-1.5 text-[8px] font-bold uppercase tracking-widest text-zinc-500">{t('Ad')}</span></div>
              <p className="line-clamp-2 text-[11px] text-zinc-400">{t('One platform connecting Twitch, Kick and YouTube creators in Lithuania. Real-time analytics, rankings and community.')}</p>
            </div>
            <ArrowUpRight className="relative size-5 shrink-0 text-purple-300 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        </div>
      </Reveal>
    </div>
  )
}
