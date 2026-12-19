import { motion } from 'motion/react'
import { Crosshair, Flame, Handshake, ShieldCheck, Swords } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { fmt, isn, mapName } from '@/lib/format'
import type { Leetify } from '@/lib/types'
import { mapImg } from '@/data/maps'
import { SpotlightCard } from '@/components/fx/SpotlightCard'
import { NumberTicker } from '@/components/fx/NumberTicker'
import { Tooltip } from '@/components/ui/tooltip'
import { RankBadge } from '@/components/cs/RankBadge'

/* CS2 Competitive skill groups 1–18 */
export const SKILL = ['', 'S I', 'S II', 'S III', 'S IV', 'SE', 'SEM', 'GN I', 'GN II', 'GN III', 'GNM', 'MG I', 'MG II', 'MGE', 'DMG', 'LE', 'LEM', 'SMFC', 'GE']
const SKILL_FULL = ['', 'Silver I', 'Silver II', 'Silver III', 'Silver IV', 'Silver Elite', 'Silver Elite Master', 'Gold Nova I', 'Gold Nova II', 'Gold Nova III', 'Gold Nova Master', 'Master Guardian I', 'Master Guardian II', 'Master Guardian Elite', 'Distinguished Master Guardian', 'Legendary Eagle', 'Legendary Eagle Master', 'Supreme Master First Class', 'The Global Elite']
const skillCol = (r: number) => (r >= 17 ? '#e4ae39' : r >= 15 ? '#eb4b4b' : r >= 11 ? '#d32ce6' : r >= 7 ? '#8847ff' : '#b0c3d9')

/* Leetify ratings are fractions; Leetify shows them ×100 with a sign */
const lr = (v?: number) => (isn(v) ? v * 100 : null)
const signed = (v: number | null) => (v == null ? '—' : (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2))

function Stat({ l, v, u = '', d = 1, bar, hint }: { l: string; v?: number; u?: string; d?: number; bar?: number; hint?: string }) {
  const body = (
    <div className="min-w-0">
      <div className="truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{l}</div>
      <div className="font-display text-lg font-bold leading-tight text-white tabular-nums">{isn(v) ? <><NumberTicker value={v} decimals={d} />{u}</> : '—'}</div>
      {bar != null && (
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.max(0, Math.min(100, bar))}%` }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }} className="h-full rounded-full bg-gradient-to-r from-ember-600 to-amber-300" />
        </div>
      )}
    </div>
  )
  return hint ? <Tooltip content={hint}>{body}</Tooltip> : body
}

function Group({ icon: Icon, title, children }: { icon: typeof Flame; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md bg-black/25 p-3.5">
      <div className="mb-2.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-300"><Icon className="size-3.5 text-ember-400" />{title}</div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">{children}</div>
    </div>
  )
}

export function ProfileExtra({ lt }: { lt: Leetify }) {
  const { t, lang } = useI18n()
  const r = lt.ranks, ra = lt.rating, s = lt.stats
  const since = lt.first_match_date ? new Date(lt.first_match_date) : null
  const sinceTxt = since ? since.toLocaleDateString(lang === 'lt' ? 'lt-LT' : 'en-GB', { year: 'numeric', month: 'long' }) : null
  const comp = (r.competitive || []).filter((c) => c.r > 0).sort((a, b) => b.r - a.r)
  const ratings = [
    { k: 'Clutch', v: lr(ra.clutch) },
    { k: 'Opening duels', v: lr(ra.opening) },
    { k: 'CT side', v: lr(ra.ct_leetify) },
    { k: 'T side', v: lr(ra.t_leetify) },
  ]

  return (
    <div className="grid gap-3 lg:grid-cols-12 lg:gap-4">
      {/* career strip */}
      <div className="glass flex flex-wrap items-center gap-x-6 gap-y-3 rounded-md px-5 py-3.5 lg:col-span-12">
        {sinceTxt && <div><div className="eyebrow">{t('Playing since')}</div><div className="font-display text-lg font-bold text-white">{sinceTxt}</div></div>}
        <div><div className="eyebrow">{t('Matches tracked')}</div><div className="font-display text-lg font-bold text-white">{fmt(lt.total_matches || 0)}</div></div>
        {isn(r.wingman) && r.wingman > 0 && <div className="flex items-center gap-2.5"><RankBadge rank={r.wingman} wingman className="h-10 w-24" /><div><div className="eyebrow">Wingman</div><div className="font-display text-lg font-bold" style={{ color: skillCol(r.wingman) }}>{SKILL_FULL[r.wingman] || r.wingman}</div></div></div>}
        {isn(r.renown) && r.renown > 0 && <div><div className="eyebrow">Renown</div><div className="font-display text-lg font-bold text-white">{fmt(r.renown)}</div></div>}
        <div className="ml-auto inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-bold" style={{ color: lt.bans ? '#f87171' : '#34d399', background: lt.bans ? 'rgba(248,113,113,.1)' : 'rgba(52,211,153,.1)' }}>
          <ShieldCheck className="size-4" />{lt.bans ? t('Has bans on record') : t('No VAC / game bans')}
        </div>
      </div>

      {/* competitive rank per map */}
      {comp.length > 0 && (
        <div className="lg:col-span-12">
          <div className="mb-2 flex items-baseline gap-2 px-1"><span className="text-sm font-bold text-white">{t('Competitive rank by map')}</span><span className="text-[11px] text-zinc-500">{t('maps without a rank are hidden')}</span></div>
          <div className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 ${comp.length <= 4 ? "lg:grid-cols-4" : "lg:grid-cols-6"}`}>
            {comp.map((c, i) => (
              <motion.div key={c.m} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="relative h-28 overflow-hidden rounded-md border border-white/[0.06]">
                {mapImg(c.m) && <img src={mapImg(c.m)!} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-white">{mapName(c.m)}</div>
                    <div className="truncate text-[10px] text-zinc-400">{SKILL_FULL[c.r]}</div>
                  </div>
                  <RankBadge rank={c.r} className="h-10 w-[6.2rem] shrink-0 drop-shadow-[0_4px_10px_rgba(0,0,0,.8)]" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* extra Leetify ratings */}
      <SpotlightCard className="flex flex-col p-5 lg:col-span-4">
        <div className="flex items-center gap-2"><Crosshair className="size-4 text-ember-400" /><span className="eyebrow !text-zinc-300">{t('Leetify ratings')}</span></div>
        <div className="mt-3 grid flex-1 auto-rows-fr grid-cols-2 gap-2.5">
          {ratings.map((x) => (
            <div key={x.k} className="flex flex-col justify-center rounded-md bg-black/25 px-3 py-2.5">
              <div className="eyebrow">{t(x.k)}</div>
              <div className="font-display text-2xl font-bold tabular-nums" style={{ color: x.v == null ? '#71717a' : x.v >= 0 ? '#34d399' : '#f87171' }}>{signed(x.v)}</div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 text-[11px] leading-snug text-zinc-500">{t('Above 0 means better than an average player of the same rank.')}</div>
      </SpotlightCard>

      {/* utility & teamplay */}
      <SpotlightCard className="p-5 lg:col-span-8">
        <div className="flex items-center gap-2"><Flame className="size-4 text-ember-400" /><span className="eyebrow !text-zinc-300">{t('Utility & teamplay')}</span></div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <Group icon={Flame} title={t('Flashbangs')}>
            <Stat l={t('Blind time')} v={s.flashbang_hit_foe_avg_duration} u=" s" hint={t('Average time an enemy stays blind')} />
            <Stat l={t('Enemies per flash')} v={s.flashbang_hit_foe_per_flashbang} d={2} />
            <Stat l={t('Flash → kill')} v={s.flashbang_leading_to_kill} u="%" />
            <Stat l={t('Teammates flashed')} v={s.flashbang_hit_friend_per_flashbang} d={2} hint={t('Per flash thrown')} />
          </Group>
          <Group icon={Swords} title={t('Grenades')}>
            <Stat l={t('HE damage to enemies')} v={s.he_foes_damage_avg} />
            <Stat l={t('HE damage to team')} v={s.he_friends_damage_avg} d={2} />
            <Stat l={t('Flashes per game')} v={s.flashbang_thrown} />
            <Stat l={t('Unused utility on death')} v={s.utility_on_death_avg} d={0} u=" $" hint={t('Value of grenades left when dying')} />
          </Group>
          <Group icon={Handshake} title={t('Trades')}>
            <Stat l={t('Avenges teammates')} v={s.trade_kills_success_percentage} u="%" bar={s.trade_kills_success_percentage} />
            <Stat l={t('Gets avenged')} v={s.traded_deaths_success_percentage} u="%" bar={s.traded_deaths_success_percentage} />
            <Stat l={t('Trade chances / round')} v={s.trade_kill_opportunities_per_round} d={2} />
          </Group>
          <Group icon={Crosshair} title={t('Aggressive openings')}>
            <Stat l={t('CT side')} v={s.ct_opening_aggression_success_rate} u="%" bar={s.ct_opening_aggression_success_rate} />
            <Stat l={t('T side')} v={s.t_opening_aggression_success_rate} u="%" bar={s.t_opening_aggression_success_rate} />
          </Group>
        </div>
      </SpotlightCard>
    </div>
  )
}
