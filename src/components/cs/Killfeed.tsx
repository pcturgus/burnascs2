// News feed built from Leetify data: aim getting better/worse, Premier swings, streaks, standout games.
// Shown in the hero like CS2's killfeed, but each line is a short update instead of a kill.
import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDownRight, ArrowUpRight, Crosshair, Flame, Trophy } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { dayKey, isn, mapName, mean, sgn } from '@/lib/format'
import { AIM, fv, num } from '@/lib/matches'
import type { Match } from '@/lib/types'

type Tone = 'up' | 'down' | 'info' | 'hot'
type News = { id: string; tone: Tone; text: string }

function useNews(all: Match[]): News[] {
  const { t, lang } = useI18n()
  return useMemo(() => {
    const out: News[] = []
    if (!all.length) return out
    const chron = all.slice().reverse()

    // 1) aim trends: last 10 vs previous 20
    AIM.forEach((a) => {
      const vals = chron.map((m) => num(m, a.k)).filter(isn)
      if (vals.length < 15) return
      const r10 = mean(vals.slice(-10))!, prev = mean(vals.slice(-30, -10))
      if (!prev) return
      let d = (r10 - prev) / prev
      if (a.low) d = -d
      if (Math.abs(d) < 0.03) return
      out.push({ id: 'aim-' + a.k, tone: d > 0 ? 'up' : 'down', text: t(d > 0 ? '{x} improved: {a} → {b}' : '{x} dropped: {a} → {b}', { x: t(a.en), a: fv(a, prev), b: fv(a, r10) }) })
    })

    // 2) K/D and ADR form: last 10 vs previous 20
    const form = (f: (m: Match) => number | null | undefined, label: string, dec: number) => {
      const v = all.map(f)
      const r = mean(v.slice(0, 10).filter(isn)), p = mean(v.slice(10, 30).filter(isn))
      if (r == null || p == null || !p) return
      const d = (r - p) / p
      if (Math.abs(d) < 0.05) return
      out.push({ id: 'form-' + label, tone: d > 0 ? 'up' : 'down', text: t(d > 0 ? '{x} improved: {a} → {b}' : '{x} dropped: {a} → {b}', { x: label, a: p.toFixed(dec), b: r.toFixed(dec) }) })
    }
    form((m) => m._kd, 'K/D', 2)
    form((m) => m.adr, 'ADR', 0)

    // 3) Premier: latest session total
    const day = dayKey(all[0].t)
    const sess = all.filter((m) => dayKey(m.t) === day)
    const net = sess.reduce((s, m) => s + (m._dl || 0), 0)
    const w = sess.filter((m) => m.o === 'win').length, l = sess.filter((m) => m.o === 'loss').length
    if (sess.length >= 2 && net !== 0) out.push({ id: 'sess', tone: net > 0 ? 'up' : 'down', text: t('Last session: {n} games, {w}W–{l}L, Premier {d}', { n: sess.length, w, l, d: sgn(net) }) })

    // 4) streak
    let n = 0
    const o = all[0].o
    for (const m of all) { if (m.o === o) n++; else break }
    if (n >= 3 && o === 'win') out.push({ id: 'streak', tone: 'hot', text: t('{n} wins in a row', { n }) })
    if (n >= 3 && o === 'loss') out.push({ id: 'streak', tone: 'down', text: t('{n} losses in a row', { n }) })

    // 5) Premier peak
    const pm = all.filter((m) => m.rt === 11 && isn(m.r))
    if (pm.length > 5) {
      const peak = Math.max(...pm.map((m) => m.r as number))
      if (pm[0].r === peak) out.push({ id: 'peak', tone: 'hot', text: t('New Premier peak: {x}', { x: peak.toLocaleString('en-US') }) })
    }

    // 6) best recent game + multikills (last 10)
    const recent = all.slice(0, 10)
    const best = recent.filter((m) => isn(m.l)).sort((a, b) => (b.l || 0) - (a.l || 0))[0]
    if (best && (best.l || 0) > 0.5) out.push({ id: 'best', tone: 'info', text: t('Best recent game: {m} {s}, Leetify {r}', { m: mapName(best.m), s: best.s ? `${best.s[0]}–${best.s[1]}` : '', r: '+' + (best.l || 0).toFixed(2) }) })
    const ace = recent.find((m) => (m.mk || [])[3] > 0)
    if (ace) out.push({ id: 'ace', tone: 'hot', text: t('ACE on {m}', { m: mapName(ace.m) }) })
    const q = recent.find((m) => (m.mk || [])[2] > 0 && m !== ace)
    if (q) out.push({ id: '4k', tone: 'info', text: t('4K on {m}', { m: mapName(q.m) }) })

    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all, lang])
}

const TONE: Record<Tone, { c: string; I: typeof ArrowUpRight }> = {
  up: { c: '#4ade80', I: ArrowUpRight },
  down: { c: '#f87171', I: ArrowDownRight },
  info: { c: '#7f98c8', I: Trophy },
  hot: { c: '#e0a23a', I: Flame },
}

export function Killfeed({ all, className }: { all: Match[]; className?: string }) {
  const news = useNews(all)
  const [shown, setShown] = useState<(News & { key: number })[]>([])

  useEffect(() => {
    setShown([])
    if (!news.length) return
    let i = 0, n = 0
    const timers: number[] = []
    const push = () => {
      const f = news[i % news.length]
      const key = n++
      setShown((s) => [...s.filter((x) => x.id !== f.id).slice(-2), { ...f, key }])
      timers.push(window.setTimeout(() => setShown((s) => s.filter((x) => x.key !== key)), 11000))
      i++
    }
    timers.push(window.setTimeout(push, 1200))
    const iv = window.setInterval(push, 3800)
    return () => { clearInterval(iv); timers.forEach(clearTimeout) }
  }, [news])

  if (!news.length) return null
  return (
    <div className={className} aria-live="polite">
      <div className="flex flex-col items-end gap-1">
        <AnimatePresence initial={false}>
          {shown.map((f) => {
            const { c, I } = TONE[f.tone]
            return (
              <motion.div
                key={f.key} layout
                initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.4 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="flex max-w-[340px] items-center gap-2 rounded-[3px] border-l-[3px] bg-black/60 py-1 pl-2 pr-3 font-display text-[15px] font-medium leading-tight text-slate-100 backdrop-blur-sm"
                style={{ borderColor: c, boxShadow: `0 0 16px -8px ${c}` }}
              >
                <I className="size-4 shrink-0" style={{ color: c }} />
                <span>{f.text}</span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}

// small icon export kept for other places that show a crosshair badge
export { Crosshair }
