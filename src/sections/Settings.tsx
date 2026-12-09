import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { Check, ChevronDown, Copy, Crosshair as CrosshairIcon, Monitor, Mouse, ScanEye, SlidersHorizontal } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { CROSSHAIR_CODE, CROSSHAIR_MAIN, CROSSHAIR_MORE, MOUSE, VIDEO, VIDEO_ADV, VIEWMODEL } from '@/data/content'
import { Card, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { Reveal } from '@/components/fx/Reveal'
import { SectionHeading } from './SectionHeading'

function KV({ rows }: { rows: string[][] }) {
  const { t } = useI18n()
  return (
    <div className="grid grid-cols-2 gap-2">
      {rows.map(([k, v]) => (
        <div key={k} className="tile flex items-center justify-between gap-2 !py-2.5">
          <span className="text-xs text-zinc-400">{t(k)}</span>
          <b className="font-display text-base text-white">{t(v)}</b>
        </div>
      ))}
    </div>
  )
}

function CrosshairSvg({ size = 140 }: { size?: number }) {
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} className="drop-shadow-[0_0_6px_rgba(0,255,212,.45)]">
      <g stroke="#000" strokeWidth="8"><path d="M70 48V33M70 92V107M48 70H33M92 70H107" /></g>
      <g stroke="#00ffd4" strokeWidth="5"><path d="M70 48V33M70 92V107M48 70H33M92 70H107" /></g>
    </svg>
  )
}

function CrosshairPreview() {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 500, damping: 40 })
  const y = useSpring(useMotionValue(0), { stiffness: 500, damping: 40 })
  const [bg, setBg] = useState(0)
  const BGS = ['/img/yt/1.webp', '/img/yt/2.webp', '/img/yt/3.webp']
  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const r = ref.current!.getBoundingClientRect()
        x.set(e.clientX - r.left - r.width / 2)
        y.set(e.clientY - r.top - r.height / 2)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
      onClick={() => setBg((b) => (b + 1) % BGS.length)}
      className="group relative aspect-[4/3] cursor-none overflow-hidden rounded-2xl border border-white/10"
    >
      <AnimatePresence mode="popLayout">
        <motion.img key={bg} src={BGS[bg]} alt="" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0 size-full object-cover" />
      </AnimatePresence>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,.65))]" />
      <motion.div style={{ x, y }} className="absolute left-1/2 top-1/2 -ml-[35px] -mt-[35px]">
        <CrosshairSvg size={70} />
      </motion.div>
      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 backdrop-blur">1280×960 · 4:3</span>
    </div>
  )
}

export function Settings() {
  const { t } = useI18n()
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const [more, setMore] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CROSSHAIR_CODE)
      setCopied(true)
      toast(t('Crosshair code copied to clipboard!'))
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast(t('Unable to copy'))
    }
  }

  return (
    <section id="settings" className="container relative py-24">
      <SectionHeading index="03" eyebrow={t('CS2 Settings')} title={t('Copy my config')} bg="CONFIG" accent="#00ffd4" />

      <Reveal className="grid gap-4 lg:grid-cols-12">
        {/* Crosshair — hero card */}
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-12" color="rgba(0,255,212,.10)">
          <BorderBeam from="#00ffd4" to="#0ea5e9" size={300} duration={12} />
          <CardTitle icon={<CrosshairIcon />} right={<Badge className="border-[#00ffd4]/30 bg-[#00ffd4]/10 text-[#00ffd4]">Cyan · 0 255 212</Badge>}>{t('Crosshair')}</CardTitle>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
            <CrosshairPreview />
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CROSSHAIR_MAIN.map(([k, v]) => (
                  <div key={k} className="tile"><div className="eyebrow">{t(k)}</div><div className="mt-0.5 font-display text-lg font-bold text-white">{t(v)}</div></div>
                ))}
              </div>
              <AnimatePresence initial={false}>
                {more && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {CROSSHAIR_MORE.map(([k, v]) => (
                        <div key={k} className="tile !py-2"><div className="eyebrow !normal-case !tracking-normal">{t(k)}</div><div className="text-sm font-bold text-white">{t(v)}</div></div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <button onClick={() => setMore((m) => !m)} className="inline-flex items-center gap-1 self-start text-xs font-semibold text-zinc-400 hover:text-white">
                <motion.span animate={{ rotate: more ? 180 : 0 }}><ChevronDown className="size-3.5" /></motion.span>
                {t(more ? 'Hide settings' : 'Show all settings')}
              </button>
              <div className="flex flex-col gap-2 sm:flex-row">
                <code className="flex-1 truncate rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-[13px] text-[#00ffd4]">{CROSSHAIR_CODE}</code>
                <Button onClick={copy} size="lg" className="bg-[#00ffd4] text-black shadow-[#00ffd4]/50 hover:bg-[#5fffe4]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={String(copied)} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="flex items-center gap-2">
                      {copied ? <Check /> : <Copy />} {t(copied ? 'Copied' : 'Copy Code')}
                    </motion.span>
                  </AnimatePresence>
                </Button>
              </div>
            </div>
          </div>
        </SpotlightCard>

        {/* Mouse */}
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-7">
          <CardTitle icon={<Mouse />}>{t('Mouse')}</CardTitle>
          <div className="mb-4 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-pink-500/10 to-transparent p-3">
            <motion.img src="/img/gear/mouse.webp" alt={MOUSE.name} className="h-16 w-auto drop-shadow-[0_8px_20px_rgba(236,72,153,.4)]" whileHover={{ rotate: -8, scale: 1.08 }} />
            <div><div className="font-bold text-white">{MOUSE.name}</div><div className="eyebrow">Logitech G</div></div>
          </div>
          <KV rows={MOUSE.rows} />
        </SpotlightCard>

        {/* Viewmodel */}
        <SpotlightCard className="p-5 sm:p-6 lg:col-span-5">
          <CardTitle icon={<ScanEye />}>{t('Viewmodel')}</CardTitle>
          <KV rows={VIEWMODEL} />
          <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/40 p-3 font-mono text-[11px] leading-relaxed text-zinc-400">
            viewmodel_fov 68; viewmodel_offset_x 2.5; viewmodel_offset_y 2; viewmodel_offset_z -1.5; viewmodel_presetpos 0
          </div>
        </SpotlightCard>

        {/* Video */}
        <Card className="lg:col-span-12">
          <CardTitle icon={<Monitor />}>{t('Video Settings')}</CardTitle>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {VIDEO.map(([k, v]) => (
              <div key={k} className="tile"><div className="eyebrow">{t(k)}</div><div className="mt-0.5 font-display text-lg font-bold text-white">{t(v)}</div></div>
            ))}
          </div>
          <div className="mb-3 mt-6 flex items-center gap-2"><SlidersHorizontal className="size-4 text-zinc-500" /><span className="eyebrow !text-zinc-300">{t('Advanced Video')}</span></div>
          <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {VIDEO_ADV.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 border-b border-white/[0.05] py-2.5 text-sm">
                <span className="text-zinc-400">{k}</span>
                <b className={v === 'Enabled' ? 'text-emerald-400' : v.startsWith('Disabled') ? 'text-zinc-500' : 'text-white'}>{v === 'Enabled' || v === 'Disabled' ? t(v) : v}</b>
              </div>
            ))}
          </div>
        </Card>
      </Reveal>
    </section>
  )
}
