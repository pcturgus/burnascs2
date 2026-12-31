import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowDown, ArrowUp, Dices, ExternalLink, Gem, Layers, Palette, Shirt, Sparkles, TrendingDown, Wand2 } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { Reveal } from '@/components/fx/Reveal'
import { PanelHeader } from './PanelHeader'
import { combos, loadout, setItems, prepare, SETS, THEMES, WEAR_NAME, type ComboMode, type Fp, type MItem, type Skin, type Theme } from '@/lib/skinlab'

function Empty({ text }: { text: string }) {
  return <div className="grid min-h-[140px] place-items-center px-4 text-center text-sm text-zinc-500">{text}</div>
}

type Move = { name: string; skin: string; wear: string | null; st: boolean; sv: boolean; img: string | null; price: number; prev: number; ch: number; vol: number; url: string | null }
const eur = (n: number) => new Intl.NumberFormat('lt-LT', { style: 'currency', currency: 'EUR', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n)

function MoveCard({ x, i }: { x: Move; i: number }) {
  const [ok, setOk] = useState(false)
  const down = x.ch < 0
  const col = down ? '#f87171' : '#34d399'
  const [weapon, ...rest] = x.skin.split(' | ')
  const Wrap = (x.url ? 'a' : 'div') as 'a'
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }}>
      <Wrap {...(x.url ? { href: x.url, target: '_blank', rel: 'noopener' } : {})} title={x.name}
        className="group relative block overflow-hidden rounded-md border border-white/[0.06] bg-gradient-to-b from-white/[0.04] to-black/30 p-3 transition-colors hover:border-white/20"
        style={{ boxShadow: `inset 0 -2px 0 ${col}` }}>
        <span className="absolute right-2 top-2 z-10 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-display text-sm font-bold tabular-nums" style={{ color: col, background: down ? 'rgba(248,113,113,.12)' : 'rgba(52,211,153,.12)' }}>
          {down ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />}{Math.abs(x.ch).toFixed(1)}%
        </span>
        <div className="absolute inset-x-0 top-6 mx-auto h-16 w-24 rounded-full blur-2xl" style={{ background: col, opacity: 0.1 }} />
        <div className="relative h-20">
          {!ok && <div className="absolute inset-x-6 inset-y-3 animate-pulse rounded-md bg-white/[0.05]" />}
          {x.img && <img src={x.img} alt="" decoding="async" loading="lazy" onLoad={() => setOk(true)} className={cn('h-20 w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,.6)] transition duration-500 group-hover:scale-105', ok ? 'opacity-100' : 'opacity-0')} />}
        </div>
        <div className="relative mt-2 truncate text-[10px] uppercase tracking-wider text-zinc-500">{weapon}</div>
        <div className="relative truncate text-[13px] font-semibold text-white">{rest.join(' | ') || weapon}</div>
        <div className="relative flex items-center gap-1.5 text-[10px] text-zinc-500">
          {x.st && <span className="font-bold text-orange-400">StatTrak™</span>}
          {x.sv && <span className="font-bold text-yellow-300">Souvenir</span>}
          <span className="truncate">{x.wear || ''}</span>
        </div>
        <div className="relative mt-1.5 flex items-baseline gap-2">
          <span className="font-display text-lg font-bold tabular-nums text-white">{eur(x.price)}</span>
          <span className="text-[11px] tabular-nums text-zinc-500 line-through">{eur(x.prev)}</span>
        </div>
      </Wrap>
    </motion.div>
  )
}

function Market() {
  const { t } = useI18n()
  const [tab, setTab] = useState<'drops' | 'rises'>('drops')
  const [more, setMore] = useState(false)
  const [s, set] = useState<{ d: { drops: Move[]; rises: Move[]; fetchedAt: string } | null; err: boolean }>({ d: null, err: false })
  useEffect(() => {
    fetch('/api/skins').then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => set({ d, err: false }), () => set({ d: null, err: true }))
  }, [])
  const list = s.d ? s.d[tab] : []
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-1">
        {([['drops', t('Biggest drops')], ['rises', t('Biggest rises')]] as const).map(([k, l]) => (
          <button key={k} onClick={() => { setTab(k); setMore(false) }} className={cn('relative inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-sm font-bold uppercase tracking-wide transition-colors', tab === k ? 'text-white' : 'text-zinc-500 hover:text-zinc-300')}>
            {k === 'drops' ? <ArrowDown className="size-3.5 text-red-400" /> : <ArrowUp className="size-3.5 text-emerald-400" />}{l}
            {tab === k && <motion.span layoutId="skin-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-ember-500" />}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-zinc-500">{t('Last 24 h vs 7-day median price')}</span>
      </div>
      {s.err ? <Empty text={t('Skin prices are unavailable right now.')} /> : !s.d ? (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-48 animate-pulse rounded-md bg-white/[0.04]" />)}</div>
      ) : list.length === 0 ? <Empty text={t('No big price moves today.')} /> : (
        <>
          <div key={tab} className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {list.slice(0, more ? 24 : 12).map((x, i) => <MoveCard key={x.name} x={x} i={i} />)}
          </div>
          {list.length > 12 && (
            <div className="mt-3 flex justify-center">
              <button onClick={() => setMore((m) => !m)} className="rounded-full border border-white/10 px-4 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white">{more ? t('Show less') : t('Show more')} ({list.length})</button>
            </div>
          )}
        </>
      )}
      <div className="mt-2.5 text-[11px] text-zinc-600">{t('Prices: Skinport sales, updated every few hours. Click a skin to open it on Skinport.')}</div>
    </div>
  )
}


/* ---------- shared data: Skinport prices + build-time colour fingerprints ---------- */
let marketP: Promise<{ skins: Skin[]; colours: boolean }> | null = null
function useMarket() {
  const [s, set] = useState<{ d: { skins: Skin[]; colours: boolean } | null; err: boolean }>({ d: null, err: false })
  useEffect(() => {
    if (!marketP) marketP = Promise.all([
      fetch('/api/market').then((r) => (r.ok ? r.json() : Promise.reject())),
      fetch('/data/skin-colors.json').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ]).then(([m, fps]: [{ items: MItem[] }, Record<string, Fp>]) => ({ skins: prepare(m.items, fps), colours: Object.keys(fps).length > 50 }))
    marketP.then((d) => set({ d, err: false }), () => { marketP = null; set({ d: null, err: true }) })
  }, [])
  return s
}

const eur0 = (n: number) => new Intl.NumberFormat('lt-LT', { style: 'currency', currency: 'EUR', maximumFractionDigits: n >= 100 ? 0 : 2 }).format(n)

function SkinImg({ s, className }: { s: Skin; className?: string }) {
  const [ok, setOk] = useState(false)
  return (
    <div className={cn('relative', className)}>
      {!ok && <div className="absolute inset-[15%] animate-pulse rounded-md bg-white/[0.05]" />}
      <img src={s.i} alt="" loading="lazy" decoding="async" onLoad={() => setOk(true)} className={cn('size-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,.6)] transition-opacity duration-500', ok ? 'opacity-100' : 'opacity-0')} />
    </div>
  )
}

function ItemLine({ s, slot }: { s: Skin; slot?: string }) {
  const { t } = useI18n()
  return (
    <a href={s.url || undefined} target="_blank" rel="noopener" className="group flex min-w-0 items-center gap-3 rounded-md bg-black/25 p-2 pr-3 transition-colors hover:bg-white/[0.05]" style={{ boxShadow: `inset 2px 0 0 ${s.r || '#8b98a9'}` }}>
      <SkinImg s={s} className="h-12 w-16 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[10px] uppercase tracking-wider text-zinc-500">{slot ? t(slot) : s.w}</div>
        <div className="truncate text-[13px] font-semibold text-white">{slot && s.c !== 'w' ? s.n : s.p}</div>
        <div className="truncate text-[10px] text-zinc-500">{WEAR_NAME[s.wear]}</div>
      </div>
      <div className="shrink-0 font-display text-base font-bold tabular-nums text-ember-300">{eur0(s.price)}</div>
    </a>
  )
}

/* budget slider on a log scale */
const B_MIN = 20, B_MAX = 20000
const toB = (v: number) => Math.round(B_MIN * Math.pow(B_MAX / B_MIN, v / 100) / 10) * 10
const fromB = (b: number) => (Math.log(b / B_MIN) / Math.log(B_MAX / B_MIN)) * 100
function Controls({ theme, setTheme, budget, setBudget, extra }: { theme: Theme; setTheme: (t: Theme) => void; budget: number; setBudget: (b: number) => void; extra?: React.ReactNode }) {
  const { t } = useI18n()
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {THEMES.map((x) => (
          <button key={x.id} onClick={() => setTheme(x.id)} title={t(x.label)}
            className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors', theme === x.id ? 'border-ember-500/70 bg-ember-500/15 text-white' : 'border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200')}>
            <span className="size-3 rounded-full ring-1 ring-white/20" style={{ background: x.sw }} />{t(x.label)}
          </button>
        ))}
      </div>
      <label className="flex min-w-[260px] flex-1 items-center gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{t('Budget')}</span>
        <input type="range" min={0} max={100} step={0.5} value={fromB(budget)} onChange={(e) => setBudget(toB(+e.target.value))} className="h-1 flex-1 cursor-pointer accent-[#e0a23a]" />
        <span className="w-20 text-right font-display text-lg font-bold tabular-nums text-white">{eur0(budget)}</span>
      </label>
      {extra}
    </div>
  )
}

function NoColours() {
  const { t } = useI18n()
  return <Empty text={t('Colour data is still being prepared. It appears after the next site deploy.')} />
}

/* show `step` more items whenever the sentinel scrolls into view (with a button as fallback) */
function useMore(total: number, key: unknown, step = 12) {
  const [n, setN] = useState(step)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => setN(step), [key, step])
  useEffect(() => {
    const el = ref.current
    if (!el || n >= total) return
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) setN((x) => Math.min(total, x + step)) }, { rootMargin: '400px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [n, total, step])
  return { n, ref, more: () => setN((x) => Math.min(total, x + step)) }
}
function MoreBar({ m, total }: { m: ReturnType<typeof useMore>; total: number }) {
  const { t } = useI18n()
  if (m.n >= total) return total > 12 ? <div className="py-4 text-center text-[11px] text-zinc-600">{t('That is all')} · {total}</div> : null
  return (
    <div ref={m.ref} className="flex justify-center py-4">
      <button onClick={m.more} className="rounded-full border border-white/10 px-4 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white">{t('Show more')} ({total - m.n})</button>
    </div>
  )
}

/* ---------- 1. knife + gloves combos ---------- */
function Seg<T extends string>({ value, set, options }: { value: T; set: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="inline-flex rounded-md border border-white/10 p-0.5">
      {options.map(([v, l]) => (
        <button key={v} onClick={() => set(v)} className={cn('rounded px-2.5 py-1 text-xs font-semibold transition-colors', value === v ? 'bg-ember-500/20 text-white' : 'text-zinc-400 hover:text-zinc-200')}>{l}</button>
      ))}
    </div>
  )
}
function RollBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return <button onClick={onClick} className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-ember-500/60 hover:text-white"><Dices className="size-3.5" />{label}</button>
}

function Combos({ skins, colours }: { skins: Skin[]; colours: boolean }) {
  const { t } = useI18n()
  const [theme, setTheme] = useState<Theme>('all')
  const [budget, setBudget] = useState(400)
  const [mode, setMode] = useState<ComboMode>('closest')
  const [seed, setSeed] = useState(0)
  const list = useMemo(() => (colours ? combos(skins, theme, budget, mode, seed) : []), [skins, theme, budget, mode, seed, colours])
  const more = useMore(list.length, list)
  return (
    <div>
      <Controls theme={theme} setTheme={(x) => { setTheme(x); setSeed(0) }} budget={budget} setBudget={(b) => { setBudget(b); setSeed(0) }}
        extra={<div className="flex flex-wrap items-center gap-2">
          <Seg value={mode} set={(m) => { setMode(m); setSeed(0) }} options={[['closest', t('Use my budget')], ['cheap', t('Cheapest')], ['match', t('Best match')]]} />
          <RollBtn onClick={() => setSeed((x) => x + 1)} label={t('Other combos')} />
        </div>} />
      {!colours ? <NoColours /> : list.length === 0 ? <Empty text={t('No matching combo for this budget. Try a bigger budget or another colour.')} /> : (
        <>
        <div className="mb-2 text-[11px] text-zinc-500">{t('Found')} <b className="text-zinc-300">{list.length}</b> {t('matching combos')}</div>
        <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {list.slice(0, more.n).map((c, i) => (
            <motion.div key={c.g.n + c.g.wear + c.k.n + c.k.wear} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: (i % 12) * 0.03 }}
              className="relative overflow-hidden rounded-md border border-white/[0.06] bg-gradient-to-br from-white/[0.04] to-black/30 p-3">
              <div className="absolute -right-6 -top-6 size-28 rounded-full blur-3xl" style={{ background: c.k.fp?.x || '#888', opacity: 0.25 }} />
              <div className="relative flex items-center gap-2">
                <a href={c.g.url || undefined} target="_blank" rel="noopener" className="flex-1"><SkinImg s={c.g} className="h-24" /></a>
                <span className="font-display text-xl font-bold text-zinc-600">+</span>
                <a href={c.k.url || undefined} target="_blank" rel="noopener" className="flex-1"><SkinImg s={c.k} className="h-24" /></a>
              </div>
              <div className="relative mt-2 grid grid-cols-2 gap-3 text-[12px]">
                <div className="min-w-0"><div className="truncate font-semibold text-white">{c.g.n}</div><div className="truncate text-[10px] text-zinc-500">{WEAR_NAME[c.g.wear]} · {eur0(c.g.price)}</div></div>
                <div className="min-w-0 text-right"><div className="truncate font-semibold text-white">{c.k.n}</div><div className="truncate text-[10px] text-zinc-500">{WEAR_NAME[c.k.wear]} · {eur0(c.k.price)}</div></div>
              </div>
              <div className="relative mt-2 flex items-center justify-between border-t border-white/[0.06] pt-2">
                <span className="text-[11px] text-zinc-500">{t('Match')} <b className="text-emerald-400">{Math.round(c.score * 100)}%</b></span>
                <span className="font-display text-xl font-bold tabular-nums text-ember-300">{eur0(c.total)}</span>
              </div>
            </motion.div>
          ))}
        </div>
        <MoreBar m={more} total={list.length} />
        </>
      )}
    </div>
  )
}

/* ---------- 2. full loadout by budget ---------- */
function Toggle({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <button onClick={() => set(!on)} className={cn('inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors', on ? 'border-ember-500/60 bg-ember-500/10 text-white' : 'border-white/10 text-zinc-500 line-through')}>
      <span className={cn('size-2 rounded-full', on ? 'bg-ember-400' : 'bg-zinc-600')} />{label}
    </button>
  )
}

function Loadouts({ skins, colours }: { skins: Skin[]; colours: boolean }) {
  const { t } = useI18n()
  const [theme, setTheme] = useState<Theme>('blue')
  const [budget, setBudget] = useState(600)
  const [seed, setSeed] = useState(1)
  const [knife, setKnife] = useState(true)
  const [gloves, setGloves] = useState(true)
  const [rolls, setRolls] = useState<number[]>([])
  const reset = () => setRolls([])
  const lo = useMemo(() => (colours ? loadout(skins, theme, budget, { knife, gloves, seed, rolls }) : null), [skins, theme, budget, seed, colours, knife, gloves, rolls])
  return (
    <div>
      <Controls theme={theme} setTheme={(x) => { setTheme(x); reset() }} budget={budget} setBudget={(b) => { setBudget(b); reset() }}
        extra={<div className="flex flex-wrap items-center gap-2">
          <Toggle on={knife} set={(v) => { setKnife(v); reset() }} label={t('Knife')} />
          <Toggle on={gloves} set={(v) => { setGloves(v); reset() }} label={t('Gloves')} />
          <RollBtn onClick={() => { setSeed((s) => s + 1); reset() }} label={t('Another option')} />
        </div>} />
      {!colours ? <NoColours /> : !lo ? null : (
        <>
          {lo.note && <div className="mb-3 rounded-md bg-amber-500/10 px-3 py-2 text-xs text-amber-300">{t(lo.note === 'no-knife' ? 'Budget is too small for a knife, so the loadout has no knife.' : 'Budget is too small for a knife and gloves, so they are left out.')}</div>}
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            {lo.slots.map((x, i) => x.s ? (
              <div key={x.id} className="group relative">
                <ItemLine s={x.s} slot={x.label} />
                <button onClick={() => setRolls((r) => { const n = r.slice(); n[i] = (n[i] || 0) + 1; return n })} title={t('Re-roll this slot')}
                  className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded bg-black/60 text-zinc-400 opacity-0 transition-opacity hover:text-white group-hover:opacity-100 focus-visible:opacity-100 [@media(pointer:coarse)]:opacity-100">
                  <Dices className="size-3.5" />
                </button>
              </div>
            ) : (
              <div key={x.id} className="flex items-center gap-3 rounded-md border border-dashed border-white/10 p-2 text-xs text-zinc-600"><div className="grid h-12 w-16 place-items-center">—</div>{t(x.label)}: {(x.id === 'knife' && !knife) || (x.id === 'gloves' && !gloves) ? t('turned off') : t('nothing in this colour')}</div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-baseline justify-end gap-3">
            <span className="mr-auto text-[11px] text-zinc-500">{t('Hover a slot and press the dice to change just that item.')}</span>
            <span className="text-[11px] uppercase tracking-wider text-zinc-500">{t('Total')}</span>
            <span className="font-display text-2xl font-bold tabular-nums text-ember-300">{eur0(lo.total)}</span>
            <span className="text-[11px] text-zinc-600">/ {eur0(budget)}</span>
          </div>
        </>
      )}
    </div>
  )
}

/* ---------- 3. themed sets ---------- */
function Sets({ skins }: { skins: Skin[] }) {
  const { t } = useI18n()
  const avail = useMemo(() => SETS.filter((p) => skins.some((s) => s.p === p)), [skins])
  const [p, setP] = useState(avail[0] || 'Asiimov')
  const set = useMemo(() => setItems(skins, p), [skins, p])
  const more = useMore(set.list.length, p, 24)
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {avail.map((x) => (
          <button key={x} onClick={() => setP(x)} className={cn('rounded-full border px-3 py-1 text-xs font-semibold transition-colors', p === x ? 'border-ember-500/70 bg-ember-500/15 text-white' : 'border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200')}>{x}</button>
        ))}
      </div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <div><span className="text-[11px] uppercase tracking-wider text-zinc-500">{t('Guns only')} </span><span className="font-display text-xl font-bold tabular-nums text-white">{eur0(set.gunsTotal)}</span><span className="text-[11px] text-zinc-500"> · {set.guns.length} {t('items')}</span></div>
        {set.list.length > set.guns.length && <div><span className="text-[11px] uppercase tracking-wider text-zinc-500">{t('With knives & gloves')} </span><span className="font-display text-xl font-bold tabular-nums text-ember-300">{eur0(set.total)}</span><span className="text-[11px] text-zinc-500"> · {set.list.length} {t('items')}</span></div>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
        {set.list.slice(0, more.n).map((s) => <ItemLine key={s.n} s={s} />)}
      </div>
      <MoreBar m={more} total={set.list.length} />
      <div className="mt-2 text-[11px] text-zinc-600">{t('Cheapest available wear of each item. Only the main rifles and pistols plus knives and gloves are included.')}</div>
    </div>
  )
}

const TABS = [
  { id: 'market', label: 'Price moves', icon: TrendingDown },
  { id: 'combo', label: 'Knife + gloves', icon: Palette },
  { id: 'loadout', label: 'Loadout builder', icon: Wand2 },
  { id: 'sets', label: 'Sets', icon: Layers },
] as const

export function SkinsPanel() {
  const { t } = useI18n()
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('market')
  const m = useMarket()
  return (
    <div className="flex flex-col gap-3 lg:gap-4">
      <PanelHeader index="09" eyebrow={t('Skins')} title={t('Skin lab')} accent="#e0a23a" />
      <Reveal className="glass rounded-md p-4">
        <div>
          <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto border-b border-white/[0.06] pb-px">
            {TABS.map((x) => (
              <button key={x.id} onClick={() => setTab(x.id)} className={cn('relative inline-flex shrink-0 items-center gap-1.5 px-3 py-2 font-display text-sm font-bold uppercase tracking-wide transition-colors', tab === x.id ? 'text-white' : 'text-zinc-500 hover:text-zinc-300')}>
                <x.icon className="size-3.5" />{t(x.label)}
                {tab === x.id && <motion.span layoutId="lab-tab" className="absolute inset-x-2 -bottom-px h-0.5 bg-ember-500" />}
              </button>
            ))}
          </div>
          {tab === 'market' ? <Market /> : m.err ? <Empty text={t('Skin prices are unavailable right now.')} /> : !m.d ? (
            <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-36 animate-pulse rounded-md bg-white/[0.04]" />)}</div>
          ) : tab === 'combo' ? <Combos skins={m.d.skins} colours={m.d.colours} />
            : tab === 'loadout' ? <Loadouts skins={m.d.skins} colours={m.d.colours} />
            : <Sets skins={m.d.skins} />}
          <div className="mt-4 text-[11px] text-zinc-600">{t('Prices: Skinport (cheapest listing now), updated every few hours. Click an item to open it on Skinport.')}</div>
        </div>
      </Reveal>
    </div>
  )
}
