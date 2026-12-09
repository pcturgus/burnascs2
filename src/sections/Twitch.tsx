import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ExternalLink, Eye, Play } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fday, fmt, twDur } from '@/lib/format'
import { CHANNEL, useClips } from '@/lib/data'
import type { Clip, TwitchState } from '@/lib/types'
import { LINKS } from '@/data/content'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { Reveal } from '@/components/fx/Reveal'
import { SectionHeading } from './SectionHeading'

const HOST = typeof location !== 'undefined' ? location.hostname || 'localhost' : 'localhost'

function ClipCard({ c, i }: { c: Clip; i: number }) {
  const { t, lang } = useI18n()
  const [play, setPlay] = useState(false)
  return (
    <motion.div
      layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.03 }}
      className="group relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#14101f] transition-colors hover:border-[#9146ff]/60"
    >
      {play ? (
        <>
          <iframe src={`https://clips.twitch.tv/embed?clip=${encodeURIComponent(c.id)}&parent=${encodeURIComponent(HOST)}&autoplay=true`} allowFullScreen className="absolute inset-0 size-full border-0" title={c.title} />
          <a href={c.url} target="_blank" rel="noopener" className="absolute right-2 top-2 z-10 rounded-md bg-black/75 px-2 py-1 text-[10px] font-bold text-white">{t('Open on Twitch')} ↗</a>
        </>
      ) : (
        <button onClick={() => setPlay(true)} className="absolute inset-0 text-left">
          {c.thumb && <img src={c.thumb} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-110" />}
          <span className="absolute left-2 top-2 rounded bg-[#9146ff] px-2 py-0.5 text-[9px] font-extrabold tracking-widest text-white">CLIP</span>
          <span className="absolute right-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">{twDur(c.duration)}</span>
          <span className="absolute left-1/2 top-[42%] grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#9146ff]/90 text-white shadow-[0_0_30px_#9146ff] transition group-hover:scale-110"><Play className="size-5 fill-current" /></span>
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-3 pb-2 pt-8">
            <span className="block truncate text-xs font-bold text-white">{c.title}</span>
            <span className="flex items-center gap-1 text-[10px] text-zinc-300"><Eye className="size-3" /> {fmt(c.views || 0)} {t('views')} · {fday(c.created, lang)}</span>
          </span>
        </button>
      )}
    </motion.div>
  )
}

export function Twitch({ tw }: { tw: TwitchState | null }) {
  const { t } = useI18n()
  const clips = useClips()
  const [sort, setSort] = useState('top')
  const [loaded, setLoaded] = useState(false)
  const show = loaded || !!tw?.live
  const list = useMemo(() => {
    const l = (clips || []).slice()
    if (sort === 'latest') l.sort((a, b) => +new Date(b.created) - +new Date(a.created))
    else l.sort((a, b) => b.views - a.views)
    return l.slice(0, 9)
  }, [clips, sort])

  return (
    <section id="twitch" className="container relative py-24">
      <SectionHeading index="05" eyebrow="Twitch" title={t('Live & clips')} bg="TWITCH" accent="#9146ff" />
      <Reveal className="space-y-4">
        <Card className="overflow-hidden">
          <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-[#9146ff] opacity-20 blur-[100px]" />
          <div className="relative mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="grid size-12 place-items-center rounded-2xl bg-[#9146ff] text-white shadow-[0_0_30px_-4px_#9146ff]"><BrandIcon name="twitch" className="size-6" /></div>
              <div>
                <div className="flex items-center gap-2 font-display text-lg font-bold text-white">
                  @BurnasCS2
                  {tw && (tw.live ? <Badge variant="live"><LiveLottie className="-my-1 -ml-1.5 size-5" />{t('LIVE')}</Badge> : <Badge>{t('OFFLINE')}</Badge>)}
                </div>
                <div className="text-xs text-zinc-400">{t('CS2 streams, clips and highlights')}</div>
                {tw?.live && <div className="mt-0.5 text-xs text-amber-300/90">{[tw.game, tw.viewers != null ? `${fmt(tw.viewers)} ${t('viewers')}` : null, tw.title].filter(Boolean).join(' · ')}</div>}
              </div>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="twitch"><a href={LINKS.twitch} target="_blank" rel="noopener">{t('Follow')}</a></Button>
              <Button asChild variant="glass"><a href={LINKS.twitch} target="_blank" rel="noopener">{t('Open on Twitch')} <ExternalLink /></a></Button>
            </div>
          </div>
          <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_30%,rgba(145,70,255,.35),transparent_65%),linear-gradient(135deg,#1a1230,#0d0a18)]">
            {show ? (
              <iframe src={`https://player.twitch.tv/?channel=${CHANNEL}&parent=${encodeURIComponent(HOST)}&muted=true`} allowFullScreen className="absolute inset-0 size-full border-0" title="Twitch stream" />
            ) : (
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 2.4 }} className="mx-auto mb-4 grid size-20 place-items-center rounded-3xl bg-[#9146ff]/20 text-[#b48bff] ring-1 ring-[#9146ff]/40">
                    <BrandIcon name="twitch" className="size-9" />
                  </motion.div>
                  <div className="font-display text-xl font-bold text-white">{t('Stream')}</div>
                  <div className="mb-5 mt-1 text-xs text-zinc-400">{tw && !tw.live ? `${t('Offline right now')} · ` : ''}twitch.tv/{CHANNEL}</div>
                  <Button variant="twitch" onClick={() => setLoaded(true)}><Play className="fill-current" /> {t('Load stream')}</Button>
                </div>
              </div>
            )}
            {tw?.live && <BorderBeam from="#9146ff" to="#ff4d6d" size={320} />}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h3 className="font-display text-base font-bold uppercase tracking-[0.12em] text-white">{t('Clips')}</h3>
            {!!clips?.length && (
              <Tabs value={sort} onValueChange={setSort}>
                <TabsList><TabsTrigger value="top">{t('Top')}</TabsTrigger><TabsTrigger value="latest">{t('Latest')}</TabsTrigger></TabsList>
              </Tabs>
            )}
            <a href={`${LINKS.twitch}/clips`} target="_blank" rel="noopener" className="ml-auto text-xs font-bold text-[#b48bff] hover:text-white">{t('All clips')} →</a>
          </div>
          {clips === null ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <div key={i} className="aspect-video animate-pulse rounded-2xl bg-white/[0.04]" />)}</div>
          ) : clips.length ? (
            <motion.div layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">{list.map((c, i) => <ClipCard key={c.id} c={c} i={i} />)}</AnimatePresence>
            </motion.div>
          ) : (
            <a href={`${LINKS.twitch}/clips`} target="_blank" rel="noopener" className="block rounded-2xl border border-white/10 bg-black/20 py-10 text-center font-bold text-[#b48bff] transition hover:border-[#9146ff]/60">{t('Watch clips on Twitch')} →</a>
          )}
        </Card>
      </Reveal>
    </section>
  )
}
