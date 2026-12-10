import { lazy, Suspense, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowUpRight, Check, Copy, Heart, Mouse, TrendingUp } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fdate, fmt, isn, lvlColor, lvlFromElo, premColor, sgn } from '@/lib/format'
import type { Leetify, TwitchState } from '@/lib/types'
import { CROSSHAIR_CODE, LINKS, MOUSE, RIVE_SRC } from '@/data/content'
import { SplitText } from '@/components/fx/SplitText'
import { TiltCard } from '@/components/fx/TiltCard'
import { BorderBeam } from '@/components/fx/BorderBeam'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { Magnet } from '@/components/fx/Magnet'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { LiveLottie } from '@/components/fx/LiveLottie'
import { ShinyText } from '@/components/fx/ShinyText'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { Reveal } from '@/components/fx/Reveal'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { useToast } from '@/components/ui/toast'
import { CrosshairSvg } from './SettingsPanel'
import type { TabId } from '@/App'

const RiveBadge = lazy(() => import('@/components/fx/RiveBadge'))

function MiniPremier({ lt }: { lt: Leetify }) {
  const pm = useMemo(() => (lt.recent_matches || []).filter((x) => x.rt === 11 && isn(x.r)).slice(0, 40).reverse(), [lt])
  if (pm.length < 2) return null
  const v = pm.map((x) => x.r as number)
  const mn = Math.min(...v), mx = Math.max(...v), rg = mx - mn || 1
  const W = 300, H = 90
  const pts = v.map((y, i) => [(i * W) / (v.length - 1), H - 6 - ((y - mn) / rg) * (H - 12)])
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const net = v[v.length - 1] - v[0]
  const c = premColor(v[v.length - 1])
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">{pm.length} · Premier</div>
          <div className="font-display text-2xl font-bold" style={{ color: c }}>{fmt(v[v.length - 1])}</div>
        </div>
        <div className="font-display text-lg font-bold" style={{ color: net >= 0 ? '#34d399' : '#f87171' }}>{sgn(net)}</div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-2 min-h-[60px] w-full flex-1">
        <defs><linearGradient id="mp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c} stopOpacity=".35" /><stop offset="1" stopColor={c} stopOpacity="0" /></linearGradient></defs>
        <motion.path d={`${d} L${W} ${H} L0 ${H} Z`} fill="url(#mp)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }} />
        <motion.path d={d} fill="none" stroke={c} strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.8, delay: 0.4, ease: [0.65, 0, 0.35, 1] }} />
      </svg>
    </div>
  )
}

export function Overview({ lt, tw, go }: { lt: Leetify; tw: TwitchState | null; go: (t: TabId) => void }) {
  const { t, lang } = useI18n()
  const toast = useToast()
  const [copied, setCopied] = useState(false)
  const prem = lt.ranks.premier || 0
  const elo = lt.ranks.faceit_elo || 0
  const lvl = lt.ranks.faceit || lvlFromElo(elo)

  const copy = async () => {
    try { await navigator.clipboard.writeText(CROSSHAIR_CODE); setCopied(true); toast(t('Crosshair code copied to clipboard!')); setTimeout(() => setCopied(false), 1800) }
    catch { toast(t('Unable to copy')) }
  }

  const stats = [
    { label: 'Premier', value: prem, color: premColor(prem) },
    { label: 'FACEIT ELO', value: elo, color: lvlColor(lvl) },
    { label: 'Leetify', value: lt.ranks.leetify || 0, dec: 2, color: '#22d3ee', prefix: '+' },
    { label: t('Win Rate'), value: (lt.winrate || 0) * 100, dec: 1, color: '#34d399', suffix: '%' },
  ]

  return (
    <Reveal className="grid gap-3 lg:h-full lg:min-h-[620px] lg:grid-cols-12 lg:grid-rows-[minmax(0,1fr)_auto_minmax(0,0.72fr)] lg:gap-4">
      {/* Hero */}
      <div className="relative flex flex-col justify-center overflow-hidden rounded-[1.75rem] p-5 sm:p-8 lg:col-span-8 lg:p-10">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <img src="/img/cs2-logo.webp" alt="Counter-Strike 2" className="h-5 w-auto opacity-90 sm:h-6" />
          <span className="h-4 w-px bg-white/15" />
          {tw?.live ? (
            <button onClick={() => go('twitch')} className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 py-0.5 pl-1 pr-3 text-[11px] font-bold uppercase tracking-widest text-red-300">
              <LiveLottie className="size-5" /> {t('LIVE')} · {tw.viewers ?? 0} {t('viewers')}
            </button>
          ) : (
            <span className="eyebrow">{t('Last updated')}: {fdate(lt.fetchedAt, lang)}</span>
          )}
        </div>
        <h1 className="font-display font-bold uppercase leading-[0.82] tracking-tight" style={{ fontSize: 'clamp(4rem, min(11vw, 17vh), 10rem)' }}>
          <SplitText text="BURNAS" className="drop-shadow-[0_10px_60px_rgba(255,77,31,.35)]" charClassName="text-ember-gradient" delay={0.25} stagger={0.06} />
        </h1>
        <p className="mt-4 max-w-md text-base text-zinc-300 sm:text-lg"><ShinyText>{t('Counter-Strike 2 player & streamer from Lithuania')}</ShinyText></p>
        <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Magnet>
            <Button asChild variant="twitch" size="lg">
              <a href={LINKS.twitch} target="_blank" rel="noopener">{tw?.live ? <LiveLottie className="-ml-1 size-6" /> : <BrandIcon name="twitch" />}{t('Watch live')}</a>
            </Button>
          </Magnet>
          <Magnet><ShimmerButton href={LINKS.donate} className="h-12 px-6 text-base"><Heart className="size-4 fill-current" /> {t('DONATE')}</ShimmerButton></Magnet>
          <div className="flex items-center gap-1.5 lg:ml-2">
            {(['youtube', 'steam', 'x', 'discord'] as const).map((n) => (
              <Tooltip key={n} content={n === 'x' ? 'X' : n[0].toUpperCase() + n.slice(1)}>
                <a href={LINKS[n]} target="_blank" rel="noopener" aria-label={n} className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-zinc-400 transition hover:-translate-y-0.5 hover:border-white/25 hover:text-white">
                  <BrandIcon name={n} className="size-4" />
                </a>
              </Tooltip>
            ))}
          </div>
        </div>
      </div>

      {/* Avatar */}
      <div className="flex items-center justify-center lg:col-span-4 lg:min-h-0">
        <TiltCard className="glass aspect-square w-full max-w-[300px] rounded-[2rem] p-2.5 sm:max-w-[340px] lg:h-full lg:max-h-[420px] lg:w-auto lg:max-w-full">
          <div className="relative h-full overflow-hidden rounded-[1.6rem]">
            <img src="/img/avatar.webp" alt="Burnas" className="size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
            {RIVE_SRC && <Suspense fallback={null}><RiveBadge src={RIVE_SRC} className="absolute right-3 top-3 size-16" /></Suspense>}
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4" style={{ transform: 'translateZ(40px)' }}>
              <div>
                <div className="eyebrow !text-zinc-300">Premier</div>
                <div className="font-display text-2xl font-bold sm:text-3xl" style={{ color: premColor(prem) }}><NumberTicker value={prem} delay={0.6} /></div>
              </div>
              <div className="text-right">
                <div className="eyebrow !text-zinc-300">FACEIT</div>
                <div className="flex items-center justify-end gap-1.5 font-display text-xl font-bold" style={{ color: lvlColor(lvl) }}>
                  <span className="grid size-6 place-items-center rounded-full border-2 text-xs" style={{ borderColor: lvlColor(lvl) }}>{lvl}</span>{elo}
                </div>
              </div>
            </div>
          </div>
          <BorderBeam size={240} duration={8} />
        </TiltCard>
      </div>

      {/* Ranks ribbon */}
      <button onClick={() => go('stats')} className="glass group grid grid-cols-2 overflow-hidden rounded-2xl text-left md:grid-cols-4 lg:col-span-12">
        {stats.map((s, i) => (
          <div key={s.label} className="relative border-white/[0.06] px-5 py-3.5 transition-colors group-hover:bg-white/[0.02] md:border-l md:first:border-l-0 [&:nth-child(n+3)]:border-t md:[&:nth-child(n+3)]:border-t-0">
            <div className="eyebrow">{s.label}</div>
            <div className="mt-0.5 font-display text-2xl font-bold sm:text-3xl" style={{ color: s.color }}>{s.prefix}<NumberTicker value={s.value} decimals={s.dec || 0} delay={0.5 + i * 0.1} />{s.suffix}</div>
          </div>
        ))}
      </button>

      {/* Crosshair */}
      <SpotlightCard className="flex flex-col p-5 lg:col-span-5 lg:min-h-0" color="rgba(0,255,212,.10)">
        <div className="mb-3 flex items-center justify-between">
          <span className="eyebrow !text-zinc-300">{t('Crosshair')}</span>
          <button onClick={() => go('settings')} className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400 hover:text-white">{t('More')} <ArrowUpRight className="size-3" /></button>
        </div>
        <div className="flex min-h-0 flex-1 items-center gap-4">
          <div className="relative grid aspect-square h-full max-h-28 min-h-20 place-items-center overflow-hidden rounded-2xl border border-white/10">
            <img src="/img/yt/1.webp" alt="" className="absolute inset-0 size-full object-cover opacity-70" />
            <div className="relative"><CrosshairSvg size={56} /></div>
          </div>
          <div className="grid flex-1 grid-cols-3 gap-2 text-center">
            {[['Length', '3'], ['Thick', '1'], ['Gap', '5']].map(([k, v]) => (
              <div key={k} className="tile !px-2 !py-2"><div className="eyebrow !tracking-widest">{k}</div><div className="font-display text-lg font-bold text-white">{v}</div></div>
            ))}
          </div>
        </div>
        <button onClick={copy} className="mt-3 flex h-10 items-center gap-2 rounded-xl border border-[#00ffd4]/30 bg-[#00ffd4]/10 px-3 text-left transition hover:bg-[#00ffd4]/20">
          <code className="flex-1 truncate font-mono text-[11px] text-[#00ffd4]">{CROSSHAIR_CODE}</code>
          <span className="flex items-center gap-1 text-xs font-bold text-[#00ffd4]">{copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{t(copied ? 'Copied' : 'Copy Code')}</span>
        </button>
      </SpotlightCard>

      {/* Mouse */}
      <SpotlightCard className="flex flex-col p-5 lg:col-span-3 lg:min-h-0" color="rgba(236,72,153,.12)">
        <div className="mb-3 flex items-center justify-between">
          <span className="eyebrow !text-zinc-300">{t('Mouse')}</span>
          <Mouse className="size-4 text-pink-400" />
        </div>
        <div className="grid flex-1 grid-cols-2 gap-2">
          {MOUSE.rows.slice(0, 4).map(([k, v]) => (
            <div key={k} className="tile flex flex-col justify-center !py-2"><div className="eyebrow">{t(k)}</div><div className="font-display text-xl font-bold text-white">{v}</div></div>
          ))}
        </div>
      </SpotlightCard>

      {/* Premier trend */}
      <SpotlightCard className="cursor-pointer p-5 lg:col-span-4 lg:min-h-0">
        <button onClick={() => go('matches')} className="flex h-full w-full flex-col text-left">
          <div className="mb-2 flex items-center justify-between">
            <span className="eyebrow !text-zinc-300">{t('Premier trend')}</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-400"><TrendingUp className="size-3.5" />{t('All matches')}</span>
          </div>
          <div className="min-h-0 flex-1"><MiniPremier lt={lt} /></div>
        </button>
      </SpotlightCard>
    </Reveal>
  )
}
