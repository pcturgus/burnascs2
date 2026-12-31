// Living CS2 map backdrop: crossfades to whichever map you hover, slow GSAP drift, R3F dust in the light.
import { createContext, lazy, Suspense, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import gsap from 'gsap'
import { mapImg } from '@/data/maps'
import { SPLINE_SCENE } from '@/data/content'

const DustScene = lazy(() => import('@/components/fx/EmberScene'))
const SplineScene = lazy(() => import('@/components/fx/SplineScene'))

type Ctx = { setPreview: (m: string | null) => void }
const BackdropCtx = createContext<Ctx>({ setPreview: () => {} })
export const useBackdrop = () => useContext(BackdropCtx)

export function BackdropProvider({ baseMap, dim, children }: { baseMap: string; dim: number; children: React.ReactNode }) {
  const [preview, setPreview] = useState<string | null>(null)
  const map = preview || baseMap
  const src = mapImg(map) || mapImg('de_mirage')!
  const drift = useRef<HTMLDivElement>(null)
  // The 3D dust (~240 KB) is decoration: load it only on desktop, after the page is ready and idle.
  const [fx, setFx] = useState(false)
  useEffect(() => {
    const ok = matchMedia('(min-width: 1024px) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches
      && ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) >= 4
    if (!ok) return
    let idle = 0
    const t = window.setTimeout(() => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback
      if (ric) idle = ric(() => setFx(true), { timeout: 3000 }); else setFx(true)
    }, 2500)
    return () => { clearTimeout(t); const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback; if (idle && cic) cic(idle) }
  }, [])

  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const tw = gsap.fromTo(drift.current, { scale: 1.06, xPercent: -1.5, yPercent: -1 }, { scale: 1.16, xPercent: 1.5, yPercent: 1, duration: 38, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    return () => { tw.kill() }
  }, [])

  return (
    <BackdropCtx.Provider value={{ setPreview }}>
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0d1117]" aria-hidden>
        <div ref={drift} className="absolute inset-0">
          <AnimatePresence initial={false}>
            <motion.img
              key={src} src={src} alt=""
              initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 size-full object-cover [filter:blur(2px)_saturate(0.95)_brightness(0.8)]"
            />
          </AnimatePresence>
        </div>
        {/* tint, vignette, scanlines */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(13,17,23,.45)_0%,rgba(13,17,23,.15)_45%,rgba(13,17,23,.8)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_0%,rgba(8,11,16,.7)_80%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background:repeating-linear-gradient(0deg,#fff_0,#fff_1px,transparent_1px,transparent_3px)]" />
        <div className="absolute inset-0">
          {fx && <Suspense fallback={null}>{SPLINE_SCENE ? <SplineScene scene={SPLINE_SCENE} className="size-full" /> : <DustScene />}</Suspense>}
        </div>
        <motion.div className="absolute inset-0 bg-[#0d1117]" animate={{ opacity: dim }} transition={{ duration: 0.8 }} />
        <AnimatePresence>
          {preview && (
            <motion.div key={preview} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 font-display text-[9rem] font-extrabold uppercase leading-none tracking-tight text-white/[0.05] lg:block">
              {map.replace(/^(de|cs)_/, '')}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {children}
    </BackdropCtx.Provider>
  )
}
