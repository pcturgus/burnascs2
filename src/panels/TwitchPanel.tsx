import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ExternalLink, Eye, Play } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fday, fmt, twDur } from '@/lib/format'
import { CHANNEL, useClips } from '@/lib/data'
import type { Clip, TwitchState } from '@/lib/types'
import { LINKS } from '@/data/content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { Reveal } from '@/components/fx/Reveal'
import { cn } from '@/lib/utils'
import { PanelHeader } from './PanelHeader'

const HOST = typeof location !== 'undefined' ? location.hostname || 'localhost' : 'localhost'

export function TwitchPanel({ tw }: { tw: TwitchState | null }) {
  const { t, lang } = useI18n()
  const clips = useClips()
  const [sort, setSort] = useState('top')
  const [loaded, setLoaded] = useState(false)
  const [clip, setClip] = useState<Clip | null>(null)
  const show = loaded || !!tw?.live
  const list = useMemo(() => {
    const l = (clips || []).slice()
    if (sort === 'latest') l.sort((a, b) => +new Date(b.created) - +new Date(a.created))
    else l.sort((a, b) => b.views - a.views)
    return l.slice(0, 20)
  }, [clips, sort])

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[600px] lg:gap-4">
      <PanelHeader index="06" eyebrow="Twitch" title={t('Live & clips')} accent="#9146ff"
        right={<>
          <Button asChild variant="twitch" size="sm"><a href={LINKS.twitch} target="_blank" rel="noopener">{t('Follow')}</a></Button>
          <Button asChild variant="glass" size="sm"><a href={LINKS.twitch} target="_blank" rel="noopener">{t('Open on Twitch')} <ExternalLink /></a></Button>
        </>}
      />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-4">
        {/* player */}
        <div className="glass relative flex flex-col overflow-hidden rounded-[1.75rem] p-4 lg:col-span-8 lg:min-h-0">
          <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-[#9146ff] opacity-20 blur-[100px]" />
          <div className="relative mb-3 flex flex-wrap items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-[#9146ff] text-white shadow-[0_0_30px_-4px_#9146ff]"><BrandIcon name="twitch" className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                @BurnasCS2
                {tw && (tw.live ? <Badge variant="live"><LiveLottie className="-my-1 -ml-1.5 size-5" />{t('LIVE')}</Badge> : <Badge>{t('OFFLINE')}</Badge>)}
              </div>
              <div className="truncate text-xs text-zinc-400">
                {clip ? `${t('Now playing')}: ${clip.title}` : tw?.live ? [tw.game, tw.viewers != null ? `${fmt(tw.viewers)} ${t('viewers')}` : null, tw.title].filter(Boolean).join(' · ') : t('CS2 streams, clips and highlights')}
              </div>
            </div>
            {clip && <Button variant="glass" size="sm" onClick={() => setClip(null)}><ArrowLeft />{t('Back to stream')}</Button>}
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center lg:[container-type:size]">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_30%,rgba(145,70,255,.35),transparent_65%),linear-gradient(135deg,#1a1230,#0d0a18)] lg:w-[min(100cqw,calc(100cqh*16/9))]">
              {clip ? (
                <iframe key={clip.id} src={`https://clips.twitch.tv/embed?clip=${encodeURIComponent(clip.id)}&parent=${encodeURIComponent(HOST)}&autoplay=true`} allowFullScreen className="absolute inset-0 size-full border-0" title={clip.title} />
              ) : show ? (
                <iframe src={`https://player.twitch.tv/?channel=${CHANNEL}&parent=${encodeURIComponent(HOST)}&muted=true`} allowFullScreen className="absolute inset-0 size-full border-0" title="Twitch stream" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 2.4 }} className="mx-auto mb-4 grid size-16 place-items-center rounded-3xl bg-[#9146ff]/20 text-[#b48bff] ring-1 ring-[#9146ff]/40"><BrandIcon name="twitch" className="size-8" /></motion.div>
                    <div className="font-display text-xl font-bold text-white">{t('Stream')}</div>
                    <div className="mb-4 mt-1 text-xs text-zinc-400">{tw && !tw.live ? `${t('Offline right now')} · ` : ''}twitch.tv/{CHANNEL}</div>
                    <Button variant="twitch" onClick={() => setLoaded(true)}><Play className="fill-current" /> {t('Load stream')}</Button>
                  </div>
                </div>
              )}
              {tw?.live && !clip && <BorderBeam from="#9146ff" to="#ff4d6d" size={320} />}
            </div>
          </div>
        </div>

        {/* clips */}
        <div className="glass flex flex-col rounded-[1.75rem] p-4 lg:col-span-4 lg:min-h-0">
          <div className="mb-3 flex items-center gap-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.12em] text-white">{t('Clips')}</h3>
            {!!clips?.length && <Tabs value={sort} onValueChange={setSort} className="ml-auto"><TabsList><TabsTrigger value="top">{t('Top')}</TabsTrigger><TabsTrigger value="latest">{t('Latest')}</TabsTrigger></TabsList></Tabs>}
          </div>
          {clips === null ? (
            <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white/[0.04]" />)}</div>
          ) : clips.length ? (
            <ScrollArea className="-mx-1 max-h-[60svh] px-1 lg:max-h-none lg:flex-1">
              <div className="space-y-2" data-noswipe>
                <AnimatePresence mode="popLayout">
                  {list.map((c, i) => (
                    <motion.button
                      layout key={c.id} onClick={() => setClip(c)}
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}
                      className={cn('group flex w-full items-center gap-3 rounded-2xl border p-1.5 text-left transition-colors', clip?.id === c.id ? 'border-[#9146ff]/70 bg-[#9146ff]/15' : 'border-transparent hover:bg-white/[0.04]')}
                    >
                      <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-[#14101f]">
                        {c.thumb && <img src={c.thumb} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-110" />}
                        <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 text-[9px] font-bold text-white">{twDur(c.duration)}</span>
                        <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100"><Play className="size-5 fill-white text-white" /></span>
                      </span>
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-xs font-bold text-white">{c.title}</span>
                        <span className="mt-0.5 flex items-center gap-1 text-[10px] text-zinc-400"><Eye className="size-3" />{fmt(c.views || 0)} · {fday(c.created, lang)}</span>
                      </span>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </ScrollArea>
          ) : (
            <a href={`${LINKS.twitch}/clips`} target="_blank" rel="noopener" className="grid flex-1 place-items-center rounded-2xl border border-white/10 bg-black/20 py-10 text-center text-sm font-bold text-[#b48bff] transition hover:border-[#9146ff]/60">{t('Watch clips on Twitch')} →</a>
          )}
          <a href={`${LINKS.twitch}/clips`} target="_blank" rel="noopener" className="mt-3 text-right text-xs font-bold text-[#b48bff] hover:text-white">{t('All clips')} →</a>
        </div>
      </Reveal>
    </div>
  )
}
