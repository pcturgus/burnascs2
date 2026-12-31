import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { Check, Copy, Crosshair as CrosshairIcon, Monitor, Mouse, ScanEye, SlidersHorizontal } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { CROSSHAIR_CODE, CROSSHAIR_MAIN, CROSSHAIR_MORE, MOUSE, VIDEO, VIDEO_ADV, VIEWMODEL } from '@/data/content'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { Reveal } from '@/components/fx/Reveal'
import { PanelHeader } from './PanelHeader'

export function CrosshairSvg({ size = 140 }: { size?: number }) {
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
      onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = ref.current!.getBoundingClientRect(); x.set(e.clientX - r.left - r.width / 2); y.set(e.clientY - r.top - r.height / 2) }}
      onPointerLeave={() => { x.set(0); y.set(0) }}
      onClick={() => setBg((b) => (b + 1) % BGS.length)}
      className="relative aspect-[4/3] w-full cursor-none overflow-hidden rounded-md border border-white/10 lg:aspect-auto lg:h-full"
    >
      <AnimatePresence mode="popLayout">
        <motion.img key={bg} src={BGS[bg]} alt="" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0 size-full object-cover" />
      </AnimatePresence>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,.65))]" />
      <motion.div style={{ x, y }} className="absolute left-1/2 top-1/2 -ml-[35px] -mt-[35px]"><CrosshairSvg size={70} /></motion.div>
      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-zinc-300 backdrop-blur">1280×960 · 4:3</span>
    </div>
  )
}

function Tiles({ rows, cols = 'grid-cols-3' }: { rows: string[][]; cols?: string }) {
  const { t } = useI18n()
  return (
    <div className={`grid gap-2 ${cols}`}>
      {rows.map(([k, v]) => (
        <div key={k} className="tile !px-3 !py-2"><div className="eyebrow truncate">{t(k)}</div><div className="mt-0.5 font-display text-lg font-bold text-white">{t(v)}</div></div>
      ))}
    </div>
  )
}

const row = (k: string) => MOUSE.rows.find((r) => r[0] === k)?.[1] || ''
const MOUSE_DPI = row('DPI'), MOUSE_SENS = row('Sensitivity')
const EDPI = Math.round(parseFloat(MOUSE_DPI) * parseFloat(MOUSE_SENS)) || 0
const MOUSE_ROWS = [...MOUSE.rows.slice(0, 2), ['eDPI', String(EDPI)], ...MOUSE.rows.slice(2)]

export function SettingsPanel() {
  const { t } = useI18n()
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(CROSSHAIR_CODE); setCopied(true); toast(t('Crosshair code copied to clipboard!')); setTimeout(() => setCopied(false), 1800) }
    catch { toast(t('Unable to copy')) }
  }

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[640px] lg:gap-4">
      <PanelHeader index="04" eyebrow="Config" title={t('Copy my config')} accent="#00ffd4" />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:grid-rows-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-4">
        {/* Crosshair */}
        <SpotlightCard className="flex flex-col p-5 lg:col-span-7" color="rgba(0,255,212,.10)">
          <BorderBeam from="#00ffd4" to="#0ea5e9" size={280} duration={12} />
          <CardTitle className="mb-3" icon={<CrosshairIcon />} right={<Badge className="border-[#00ffd4]/30 bg-[#00ffd4]/10 text-[#00ffd4]">0 · 255 · 212</Badge>}>{t('Crosshair')}</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2 lg:min-h-0 lg:flex-1">
            <CrosshairPreview />
            <div className="flex flex-col gap-2">
              <Tiles rows={CROSSHAIR_MAIN} cols="grid-cols-2" />
              <Dialog
                title={t('All crosshair settings')}
                trigger={<button className="mt-auto inline-flex items-center gap-1.5 self-start pt-1 text-xs font-semibold text-zinc-400 hover:text-white"><SlidersHorizontal className="size-3.5" />{t('Show all settings')}</button>}
              >
                <Tiles rows={[...CROSSHAIR_MAIN, ...CROSSHAIR_MORE]} cols="grid-cols-2 sm:grid-cols-3" />
              </Dialog>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <code className="flex-1 truncate rounded-xl border border-white/10 bg-black/50 px-4 py-3 font-mono text-[13px] text-[#00ffd4]">{CROSSHAIR_CODE}</code>
            <Button onClick={copy} size="lg" className="bg-[#00ffd4] text-black shadow-[#00ffd4]/50 hover:bg-[#5fffe4]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={String(copied)} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} className="flex items-center gap-2">
                  {copied ? <Check /> : <Copy />} {t(copied ? 'Copied' : 'Copy Code')}
                </motion.span>
              </AnimatePresence>
            </Button>
          </div>
        </SpotlightCard>

        {/* Mouse */}
        <SpotlightCard className="flex flex-col p-5 lg:col-span-5" color="rgba(236,72,153,.12)">
          <CardTitle className="mb-3" icon={<Mouse />}>{t('Mouse')}</CardTitle>
          <div className="mb-3 flex items-center gap-4 rounded-md bg-gradient-to-r from-pink-500/10 to-transparent p-3 lg:min-h-0 lg:flex-1">
            <motion.img src="/img/gear/mouse.svg" alt={MOUSE.name} className="h-16 w-auto drop-shadow-[0_8px_20px_rgba(236,72,153,.4)] xl:h-20" whileHover={{ rotate: -8, scale: 1.08 }} />
            <div><div className="eyebrow">eDPI</div><div className="font-display text-4xl font-bold leading-none text-white">{EDPI}</div><div className="mt-1 text-[12px] text-slate-400">{MOUSE_DPI} DPI × {MOUSE_SENS}</div></div>
          </div>
          <Tiles rows={MOUSE_ROWS} />
        </SpotlightCard>

        {/* Video */}
        <SpotlightCard className="flex flex-col p-5 lg:col-span-7">
          <CardTitle className="mb-3" icon={<Monitor />} right={
            <Dialog title={t('Advanced Video')} trigger={<Button variant="glass" size="sm"><SlidersHorizontal />{t('Advanced')}</Button>}>
              <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {VIDEO_ADV.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3 border-b border-white/[0.06] py-2.5 text-sm">
                    <span className="text-zinc-400">{k}</span>
                    <b className={v === 'Enabled' ? 'text-emerald-400' : v.startsWith('Disabled') ? 'text-zinc-500' : 'text-white'}>{v === 'Enabled' || v === 'Disabled' ? t(v) : v}</b>
                  </div>
                ))}
              </div>
            </Dialog>
          }>{t('Video Settings')}</CardTitle>
          <div className="flex flex-1 flex-col justify-center"><Tiles rows={VIDEO} /></div>
        </SpotlightCard>

        {/* Viewmodel */}
        <SpotlightCard className="flex flex-col p-5 lg:col-span-5">
          <CardTitle className="mb-3" icon={<ScanEye />}>{t('Viewmodel')}</CardTitle>
          <div className="flex flex-1 flex-col justify-center"><Tiles rows={VIEWMODEL} /></div>
        </SpotlightCard>
      </Reveal>
    </div>
  )
}
