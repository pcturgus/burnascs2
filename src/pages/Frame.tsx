// Shared page frame for the players area: CS2 top bar + map backdrop + smooth scroll.
import { motion } from 'motion/react'
import { LogIn, Users } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { LOGIN_URL, type Profile } from '@/lib/account'
import { BackdropProvider } from '@/components/cs/Backdrop'
import { LangToggle } from '@/components/cs/Chrome'
import { ScrollArea } from '@/components/fx/ScrollArea'
import { BrandIcon } from '@/components/fx/BrandIcon'

export function Avatar({ src, name, className }: { src?: string | null; name: string; className?: string }) {
  return src
    ? <img src={src} alt="" className={cn('rounded-[4px] object-cover ring-1 ring-white/15', className)} />
    : <span aria-hidden className={cn('grid place-items-center rounded-[4px] bg-ember-500/20 font-display font-bold uppercase text-ember-300 ring-1 ring-white/15', className)}>{name.slice(0, 1)}</span>
}

export function SteamButton({ className, label }: { className?: string; label?: string }) {
  const { t } = useI18n()
  return (
    <a href={LOGIN_URL} className={cn('inline-flex h-10 items-center gap-2 rounded-md bg-ember-500 px-4 font-display text-[15px] font-bold uppercase tracking-wide text-[#1a1206] shadow-[0_8px_30px_-10px] shadow-ember-500/80 transition hover:bg-ember-400', className)}>
      <BrandIcon name="steam" className="size-4" />{label || t('Sign in with Steam')}
    </a>
  )
}

export function Frame({ me, active, center, baseMap = 'de_mirage', children, wide }: {
  me: { loading: boolean; user: Profile | null; db: boolean }
  active?: 'players' | 'me'
  center?: React.ReactNode
  baseMap?: string
  wide?: boolean
  children: React.ReactNode
}) {
  const { t } = useI18n()
  return (
    <BackdropProvider baseMap={baseMap} dim={0.45}>
      <div className="noise relative z-10 flex h-[100svh] flex-col overflow-hidden">
        <motion.header
          initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          className="relative z-30 shrink-0 border-b border-white/[0.07] bg-[linear-gradient(180deg,rgba(8,11,16,.92),rgba(13,17,23,.75))] backdrop-blur-xl"
        >
          <div className="flex h-14 items-center gap-3 px-3 lg:h-16 lg:px-6">
            <a href="/" className="flex items-center gap-3" aria-label="Burnas">
              <img src="/img/avatar.webp" alt="" className="size-9 rounded-[4px] object-cover ring-1 ring-white/15 lg:size-10" />
              <span className="hidden font-display text-xl font-bold uppercase leading-none tracking-wide text-white sm:block">Burnas</span>
            </a>
            <a href="/zaidejai" className={cn('relative ml-2 hidden h-full items-center gap-2 px-3 font-display text-[15px] font-semibold uppercase tracking-wide md:flex', active === 'players' ? 'text-white' : 'text-slate-400 hover:text-white')}>
              <Users className="size-4" />{t('Players')}
              {active === 'players' && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-sm bg-ember-500 shadow-[0_0_16px_1px_#e0a23a]" />}
            </a>
            <div className="mx-auto flex h-full min-w-0 items-stretch">{center}</div>
            <div className="ml-auto flex items-center gap-2">
              {me.user ? (
                <a href="/profilis" className={cn('flex h-10 items-center gap-2 rounded-md border px-2 pr-3 font-display text-sm font-semibold uppercase', active === 'me' ? 'border-ember-500/60 bg-ember-500/10 text-white' : 'border-white/10 bg-white/[0.03] text-slate-200 hover:text-white')}>
                  <Avatar src={me.user.avatar} name={me.user.name} className="size-7 text-sm" />
                  <span className="hidden max-w-[140px] truncate sm:inline">{me.user.name}</span>
                </a>
              ) : !me.loading && me.db ? (
                <SteamButton className="h-9 px-3 text-sm" label={t('Sign in')} />
              ) : null}
              <LangToggle />
            </div>
          </div>
        </motion.header>
        <main className="relative min-h-0 flex-1">
          <ScrollArea className="h-full" innerClassName={cn('mx-auto min-h-full px-3 pb-16 pt-4 lg:px-6 lg:pt-6', wide ? 'max-w-[1800px]' : 'max-w-[1280px]')}>
            {children}
          </ScrollArea>
        </main>
      </div>
    </BackdropProvider>
  )
}

export function LoginHint() {
  const { t } = useI18n()
  return (
    <div className="glass mx-auto mt-10 flex max-w-xl flex-col items-center gap-4 rounded-lg p-8 text-center">
      <LogIn className="size-8 text-ember-400" />
      <h1 className="font-display text-3xl font-bold uppercase text-white">{t('Sign in to create your profile')}</h1>
      <p className="text-slate-300">{t('Steam only confirms the account is yours. We never see your password.')}</p>
      <SteamButton />
    </div>
  )
}

export function LeetifyCredit({ className }: { className?: string }) {
  const { t } = useI18n()
  return (
    <div className={cn('text-[12px] text-slate-400', className)}>
      {t('Stats')}: <a href="https://leetify.com/" target="_blank" rel="noopener" className="font-semibold text-ember-400 hover:text-ember-300">Data Provided by Leetify</a>
      <span className="mx-2 text-slate-600">|</span><a href="/privatumas" className="hover:text-white">{t('Privacy policy')}</a>
    </div>
  )
}
