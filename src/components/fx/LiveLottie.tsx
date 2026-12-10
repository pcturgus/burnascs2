// Lottie — hand-built "live pulse" animation (no external file needed)
import { lazy, Suspense } from 'react'

const LottieLight = lazy(() => import('lottie-react').then((m) => ({ default: m.LottieLight })))

const ease = { i: { x: [0.2], y: [1] }, o: { x: [0.6], y: [0] } }
const ease3 = { i: { x: [0.2, 0.2, 0.2], y: [1, 1, 1] }, o: { x: [0.6, 0.6, 0.6], y: [0, 0, 0] } }
const tr = { ty: 'tr', p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }

const ring = (ind: number, st: number, rgb: number[]) => ({
  ddd: 0, ind, ty: 4, nm: 'ring' + ind, sr: 1, ip: 0, op: 120, st, bm: 0, ao: 0,
  ks: {
    o: { a: 1, k: [{ t: 0, s: [90], ...ease }, { t: 60, s: [0] }] },
    r: { a: 0, k: 0 }, p: { a: 0, k: [50, 50, 0] }, a: { a: 0, k: [0, 0, 0] },
    s: { a: 1, k: [{ t: 0, s: [25, 25, 100], ...ease3 }, { t: 60, s: [100, 100, 100] }] },
  },
  shapes: [{ ty: 'gr', it: [{ ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [86, 86] }, d: 1 }, { ty: 'st', c: { a: 0, k: [...rgb, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 5 }, lc: 2, lj: 2 }, tr] }],
})

export const livePulse = {
  v: '5.7.4', fr: 60, ip: 0, op: 120, w: 100, h: 100, nm: 'live', ddd: 0, assets: [],
  layers: [
    {
      ddd: 0, ind: 1, ty: 4, nm: 'dot', sr: 1, ip: 0, op: 120, st: 0, bm: 0, ao: 0,
      ks: {
        o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [50, 50, 0] }, a: { a: 0, k: [0, 0, 0] },
        s: { a: 1, k: [{ t: 0, s: [100, 100, 100], ...ease3 }, { t: 30, s: [82, 82, 100], ...ease3 }, { t: 60, s: [100, 100, 100], ...ease3 }, { t: 90, s: [82, 82, 100], ...ease3 }, { t: 120, s: [100, 100, 100] }] },
      },
      shapes: [{ ty: 'gr', it: [{ ty: 'el', p: { a: 0, k: [0, 0] }, s: { a: 0, k: [34, 34] }, d: 1 }, { ty: 'fl', c: { a: 0, k: [1, 0.18, 0.2, 1] }, o: { a: 0, k: 100 } }, tr] }],
    },
    ring(2, 0, [1, 0.25, 0.25]),
    ring(3, 30, [1, 0.35, 0.2]),
    ring(4, 60, [1, 0.25, 0.25]),
    ring(5, 90, [1, 0.35, 0.2]),
  ],
}

export function LiveLottie({ className = 'size-6' }: { className?: string }) {
  return (
    <Suspense fallback={<span className={className} />}>
      <LottieLight src={livePulse as never} loop autoplay className={className} />
    </Suspense>
  )
}
