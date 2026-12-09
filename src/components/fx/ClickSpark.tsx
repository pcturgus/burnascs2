// React Bits — Click Spark (global)
import { useEffect, useRef } from 'react'

export function ClickSpark({ color = '#ff7a3d', count = 8, radius = 22, duration = 420 }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    let sparks: { x: number; y: number; a: number; t: number }[] = []
    let raf = 0
    const size = () => { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0) }
    size()
    const draw = (now: number) => {
      ctx.clearRect(0, 0, innerWidth, innerHeight)
      sparks = sparks.filter((s) => {
        const p = (now - s.t) / duration
        if (p >= 1) return false
        const e = p * (2 - p)
        const d = e * radius, len = 10 * (1 - e)
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(s.x + d * Math.cos(s.a), s.y + d * Math.sin(s.a))
        ctx.lineTo(s.x + (d + len) * Math.cos(s.a), s.y + (d + len) * Math.sin(s.a))
        ctx.stroke()
        return true
      })
      raf = sparks.length ? requestAnimationFrame(draw) : 0
    }
    const onDown = (e: PointerEvent) => {
      const t = performance.now()
      for (let i = 0; i < count; i++) sparks.push({ x: e.clientX, y: e.clientY, a: (2 * Math.PI * i) / count, t })
      if (!raf) raf = requestAnimationFrame(draw)
    }
    addEventListener('pointerdown', onDown)
    addEventListener('resize', size)
    return () => { removeEventListener('pointerdown', onDown); removeEventListener('resize', size); cancelAnimationFrame(raf) }
  }, [color, count, radius, duration])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[200] h-screen w-screen" aria-hidden />
}
