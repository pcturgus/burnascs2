// Spline — loads a scene URL when configured (VITE_SPLINE_SCENE)
import { lazy, Suspense } from 'react'
const Spline = lazy(() => import('@splinetool/react-spline'))

export default function SplineScene({ scene, className }: { scene: string; className?: string }) {
  return (
    <Suspense fallback={null}>
      <Spline scene={scene} className={className} />
    </Suspense>
  )
}
