// Magic UI — Meteors
import { useMemo } from 'react'

export function Meteors({ number = 14 }: { number?: number }) {
  const ms = useMemo(
    () => Array.from({ length: number }, () => ({ left: Math.floor(Math.random() * 110 - 5) + '%', delay: Math.random() * 6 + 's', dur: Math.floor(Math.random() * 6 + 4) + 's' })),
    [number],
  )
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {ms.map((m, i) => (
        <span
          key={i}
          className="absolute top-[-5%] size-0.5 rotate-[215deg] animate-meteor rounded-full bg-ember-300 shadow-[0_0_0_1px_#ffffff10] before:absolute before:top-1/2 before:h-px before:w-[60px] before:-translate-y-1/2 before:bg-gradient-to-r before:from-ember-400 before:to-transparent"
          style={{ left: m.left, animationDelay: m.delay, animationDuration: m.dur }}
        />
      ))}
    </div>
  )
}
