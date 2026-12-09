import { useState } from 'react'
import { motion } from 'motion/react'
import { ExternalLink, Play } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { LINKS, YT } from '@/data/content'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { TiltCard } from '@/components/fx/TiltCard'
import { Reveal } from '@/components/fx/Reveal'
import { SectionHeading } from './SectionHeading'

function YtCard({ v }: { v: (typeof YT)[number] }) {
  const { t } = useI18n()
  const [play, setPlay] = useState(false)
  return (
    <TiltCard max={6} className="group aspect-video overflow-hidden rounded-2xl border border-white/10 transition-colors hover:border-[#ff0033]/60">
      {play ? (
        <>
          <iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0`} allow="autoplay; fullscreen" allowFullScreen className="absolute inset-0 size-full border-0" title={v.t} />
          <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}`} target="_blank" rel="noopener" className="absolute right-2 top-2 z-10 rounded-md bg-black/75 px-2 py-1 text-[10px] font-bold text-white">{t('Open on YouTube')} ↗</a>
        </>
      ) : (
        <button onClick={() => setPlay(true)} className="absolute inset-0 text-left">
          <img src={v.th} alt={v.t} loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110" />
          <span className="absolute left-2 top-2 rounded bg-[#ff0033] px-2 py-0.5 text-[9px] font-extrabold tracking-widest text-white">YOUTUBE</span>
          <span className="absolute left-1/2 top-[44%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ff0033]/90 text-white shadow-[0_0_40px_#ff0033] transition group-hover:scale-110"><Play className="size-6 fill-current" /></span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-2 pt-8 text-sm font-bold text-white">{v.t}</span>
        </button>
      )}
    </TiltCard>
  )
}

export function YouTube() {
  const { t } = useI18n()
  return (
    <section id="youtube" className="container relative py-24">
      <SectionHeading index="06" eyebrow="YouTube" title={t('Montages & highlights')} bg="YOUTUBE" accent="#ff0033" />
      <Reveal>
        <Card className="overflow-hidden">
          <div className="pointer-events-none absolute -left-32 -top-32 size-96 rounded-full bg-[#ff0033] opacity-15 blur-[100px]" />
          <div className="relative mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-2xl bg-[#ff0033] text-white shadow-[0_0_30px_-4px_#ff0033]"><BrandIcon name="youtube" className="size-6" /></div>
              <div><div className="font-display text-lg font-bold text-white">@BurnasCS2</div><div className="text-xs text-zinc-400">{t('CS2 clips and montages')}</div></div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="youtube"><a href={`${LINKS.youtube}?sub_confirmation=1`} target="_blank" rel="noopener">{t('Subscribe')}</a></Button>
              <Button asChild variant="glass"><a href={LINKS.youtube} target="_blank" rel="noopener">{t('Open on YouTube')} <ExternalLink /></a></Button>
            </div>
          </div>
          <motion.div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{YT.map((v) => <YtCard key={v.id} v={v} />)}</motion.div>
          <div className="mt-4 text-right"><a href={`${LINKS.youtube}/videos`} target="_blank" rel="noopener" className="text-xs font-bold text-red-400 hover:text-white">{t('All videos')} →</a></div>
        </Card>
      </Reveal>
    </section>
  )
}
