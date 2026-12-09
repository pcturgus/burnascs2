import { motion } from 'motion/react'
import { ExternalLink, Gauge, Target, Trophy, Zap } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, lvlColor, lvlFromElo, premColor } from '@/lib/format'
import { FACEIT_PEAK } from '@/lib/data'
import type { Leetify } from '@/lib/types'
import { LINKS } from '@/data/content'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { Reveal } from '@/components/fx/Reveal'
import { Badge } from '@/components/ui/badge'
import { SectionHeading } from './SectionHeading'

const PREM_COLORS = ['#b0c3d9', '#5e98d9', '#4b69ff', '#8847ff', '#d32ce6', '#eb4b4b', '#e4ae39']

function Ring({ value, color, label }: { value: number; color: string; label: string }) {
  const r = 42, c = 2 * Math.PI * r
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative size-28">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r={r} stroke="rgba(255,255,255,.07)" strokeWidth="7" fill="none" />
          <motion.circle
            cx="50" cy="50" r={r} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray={c}
            initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * (1 - Math.min(100, value) / 100) }}
            viewport={{ once: true }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ filter: `drop-shadow(0 0 8px ${color}88)` }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center font-display text-2xl font-bold text-white"><NumberTicker value={value} decimals={1} /></div>
      </div>
      <div className="eyebrow !text-zinc-300">{label}</div>
    </div>
  )
}

function Marker({ pos, label, top }: { pos: number; label: string; top?: boolean }) {
  return (
    <motion.div
      initial={{ left: '0%', opacity: 0 }} whileInView={{ left: `${pos}%`, opacity: 1 }} viewport={{ once: true }}
      transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
      className={`absolute -translate-x-1/2 ${top ? 'top-0' : 'bottom-0'}`}
    >
      {top && <div className="mb-1 text-center text-[9px] font-extrabold tracking-wider text-white">{label}</div>}
      <div className="mx-auto h-3 w-0.5 rounded bg-white shadow-[0_0_8px_#fff]" />
      {!top && <div className="mt-1 text-center text-[9px] font-extrabold tracking-wider text-white">{label}</div>}
    </motion.div>
  )
}

export function Stats({ lt, live }: { lt: Leetify; live: boolean }) {
  const { t, lang } = useI18n()
  const r = lt.ranks, ra = lt.rating, st = lt.stats
  const prem = r.premier || 0
  const peak = Math.max(lt.premier_peak || 0, prem)
  const elo = r.faceit_elo || 0
  const lvl = r.faceit || lvlFromElo(elo)
  const peakElo = Math.max(FACEIT_PEAK, elo)
  const peakLvl = lvlFromElo(peakElo)
  const pos = (v: number) => Math.min(99, (v / 35000) * 100)

  const skills = [
    { k: 'Reaction Time', v: st.reaction_time_ms || 0, u: ' ms', d: 0, bar: Math.max(0, 100 - ((st.reaction_time_ms || 0) - 300) / 5) },
    { k: 'Preaim', v: st.preaim || 0, u: '°', d: 1, bar: Math.max(0, 100 - (st.preaim || 0) * 6) },
    { k: 'Accuracy (spotted)', v: st.accuracy_enemy_spotted || 0, u: '%', d: 1 },
    { k: 'Headshot Accuracy', v: st.accuracy_head || 0, u: '%', d: 1, bar: (st.accuracy_head || 0) * 3 },
    { k: 'Spray Accuracy', v: st.spray_accuracy || 0, u: '%', d: 1 },
    { k: 'Counter-Strafing', v: st.counter_strafing_good_shots_ratio || 0, u: '%', d: 1 },
    { k: 'CT Opening Duel', v: st.ct_opening_duel_success_percentage || 0, u: '%', d: 1 },
    { k: 'T Opening Duel', v: st.t_opening_duel_success_percentage || 0, u: '%', d: 1 },
  ]

  return (
    <section id="stats" className="container relative py-24">
      <SectionHeading
        index="01" eyebrow={t('Aim & game sense')} title={t('Numbers that matter')} bg="STATS"
        right={<a href={LINKS.leetify} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ember-400 hover:text-ember-300">{t('View profile')} <ExternalLink className="size-3.5" /></a>}
      />

      <Reveal className="grid gap-4 lg:grid-cols-6">
        {/* Premier */}
        <SpotlightCard className="p-6 lg:col-span-4" color="rgba(235,75,75,.14)">
          <div className="mb-5 flex items-center gap-2"><Trophy className="size-4 text-amber-400" /><span className="eyebrow !text-zinc-300">CS2 Premier</span></div>
          <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
            <div>
              <div className="eyebrow">{t('Premier · Current')}</div>
              <div className="font-display text-6xl font-bold leading-none" style={{ color: premColor(prem), textShadow: `0 0 40px ${premColor(prem)}55` }}><NumberTicker value={prem} /></div>
            </div>
            <div>
              <div className="eyebrow">{t('Season Peak')}</div>
              <div className="font-display text-4xl font-bold leading-none" style={{ color: premColor(peak) }}><NumberTicker value={peak} /></div>
            </div>
          </div>
          <div className="relative mt-6 py-6">
            <div className="flex h-2.5 overflow-hidden rounded-full">{PREM_COLORS.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}</div>
            <Marker pos={pos(prem)} label={t('NOW')} top />
            <Marker pos={pos(peak)} label={t('PEAK')} />
          </div>
          <p className="text-[11px] text-zinc-500">{t('Peak = highest Premier rating in recent matches (Leetify)')}</p>
        </SpotlightCard>

        {/* FACEIT */}
        <SpotlightCard className="p-6 lg:col-span-2" color="rgba(255,85,0,.14)">
          <div className="mb-5 flex items-center gap-2"><BrandIcon name="faceit" className="size-4 text-[#ff5500]" /><span className="eyebrow !text-zinc-300">FACEIT</span></div>
          <div className="space-y-4">
            {[
              { l: t('FACEIT · Current'), e: elo, v: lvl, sub: `${t('Level')} ${lvl}` },
              { l: t('FACEIT · Peak'), e: peakElo, v: peakLvl, sub: t('Highest ever') },
            ].map((x) => (
              <div key={x.l} className="flex items-center gap-4">
                <div className="relative grid size-14 place-items-center rounded-full font-display text-xl font-bold" style={{ color: lvlColor(x.v), boxShadow: `inset 0 0 0 3px ${lvlColor(x.v)}, 0 0 24px ${lvlColor(x.v)}44` }}>{x.v}</div>
                <div>
                  <div className="eyebrow">{x.l}</div>
                  <div className="font-display text-3xl font-bold leading-none" style={{ color: lvlColor(x.v) }}><NumberTicker value={x.e} /> <span className="text-xs text-zinc-500">ELO</span></div>
                  <div className="text-[11px] text-zinc-400">{x.sub}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex gap-[3px]">
            {Array.from({ length: 10 }, (_, i) => (
              <motion.div key={i} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }} className="h-2 flex-1 origin-bottom rounded-sm" style={{ background: lvlColor(i + 1), opacity: i < lvl ? 1 : 0.25 }} />
            ))}
          </div>
        </SpotlightCard>

        {/* Ratings */}
        <SpotlightCard className="p-6 lg:col-span-3">
          <div className="mb-5 flex items-center gap-2"><Target className="size-4 text-ember-400" /><span className="eyebrow !text-zinc-300">Leetify</span></div>
          <div className="flex flex-wrap justify-around gap-4">
            <Ring value={ra.aim || 0} color="#ff7a3d" label={t('Aim')} />
            <Ring value={ra.positioning || 0} color="#22d3ee" label={t('Positioning')} />
            <Ring value={ra.utility || 0} color="#34d399" label={t('Utility')} />
          </div>
        </SpotlightCard>

        {/* Quick chips */}
        <div className="grid grid-cols-3 gap-4 lg:col-span-3 lg:grid-cols-1">
          {[
            { k: 'Leetify Rating', v: r.leetify || 0, d: 2, c: '#22d3ee', p: '+', icon: Zap },
            { k: 'Win Rate', v: (lt.winrate || 0) * 100, d: 1, c: '#34d399', s: '%', icon: Gauge },
            { k: 'Matches', v: lt.total_matches || 0, d: 0, c: '#ffffff', icon: Trophy },
          ].map((x) => (
            <SpotlightCard key={x.k} className="flex flex-col justify-center p-4 lg:flex-row lg:items-center lg:justify-between lg:px-6">
              <div className="flex items-center gap-2"><x.icon className="hidden size-4 text-zinc-500 sm:block" /><span className="eyebrow">{t(x.k)}</span></div>
              <div className="mt-1 font-display text-2xl font-bold sm:text-3xl lg:mt-0" style={{ color: x.c }}>{x.p}<NumberTicker value={x.v} decimals={x.d} />{x.s}</div>
            </SpotlightCard>
          ))}
        </div>

        {/* skills */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
          {skills.map((s, i) => (
            <div key={s.k} className="glass rounded-2xl p-4">
              <div className="eyebrow">{t(s.k)}</div>
              <div className="mt-1 font-display text-2xl font-bold text-white"><NumberTicker value={s.v} decimals={s.d} />{s.u}</div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, s.bar ?? s.v)}%` }} viewport={{ once: true }} transition={{ duration: 1.2, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-gradient-to-r from-ember-600 to-amber-300" />
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
        {t('Source: Leetify · updated')} {fdate(lt.fetchedAt, lang)}
        {!live && <Badge variant="ember">⚠ {t('saved snapshot (live data unavailable)')}</Badge>}
      </div>
    </section>
  )
}
