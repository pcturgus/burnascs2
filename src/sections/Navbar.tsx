import { useEffect, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Heart } from 'lucide-react'
import { useI18n, type Lang } from '@/lib/i18n'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { ShimmerButton } from '@/components/fx/ShimmerButton'
import { BrandIcon } from '@/components/fx/BrandIcon'
import { scrollToId, useLenis } from '@/components/fx/SmoothScroll'
import { LINKS } from '@/data/content'
import type { TwitchState } from '@/lib/types'
import { cn } from '@/lib/utils'
import { SECTIONS } from './nav'

export function useScrollSpy(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (vis) setActive(vis.target.id)
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: [0, 0.2, 0.5] },
    )
    els.forEach((e) => io.observe(e))
    return () => io.disconnect()
  }, [ids])
  return active
}

export function Navbar({ tw }: { tw: TwitchState | null }) {
  const { t, lang, setLang } = useI18n()
  const lenis = useLenis()
  const active = useScrollSpy(SECTIONS.map((s) => s.id))
  const { scrollY, scrollYProgress } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 40))

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.3, type: 'spring', stiffness: 120, damping: 18 }}
      className="fixed inset-x-0 top-3 z-50 px-3"
    >
      <nav className={cn('mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-2xl px-2.5 transition-all duration-500', scrolled ? 'glass-strong' : 'border border-transparent')}>
        <button onClick={() => scrollToId(lenis, 'home')} className="flex items-center gap-2.5 pl-1">
          <img src="/img/avatar.webp" alt="" className="size-8 rounded-lg object-cover ring-1 ring-white/15" />
          <span className="font-display text-sm font-bold uppercase tracking-[0.2em] text-white">Burnas</span>
        </button>

        <div className="relative mx-auto hidden items-center gap-0.5 lg:flex">
          {SECTIONS.slice(1).map((s) => (
            <button
              key={s.id}
              onClick={() => scrollToId(lenis, s.id)}
              className={cn('relative rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors', active === s.id ? 'text-white' : 'text-zinc-400 hover:text-white')}
            >
              {active === s.id && (
                <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-white/10 ring-1 ring-white/10" transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
              )}
              <span className="relative">{t(s.label)}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ToggleGroup type="single" value={lang} onValueChange={(v) => v && setLang(v as Lang)} aria-label="Language" className="p-0.5">
            <ToggleGroupItem value="lt" className="px-2 py-1 text-[11px]">LT</ToggleGroupItem>
            <ToggleGroupItem value="en" className="px-2 py-1 text-[11px]">EN</ToggleGroupItem>
          </ToggleGroup>
          <a href={LINKS.twitch} target="_blank" rel="noopener" className="relative hidden h-10 items-center gap-2 rounded-xl bg-[#9146ff] px-3 text-xs font-bold text-white transition hover:bg-[#a46bff] sm:inline-flex" aria-label="Twitch">
            <BrandIcon name="twitch" />
            {tw?.live && <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-red-400" /><span className="relative inline-flex size-2 rounded-full bg-red-500" /></span>}
          </a>
          <ShimmerButton href={LINKS.donate} className="h-10 px-4">
            <Heart className="size-4 fill-current" /> <span className="hidden sm:inline">{t('DONATE')}</span>
          </ShimmerButton>
        </div>
      </nav>
      <motion.div style={{ scaleX: scrollYProgress }} className={cn('mx-auto mt-1 h-[2px] max-w-6xl origin-left rounded-full bg-gradient-to-r from-ember-600 via-ember-400 to-amber-300 transition-opacity', scrolled ? 'opacity-100' : 'opacity-0')} />
    </motion.header>
  )
}

export function MobileDock() {
  const { t } = useI18n()
  const lenis = useLenis()
  const active = useScrollSpy(SECTIONS.map((s) => s.id))
  return (
    <nav className="glass-strong fixed inset-x-3 bottom-3 z-50 !bg-[#0b0b10]/90 flex items-center justify-between rounded-2xl p-1.5 lg:hidden" style={{ paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}>
      {SECTIONS.map((s) => {
        const on = active === s.id
        const Icon = s.icon
        return (
          <button key={s.id} onClick={() => scrollToId(lenis, s.id)} className="relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9px] font-semibold" style={{ color: on ? '#fff' : '#a1a1aa' }}>
            {on && <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-xl" style={{ background: s.color + '26', boxShadow: `inset 0 0 0 1px ${s.color}55` }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
            <span className="relative" style={{ color: on ? s.color : undefined }}>
              {Icon ? <Icon className="size-[18px]" /> : <BrandIcon name={s.id === 'twitch' ? 'twitch' : 'youtube'} className="size-[18px]" />}
            </span>
            <span className="relative truncate">{t(s.label)}</span>
          </button>
        )
      })}
    </nav>
  )
}
