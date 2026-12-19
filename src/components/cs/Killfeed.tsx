// CS2-style killfeed: your recent highlights (aces, 4Ks, big games, big rating gains) roll in like kills.
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Crosshair, Skull, Flame, TrendingUp } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { isn, mapName, sgn } from '@/lib/format'
import type { Match } from '@/lib/types'

type Feed = { id: string; icon: 'ace' | 'skull' | 'flame' | 'up'; text: string; map: string }

export function Killfeed({ all, className }: { all: Match[]; className?: string }) {
  const { t } = useI18n()
  const feed = useMemo(() => {
    const out: Feed[] = []
    all.slice(0, 30).forEach((m, i) => {
      const mk = m.mk || []
      const map = mapName(m.m)
      if (mk[3] > 0) out.push({ id: `${i}a`, icon: 'ace', text: 'ACE', map })
      else if (mk[2] > 0) out.push({ id: `${i}4`, icon: 'skull', text: '4K', map })
      if (isn(m.k) && m.k >= 25) out.push({ id: `${i}k`, icon: 'flame', text: t('{n} kills', { n: m.k }), map })
      if (m._dl != null && m._dl >= 300) out.push({ id: `${i}p`, icon: 'up', text: `${sgn(m._dl)} Premier`, map })
    })
    return out.slice(0, 10)
  }, [all, t])

  const [shown, setShown] = useState<(Feed & { key: number })[]>([])
  useEffect(() => {
    if (!feed.length) return
    let i = 0, n = 0
    const timers: number[] = []
    const push = () => {
      const f = feed[i % feed.length]
      const key = n++
      setShown((s) => [...s.slice(-3), { ...f, key }])
      timers.push(window.setTimeout(() => setShown((s) => s.filter((x) => x.key !== key)), 9000))
      i++
    }
    timers.push(window.setTimeout(push, 1400))
    const iv = window.setInterval(push, 3200)
    return () => { clearInterval(iv); timers.forEach(clearTimeout) }
  }, [feed])

  const Icon = { ace: Crosshair, skull: Skull, flame: Flame, up: TrendingUp }
  return (
    <div className={className} aria-hidden>
      <div className="flex flex-col items-end gap-1">
        <AnimatePresence initial={false}>
          {shown.map((f) => {
            const I = Icon[f.icon]
            return (
              <motion.div
                key={f.key} layout
                initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="flex items-center gap-2 rounded-[3px] border border-[#ff3b3b]/80 bg-black/55 px-2.5 py-1 font-display text-[15px] font-semibold text-white shadow-[0_0_14px_-4px_#ff3b3b] backdrop-blur-sm"
              >
                <span className="text-ct-300">Burnas</span>
                <I className="size-4 text-white" />
                <span className={f.icon === 'ace' ? 'text-ember-400' : 'text-white'}>{f.text}</span>
                <span className="text-slate-400">{f.map}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
