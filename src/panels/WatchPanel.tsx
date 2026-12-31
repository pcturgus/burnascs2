// Watch: Twitch live stream + clips and YouTube videos in one place (one player, two lists).
import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowUpRight, ExternalLink, Eye, Play } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fday, fmt, twDur } from '@/lib/format'
import { CHANNEL, useClips, useYouTube } from '@/lib/data'
import type { Clip, LiveState } from '@/lib/types'
import { LINKS, YT } from '@/data/content'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { Meteors } from '@/components/fx/Meteors'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { Reveal } from '@/components/fx/Reveal'
import { cn } from '@/lib/utils'
import { PanelHeader } from './PanelHeader'

const HOST = typeof location !== 'undefined' ? location.hostname || 'localhost' : 'localhost'

type Src = { kind: 'stream' } | { kind: 'clip'; clip: Clip } | { kind: 'yt'; i: number }

export function WatchPanel({ tw, initialList = 'clips' }: { tw: LiveState | null; initialList?: 'clips' | 'yt' }) {
  const { t, lang } = useI18n()
  const clips = useClips()
  const videos = useYouTube(YT)
  const [listTab, setListTab] = useState<'clips' | 'yt'>(initialList)
  const [sort, setSort] = useState('top')
  const [loaded, setLoaded] = useState(false)
  const [src, setSrc] = useState<Src>(initialList === 'yt' ? { kind: 'yt', i: 0 } : { kind: 'stream' })
  const [ytPlay, setYtPlay] = useState(false)
  const [pick, setPick] = useState<'twitch' | 'youtube' | null>(null)
  // which platform the stream player shows: the user's pick, else wherever Burnas is live (Twitch if both / neither)
  const plat = pick ?? (tw?.platform === 'youtube' ? 'youtube' : 'twitch')
  const platLive = plat === 'youtube' ? !!tw?.ytLive : !!tw?.twitchLive
  const show = loaded || !!tw?.twitchLive
  const list = useMemo(() => {
    const l = (clips || []).slice()
    if (sort === 'latest') l.sort((a, b) => +new Date(b.created) - +new Date(a.created))
    else l.sort((a, b) => b.views - a.views)
    return l.slice(0, 20)
  }, [clips, sort])
  const yt = src.kind === 'yt' ? videos[src.i] || videos[0] : null
  const isYt = src.kind === 'yt' || (src.kind === 'stream' && plat === 'youtube')
  const accent = isYt ? '#ff0033' : '#9146ff'

  const status = src.kind === 'clip'
    ? `${t('Now playing')}: ${src.clip.title}`
    : yt ? yt.t
    : platLive && tw ? [tw.platform === plat ? tw.game : null, tw.platform === plat && tw.viewers != null ? `${fmt(tw.viewers)} ${t('viewers')}` : null, tw.platform === plat ? tw.title : null].filter(Boolean).join(' · ') || t('LIVE') : t('CS2 streams, clips and highlights')

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[600px] lg:gap-4">
      <PanelHeader index="06" eyebrow="Watch" title={t('Live, clips & videos')} accent="#9146ff"
        right={<>
          <Button asChild variant="twitch" size="sm"><a href={LINKS.twitch} target="_blank" rel="noopener"><BrandIcon name="twitch" />{t('Follow')}</a></Button>
          <Button asChild variant="youtube" size="sm"><a href={`${LINKS.youtube}?sub_confirmation=1`} target="_blank" rel="noopener"><BrandIcon name="youtube" />{t('Subscribe')}</a></Button>
        </>}
      />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-4">
        {/* player */}
        <div className="glass relative flex flex-col overflow-hidden rounded-lg p-4 lg:col-span-8 lg:min-h-0">
          <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full opacity-20 blur-[100px] transition-colors duration-700" style={{ background: accent }} />
          <div className="relative mb-3 flex flex-wrap items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl text-white transition-colors" style={{ background: accent, boxShadow: `0 0 30px -4px ${accent}` }}><BrandIcon name={isYt ? 'youtube' : 'twitch'} className="size-5" /></div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 font-display text-base font-bold text-white">
                @BurnasCS2
                {src.kind === 'stream' && tw && (platLive ? <Badge variant="live"><LiveLottie className="-my-1 -ml-1.5 size-5" />{t('LIVE')}</Badge> : <Badge>{t('OFFLINE')}</Badge>)}
              </div>
              <div className="truncate text-xs text-zinc-400">{status}</div>
            </div>
            {src.kind === 'stream' && (
              <div className="flex gap-1 rounded-md bg-black/30 p-1" role="group" aria-label={t('Stream platform')}>
                {(['twitch', 'youtube'] as const).map((p) => {
                  const on = plat === p, isLive = p === 'youtube' ? tw?.ytLive : tw?.twitchLive
                  return (
                    <button key={p} onClick={() => setPick(p)} aria-pressed={on}
                      className={cn('inline-flex h-8 items-center gap-1.5 rounded px-2.5 font-display text-[13px] font-semibold uppercase transition', on ? (p === 'youtube' ? 'bg-[#ff0033] text-white' : 'bg-[#9146ff] text-white') : 'text-slate-300 hover:text-white')}>
                      <BrandIcon name={p} className="size-3.5" />{p === 'youtube' ? 'YouTube' : 'Twitch'}
                      {isLive && <span className="size-1.5 rounded-full bg-red-400 shadow-[0_0_6px_#f87171]" />}
                    </button>
                  )
                })}
              </div>
            )}
            {src.kind !== 'stream' && <Button variant="glass" size="sm" onClick={() => { setSrc({ kind: 'stream' }); setYtPlay(false) }}><ArrowLeft />{t('Back to stream')}</Button>}
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center lg:[container-type:size]">
            <div className="relative aspect-video w-full overflow-hidden rounded-md border border-white/10 bg-[radial-gradient(ellipse_at_50%_30%,rgba(145,70,255,.35),transparent_65%),linear-gradient(135deg,#1a1230,#0d0a18)] lg:w-[min(100cqw,calc(100cqh*16/9))]">
              {src.kind === 'clip' ? (
                <iframe key={src.clip.id} src={`https://clips.twitch.tv/embed?clip=${encodeURIComponent(src.clip.id)}&parent=${encodeURIComponent(HOST)}&autoplay=true`} allowFullScreen className="absolute inset-0 size-full border-0" title={src.clip.title} />
              ) : yt ? (
                <AnimatePresence mode="wait">
                  {ytPlay ? (
                    <iframe key={'p' + yt.id} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt.id)}?autoplay=1&rel=0`} allow="autoplay; fullscreen" allowFullScreen className="absolute inset-0 size-full border-0" title={yt.t} />
                  ) : (
                    <motion.button key={yt.id} onClick={() => setYtPlay(true)} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="group absolute inset-0">
                      <img src={yt.th} alt={yt.t} className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#ff0033] text-white shadow-[0_0_50px_#ff0033] transition group-hover:scale-110"><Play className="size-7 fill-current" /></span>
                      <span className="absolute bottom-4 left-4 font-display text-2xl font-bold text-white">{yt.t}</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              ) : plat === 'youtube' ? (
                tw?.ytLive && tw.ytId ? (
                  <iframe key={'live' + tw.ytId} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(tw.ytId)}?autoplay=1&mute=1&rel=0`} allow="autoplay; fullscreen" allowFullScreen className="absolute inset-0 size-full border-0" title="YouTube live" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,0,51,.28),transparent_65%),linear-gradient(135deg,#200a10,#0d0a0c)] text-center">
                    <div>
                      <div className="mx-auto mb-4 grid size-16 place-items-center rounded-lg bg-[#ff0033]/20 text-[#ff4d6d] ring-1 ring-[#ff0033]/40"><BrandIcon name="youtube" className="size-8" /></div>
                      <div className="font-display text-xl font-bold text-white">{t('YouTube live')}</div>
                      <div className="mb-4 mt-1 text-xs text-zinc-400">{t('Offline right now')} · youtube.com/@BurnasCS2</div>
                      <Button asChild variant="youtube"><a href={`${LINKS.youtube}/streams`} target="_blank" rel="noopener">{t('Past streams')} <ExternalLink /></a></Button>
                    </div>
                  </div>
                )
              ) : show ? (
                <iframe src={`https://player.twitch.tv/?channel=${CHANNEL}&parent=${encodeURIComponent(HOST)}&muted=true`} allowFullScreen className="absolute inset-0 size-full border-0" title="Twitch stream" />
              ) : (
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ repeat: Infinity, duration: 2.4 }} className="mx-auto mb-4 grid size-16 place-items-center rounded-lg bg-[#9146ff]/20 text-[#b48bff] ring-1 ring-[#9146ff]/40"><BrandIcon name="twitch" className="size-8" /></motion.div>
                    <div className="font-display text-xl font-bold text-white">{t('Stream')}</div>
                    <div className="mb-4 mt-1 text-xs text-zinc-400">{tw && !tw.live ? `${t('Offline right now')} · ` : ''}twitch.tv/{CHANNEL}</div>
                    <Button variant="twitch" onClick={() => setLoaded(true)}><Play className="fill-current" /> {t('Load stream')}</Button>
                  </div>
                </div>
              )}
              {platLive && src.kind === 'stream' && (plat === 'twitch' ? show : !!tw?.ytId) && <BorderBeam from={plat === 'youtube' ? '#ff0033' : '#9146ff'} to="#ff4d6d" size={320} />}
            </div>
          </div>
        </div>

        {/* lists */}
        <div className="flex flex-col gap-3 lg:col-span-4 lg:min-h-0 lg:gap-4">
          <div className="glass flex flex-col rounded-lg p-4 lg:min-h-0 lg:flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Tabs value={listTab} onValueChange={(v) => setListTab(v as 'clips' | 'yt')}>
                <TabsList>
                  <TabsTrigger value="clips"><BrandIcon name="twitch" className="mr-1.5 inline size-3.5 text-[#a970ff]" />{t('Clips')}</TabsTrigger>
                  <TabsTrigger value="yt"><BrandIcon name="youtube" className="mr-1.5 inline size-3.5 text-[#ff0033]" />YouTube</TabsTrigger>
                </TabsList>
              </Tabs>
              {listTab === 'clips' && !!clips?.length && (
                <Tabs value={sort} onValueChange={setSort} className="ml-auto"><TabsList><TabsTrigger value="top">{t('Top')}</TabsTrigger><TabsTrigger value="latest">{t('Latest')}</TabsTrigger></TabsList></Tabs>
              )}
            </div>

            {listTab === 'yt' ? (
              <div className="flex flex-col gap-2 lg:min-h-0 lg:flex-1">
                <ScrollArea className="-mx-1 max-h-[60svh] px-1 lg:max-h-none lg:flex-1"><div className="space-y-2" data-noswipe>
                {videos.map((x, k) => {
                  const on = src.kind === 'yt' && src.i === k
                  return (
                    <button key={x.id} onClick={() => { setSrc({ kind: 'yt', i: k }); setYtPlay(false) }} className={cn('relative flex items-center gap-3 rounded-md p-1.5 text-left transition-colors', on ? 'bg-[#ff0033]/12 ring-1 ring-[#ff0033]/50' : 'hover:bg-white/[0.04]')}>
                      <img src={x.th} alt="" loading="lazy" className="aspect-video w-32 shrink-0 rounded-xl object-cover" />
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-xs font-bold text-white">{x.t}</span>
                        {x.published && <span className="mt-0.5 flex items-center gap-1 text-[10px] text-zinc-400">{x.views ? <><Eye className="size-3" />{fmt(x.views)} · </> : null}{fday(x.published, lang)}</span>}
                      </span>
                    </button>
                  )
                })}
                </div></ScrollArea>
                <a href={`${LINKS.youtube}/videos`} target="_blank" rel="noopener" className="mt-1 text-right text-xs font-bold text-red-400 hover:text-white">{t('All videos')} →</a>
              </div>
            ) : clips === null ? (
              <div className="space-y-2">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-md bg-white/[0.04]" />)}</div>
            ) : clips.length ? (
              <>
                <ScrollArea className="-mx-1 max-h-[60svh] px-1 lg:max-h-none lg:flex-1">
                  <div className="space-y-2" data-noswipe>
                    <AnimatePresence mode="popLayout">
                      {list.map((c, i) => (
                        <motion.button
                          layout key={c.id} onClick={() => setSrc({ kind: 'clip', clip: c })}
                          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}
                          className={cn('group flex w-full items-center gap-3 rounded-md border p-1.5 text-left transition-colors', src.kind === 'clip' && src.clip.id === c.id ? 'border-[#9146ff]/70 bg-[#9146ff]/15' : 'border-transparent hover:bg-white/[0.04]')}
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
                <a href={`${LINKS.twitch}/clips`} target="_blank" rel="noopener" className="mt-3 text-right text-xs font-bold text-[#b48bff] hover:text-white">{t('All clips')} →</a>
              </>
            ) : (
              <a href={`${LINKS.twitch}/clips`} target="_blank" rel="noopener" className="grid flex-1 place-items-center rounded-md border border-white/10 bg-black/20 py-10 text-center text-sm font-bold text-[#b48bff] transition hover:border-[#9146ff]/60">{t('Watch clips on Twitch')} <ExternalLink className="ml-1 inline size-3.5" /></a>
            )}
          </div>

          <a href={LINKS.streameriai} target="_blank" rel="noopener sponsored" className="group glass relative flex shrink-0 items-center gap-4 overflow-hidden rounded-lg p-4">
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
