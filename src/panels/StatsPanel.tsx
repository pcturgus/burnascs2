import { motion } from 'motion/react'
import { ExternalLink, Gauge, Target, Trophy, Zap } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, lvlColor, lvlFromElo, premColor } from '@/lib/format'
import { FACEIT_PEAK } from '@/lib/data'
import type { Leetify } from '@/lib/types'
import { LINKS, MEDALS } from '@/data/content'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { Marquee } from '@/components/fx/Marquee'
import { Reveal } from '@/components/fx/Reveal'
import { AnimatedCircularProgressBar } from '@/components/magicui/animated-circular-progress-bar'
import { Badge } from '@/components/ui/badge'
import { PanelHeader } from './PanelHeader'
import { ProfileExtra } from './ProfileExtra'

const PREM_COLORS = ['#b0c3d9', '#5e98d9', '#4b69ff', '#8847ff', '#d32ce6', '#eb4b4b', '#e4ae39']

// Magic UI — Animated Circular Progress Bar
function Ring({ value, color, label, tierLabel }: { value: number; color: string; label: string; tierLabel: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <AnimatedCircularProgressBar
        value={Math.round(value)} gaugePrimaryColor={color} gaugeSecondaryColor="rgba(255,255,255,0.07)"
        className="size-24 font-display text-xl font-bold text-white lg:size-[5.5rem] xl:size-24 2xl:size-28"
      />
      <div className="eyebrow !text-zinc-300">{label}</div>
      <div className="-mt-1 text-[11px] font-bold" style={{ color: ratingTier(value)[1] }}>{tierLabel}</div>
    </div>
  )
}

function Marker({ pos, label, top }: { pos: number; label: string; top?: boolean }) {
  return (
    <motion.div initial={{ left: '0%', opacity: 0 }} animate={{ left: `${pos}%`, opacity: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
      className={`absolute -translate-x-1/2 ${top ? 'top-0' : 'bottom-0'}`}>
      {top && <div className="mb-1 text-center text-[9px] font-extrabold tracking-wider text-white">{label}</div>}
      <div className="mx-auto h-3 w-0.5 rounded bg-white shadow-[0_0_8px_#fff]" />
      {!top && <div className="mt-1 text-center text-[9px] font-extrabold tracking-wider text-white">{label}</div>}
    </motion.div>
  )
}

function PremSpark({ lt }: { lt: Leetify }) {
  const { t } = useI18n()
  const pts = lt.recent_matches.filter((m) => m.rt === 11 && typeof m.r === 'number').slice(0, 60).reverse().map((m) => m.r as number)
  if (pts.length < 3) return <div className="flex-1" />
  const lo = Math.min(...pts), hi = Math.max(...pts), W = 600, H = 90, span = Math.max(1, hi - lo)
  const xy = pts.map((v, i) => [(i / (pts.length - 1)) * W, H - 6 - ((v - lo) / span) * (H - 16)])
  const line = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')
  const delta = pts[pts.length - 1] - pts[0]
  const col = premColor(pts[pts.length - 1])
  return (
    <div className="relative mt-2 min-h-[70px] flex-1">
      <div className="absolute right-0 top-0 text-right text-[11px] text-zinc-500">{t('Last {n} games').replace('{n}', String(pts.length))} <b className="ml-1 tabular-nums" style={{ color: delta >= 0 ? '#34d399' : '#f87171' }}>{delta >= 0 ? '+' : '−'}{Math.abs(delta).toLocaleString('en')}</b></div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <defs><linearGradient id="pspark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col} stopOpacity=".28" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
        <motion.path d={`${line} L${W},${H} L0,${H}Z`} fill="url(#pspark)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} />
        <motion.path d={line} fill="none" stroke={col} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }} />
      </svg>
    </div>
  )
}

const ratingTier = (v: number) => (v >= 85 ? ['Elite', '#e4ae39'] : v >= 70 ? ['Great', '#34d399'] : v >= 50 ? ['Good', '#22d3ee'] : ['Average', '#a1a1aa'])

export function StatsPanel({ lt, live, profileUrl = LINKS.leetify, faceitPeak = FACEIT_PEAK, medals = true, index = '02' }: { lt: Leetify; live: boolean; profileUrl?: string; faceitPeak?: number; medals?: boolean; index?: string }) {
  const { t, lang } = useI18n()
  const r = lt.ranks, ra = lt.rating, st = lt.stats
  const prem = r.premier || 0
  const peak = Math.max(lt.premier_peak || 0, prem)
  const elo = r.faceit_elo || 0
  const lvl = r.faceit || lvlFromElo(elo)
  const peakElo = Math.max(faceitPeak, elo)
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
    <div className="flex flex-col gap-3 lg:gap-4">
      <PanelHeader index={index} eyebrow={t('Player profile')} title={lt.name || 'Burnas'} accent="#f59e0b"
        right={<>
          {!live && <Badge variant="ember" className="hidden sm:inline-flex">⚠ {t('saved snapshot (live data unavailable)')}</Badge>}
          <a href={profileUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ember-400 hover:text-ember-300">{t('View profile')} <ExternalLink className="size-3.5" /></a>
        </>}
      />
      <Reveal className="grid gap-3 lg:h-[max(600px,calc(100svh-12rem))] lg:shrink-0 lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:gap-4">
        <SpotlightCard className="relative flex flex-col overflow-hidden p-5 shadow-[inset_0_2px_0_rgba(224,162,58,.55)] lg:col-span-6" color="rgba(235,75,75,.14)">
          <div className="flex items-center gap-2"><Trophy className="size-4 text-amber-400" /><span className="eyebrow !text-zinc-300">CS2 Premier</span></div>
          <div className="mt-3 flex flex-wrap items-end gap-x-8 gap-y-3">
            <div><div className="eyebrow">{t('Premier · Current')}</div><div className="font-display text-5xl font-bold leading-none xl:text-6xl" style={{ color: premColor(prem), textShadow: `0 0 40px ${premColor(prem)}55` }}><NumberTicker value={prem} /></div></div>
            <div><div className="eyebrow">{t('Season Peak')}</div><div className="font-display text-3xl font-bold leading-none" style={{ color: premColor(peak) }}><NumberTicker value={peak} /></div></div>
          </div>
          <PremSpark lt={lt} />
          <div className="relative mt-1 py-6">
            <div className="flex h-2.5 overflow-hidden rounded-full">{PREM_COLORS.map((c) => <div key={c} className="flex-1" style={{ background: c }} />)}</div>
            <Marker pos={pos(prem)} label={t('NOW')} top /><Marker pos={pos(peak)} label={t('PEAK')} />
          </div>
        </SpotlightCard>

        <SpotlightCard className="flex flex-col justify-between p-5 lg:col-span-3" color="rgba(255,85,0,.14)">
          <div className="flex items-center gap-2"><BrandIcon name="faceit" className="size-4 text-[#ff5500]" /><span className="eyebrow !text-zinc-300">FACEIT</span></div>
          <div className="my-3 space-y-3">
            {[{ l: t('FACEIT · Current'), e: elo, v: lvl }, { l: t('FACEIT · Peak'), e: peakElo, v: peakLvl }].map((x) => (
              <div key={x.l} className="flex items-center gap-3">
                <div className="grid size-11 shrink-0 place-items-center rounded-full font-display text-lg font-bold" style={{ color: lvlColor(x.v), boxShadow: `inset 0 0 0 3px ${lvlColor(x.v)}, 0 0 20px ${lvlColor(x.v)}44` }}>{x.v}</div>
                <div><div className="eyebrow">{x.l}</div><div className="font-display text-2xl font-bold leading-none" style={{ color: lvlColor(x.v) }}><NumberTicker value={x.e} /> <span className="text-[10px] text-zinc-500">ELO</span></div></div>
              </div>
            ))}
          </div>
          <div className="flex gap-[3px]">
            {Array.from({ length: 10 }, (_, i) => <motion.div key={i} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.3 + i * 0.05 }} className="h-2 flex-1 origin-bottom rounded-sm" style={{ background: lvlColor(i + 1), opacity: i < lvl ? 1 : 0.25 }} />)}
          </div>
        </SpotlightCard>

        <div className="grid grid-cols-3 gap-3 lg:col-span-3 lg:grid-cols-1 lg:gap-4">
          {[
            { k: 'Leetify Rating', v: r.leetify || 0, d: 2, c: '#22d3ee', p: '+', icon: Zap },
            { k: 'Win Rate', v: (lt.winrate || 0) * 100, d: 1, c: '#34d399', s: '%', icon: Gauge },
            { k: 'Matches', v: lt.total_matches || 0, d: 0, c: '#ffffff', icon: Trophy },
          ].map((x) => (
            <SpotlightCard key={x.k} className="flex flex-col justify-center p-3.5 lg:flex-row lg:items-center lg:justify-between lg:px-5">
              <div className="flex items-center gap-2"><x.icon className="hidden size-4 text-zinc-500 sm:block" /><span className="eyebrow">{t(x.k)}</span></div>
              <div className="mt-1 font-display text-xl font-bold sm:text-2xl lg:mt-0" style={{ color: x.c }}>{x.p}<NumberTicker value={x.v} decimals={x.d} />{x.s}</div>
            </SpotlightCard>
          ))}
        </div>

        <SpotlightCard className="flex flex-col p-5 lg:col-span-4">
          <div className="flex items-center gap-2"><Target className="size-4 text-ember-400" /><span className="eyebrow !text-zinc-300">Leetify</span></div>
          <div className="flex flex-1 flex-wrap items-center justify-around gap-2 pt-3 lg:flex-nowrap">
            <Ring tierLabel={t(ratingTier(ra.aim || 0)[0])} value={ra.aim || 0} color="#eab35a" label={t('Aim')} />
            <Ring tierLabel={t(ratingTier(ra.positioning || 0)[0])} value={ra.positioning || 0} color="#22d3ee" label={t('Positioning')} />
            <Ring tierLabel={t(ratingTier(ra.utility || 0)[0])} value={ra.utility || 0} color="#34d399" label={t('Utility')} />
          </div>
        </SpotlightCard>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-8 lg:grid-rows-2 lg:gap-4">
          {skills.map((s, i) => (
            <div key={s.k} className="flex flex-col justify-center border-l-2 border-white/[0.07] bg-white/[0.015] py-3 pl-4 pr-3 transition-colors hover:border-ember-500/70 hover:bg-white/[0.04]">
              <div className="eyebrow truncate">{t(s.k)}</div>
              <div className="mt-1 font-display text-xl font-bold text-white xl:text-2xl"><NumberTicker value={s.v} decimals={s.d} />{s.u}</div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, s.bar ?? s.v)}%` }} transition={{ duration: 1.2, delay: 0.3 + i * 0.05, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-gradient-to-r from-ember-600 to-amber-300" />
              </div>
            </div>
          ))}
        </div>

        {medals && <div className="glass flex items-center overflow-hidden rounded-md py-3 lg:col-span-12">
          <div className="hidden shrink-0 border-r border-white/[0.06] px-5 sm:block">
            <div className="eyebrow">{t('Medals')}</div>
            <div className="font-display text-xl font-bold text-white">22</div>
          </div>
          <div className="min-w-0 flex-1 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
            <Marquee duration="45s" repeat={3}>
              {MEDALS.map((m, i) => <img key={i} src={m} alt={`Medal ${i + 1}`} className="h-10 w-auto opacity-85 drop-shadow-[0_4px_10px_rgba(0,0,0,.6)] transition hover:scale-125 hover:opacity-100" />)}
            </Marquee>
          </div>
        </div>}
      </Reveal>
      <ProfileExtra lt={lt} />
      <div className="shrink-0 px-1 text-[11px] text-zinc-500 lg:hidden">{t('Source: Leetify · updated')} {fdate(lt.fetchedAt, lang)}</div>
    </div>
  )
}
