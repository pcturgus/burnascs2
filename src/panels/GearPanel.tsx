import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { GEAR, PC } from '@/data/content'
import { TiltCard } from '@/components/fx/TiltCard'
import { Reveal } from '@/components/fx/Reveal'
import { cn } from '@/lib/utils'
import { PanelHeader } from './PanelHeader'

const ITEMS = [...GEAR, ...PC]

export function GearPanel() {
  const { t } = useI18n()
  const [i, setI] = useState(0)
  const g = ITEMS[i]
  const imgWrap = useRef<HTMLDivElement>(null)
  const go = (d: number) => setI((x) => (x + d + ITEMS.length) % ITEMS.length)

  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])

  // GSAP idle float for the showcased item
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tw = gsap.to(imgWrap.current, { y: -14, rotate: 1.5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    return () => { tw.kill() }
  }, [])

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:min-h-[600px] lg:gap-4">
      <PanelHeader index="05" eyebrow="Inventory" title={t('Everything I play with')} accent="#e0a23a" />
      <Reveal className="grid gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-4">
        {/* showcase */}
        <TiltCard max={5} className="glass relative flex min-h-[380px] flex-col overflow-hidden rounded-lg p-6 lg:col-span-8 lg:min-h-0">
          <motion.div className="pointer-events-none absolute left-1/2 top-1/2 size-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]" animate={{ background: g.glow }} transition={{ duration: 0.8 }} style={{ opacity: 0.35 }} />
          <div className="relative flex items-start justify-between">
            <AnimatePresence mode="wait">
              <motion.div key={g.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                <div className="flex items-center gap-2 font-display text-base">
                  <span className="rounded-[3px] px-2 py-0.5 font-bold uppercase text-white" style={{ background: g.glow + 'cc' }}>{g.rarity}</span>
                  <span className="text-slate-400">{t(g.kind)}</span>
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-white sm:text-4xl">{g.name}</div>
                <div className="mt-2 h-0.5 w-16 rounded-full" style={{ background: g.glow }} />
              </motion.div>
            </AnimatePresence>
            <span className="font-display text-6xl font-bold leading-none text-white/[0.06] sm:text-8xl">{String(i + 1).padStart(2, '0')}</span>
          </div>
          <div className="relative grid min-h-0 flex-1 place-items-center py-4" style={{ transform: 'translateZ(60px)' }}>
            <div ref={imgWrap} className="grid size-full place-items-center">
              <AnimatePresence mode="wait">
                <motion.img
                  key={g.img} src={g.img} alt={g.name}
                  initial={{ opacity: 0, scale: 0.8, x: 60, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, x: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, scale: 0.9, x: -60, filter: 'blur(10px)' }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="max-h-[min(42vh,340px)] w-auto max-w-[80%] object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.65)]"
                />
              </AnimatePresence>
            </div>
          </div>
          <div className="relative flex items-center gap-2">
            {ITEMS.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`${k + 1}`} className="h-1.5 rounded-full transition-all" style={{ width: k === i ? 28 : 10, background: k === i ? g.glow : 'rgba(255,255,255,.15)' }} />
            ))}
            <div className="ml-auto flex gap-2">
              <button onClick={() => go(-1)} className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white hover:bg-white/10"><ChevronLeft className="size-4" /></button>
              <button onClick={() => go(1)} className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-white hover:bg-white/10"><ChevronRight className="size-4" /></button>
            </div>
          </div>
        </TiltCard>

        {/* list */}
        <div className="glass flex flex-col gap-1 rounded-lg p-3 lg:col-span-4 lg:min-h-0">
          {[{ title: t('Gear'), from: 0, list: GEAR }, { title: t('PC Specs'), from: GEAR.length, list: PC }].map((grp) => (
            <div key={grp.title} className="flex flex-col gap-1">
              <div className="eyebrow px-3 pb-1 pt-2">{grp.title}</div>
              {grp.list.map((x, k) => {
                const idx = grp.from + k, on = idx === i
                return (
                  <button key={x.name} onClick={() => setI(idx)} className={cn('relative flex items-center gap-3 rounded-md p-2 text-left transition-colors', on ? '' : 'hover:bg-white/[0.04]')}>
                    {on && <motion.span layoutId="gear-pill" className="absolute inset-0 rounded-md" style={{ background: `${x.glow}1f`, boxShadow: `inset 0 0 0 1px ${x.glow}55` }} transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                    <span className="relative grid size-12 shrink-0 place-items-center rounded-xl bg-black/40"><img src={x.img} alt="" className="max-h-9 max-w-10 object-contain" /></span>
                    <span className="relative min-w-0">
                      <span className="block font-display text-xs font-semibold uppercase" style={{ color: x.glow }}>{x.rarity} · <span className="text-slate-400">{t(x.kind)}</span></span>
                      <span className="block truncate text-sm font-semibold text-white">{x.name}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </Reveal>
    </div>
  )
}
