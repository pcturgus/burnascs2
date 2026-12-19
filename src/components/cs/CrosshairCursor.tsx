// The mouse cursor becomes Burnas' in-game crosshair (cyan static cross, gap 5, length 3, outline).
// Spreads over clickable things; a click draws a hit marker.
import { useEffect, useRef, useState } from 'react'

export function CrosshairCursor() {
  const [on, setOn] = useState(false)
  const el = useRef<HTMLDivElement>(null)
  const hits = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fine = matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine) return
    setOn(true)
    document.documentElement.classList.add('cs-cursor')
    let x = -100, y = -100, raf = 0
    const draw = () => { raf = 0; if (el.current) el.current.style.transform = `translate3d(${x}px,${y}px,0)` }
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      const t = e.target as HTMLElement
      const hot = !!t.closest?.('a,button,[role=tab],[role=radio],[role=option],summary,label,select')
      el.current?.classList.toggle('cs-hot', hot)
      el.current?.classList.remove('cs-out')
      if (!raf) raf = requestAnimationFrame(draw)
    }
    const leave = () => el.current?.classList.add('cs-out')
    const down = (e: PointerEvent) => {
      const h = document.createElement('div')
      h.className = 'cs-hit'
      h.style.left = e.clientX + 'px'
      h.style.top = e.clientY + 'px'
      hits.current?.appendChild(h)
      setTimeout(() => h.remove(), 420)
      el.current?.classList.add('cs-recoil')
      setTimeout(() => el.current?.classList.remove('cs-recoil'), 110)
    }
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerdown', down)
    document.addEventListener('pointerleave', leave)
    window.addEventListener('blur', leave)
    return () => {
      document.documentElement.classList.remove('cs-cursor')
      removeEventListener('pointermove', move)
      removeEventListener('pointerdown', down)
      document.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
      cancelAnimationFrame(raf)
    }
  }, [])

  if (!on) return null
  return (
    <>
      <div ref={el} className="cs-xhair pointer-events-none fixed left-0 top-0 z-[400]" aria-hidden>
        <span className="cs-l cs-t" /><span className="cs-l cs-b" /><span className="cs-l cs-lft" /><span className="cs-l cs-r" />
      </div>
      <div ref={hits} className="pointer-events-none fixed inset-0 z-[399]" aria-hidden />
    </>
  )
}
