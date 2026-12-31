import { useEffect, useMemo, useState } from 'react'
import { Check, ExternalLink, Link2, LogOut, Package, Save, Shield, SlidersHorizontal, Trash2, User } from 'lucide-react'
import { useI18n } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { leetifyUrl, logout, useMe, type Profile, type ProfileData } from '@/lib/account'
import { CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { useToast } from '@/components/ui/toast'
import { Avatar, Frame, LeetifyCredit, LoginHint } from './Frame'

type Form = { name: string; slug: string; bio: string; visible: boolean; data: Required<Pick<ProfileData, 'settings' | 'gear' | 'links'>> & { showMatches: boolean } }

const toForm = (u: Profile): Form => ({
  name: u.name, slug: u.slug, bio: u.bio || '', visible: u.visible,
  data: { settings: { ...u.data.settings }, gear: { ...u.data.gear }, links: { ...u.data.links }, showMatches: u.data.showMatches !== false },
})

function Field({ id, label, value, onChange, placeholder, hint, prefix, mono, max = 60 }: {
  id: string; label: string; value?: string; onChange: (v: string) => void; placeholder?: string; hint?: string; prefix?: string; mono?: boolean; max?: number
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="eyebrow">{label}</label>
      <div className="mt-1.5 flex h-11 items-center overflow-hidden rounded-md border border-white/10 bg-black/35 focus-within:border-ember-500/70">
        {prefix && <span className="whitespace-nowrap pl-3 text-[14px] text-slate-400">{prefix}</span>}
        <input id={id} value={value || ''} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} autoComplete="off"
          className={cn('h-full min-w-0 flex-1 bg-transparent px-3 text-[15px] text-white outline-none placeholder:text-slate-500', prefix && 'pl-0.5', mono && 'font-mono text-[13px]')} />
      </div>
      {hint && <p className="mt-1 text-[12px] text-slate-400">{hint}</p>}
    </div>
  )
}

function Switch({ label, note, on, set }: { label: string; note: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-white/[0.06] py-3 first:border-t-0">
      <div><div className="font-semibold text-white">{label}</div><div className="text-[13px] text-slate-400">{note}</div></div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)}
        className={cn('flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition', on ? 'justify-end bg-ember-500' : 'justify-start bg-white/15')}>
        <span className="size-5 rounded-full bg-white shadow" />
      </button>
    </div>
  )
}

const SECTIONS = [
  { id: 'account', label: 'Account', icon: User },
  { id: 'settings', label: 'Game settings', icon: SlidersHorizontal },
  { id: 'gear', label: 'Gear', icon: Package },
  { id: 'links', label: 'Links', icon: Link2 },
  { id: 'privacy', label: 'Privacy', icon: Shield },
]

export function EditProfile() {
  const { t } = useI18n()
  const toast = useToast()
  const me = useMe()
  const [f, setF] = useState<Form | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [saved, setSaved] = useState(false)
  const fresh = useMemo(() => new URLSearchParams(location.search).has('naujas'), [])

  useEffect(() => { if (me.user && !f) setF(toForm(me.user)) }, [me.user, f])
  useEffect(() => { document.title = t('Your profile') + ' · Burnas' }, [t])

  const up = (fn: (x: Form) => void) => setF((cur) => { if (!cur) return cur; const n = structuredClone(cur); fn(n); return n })
  const set = <K extends 'settings' | 'gear' | 'links'>(k: K, key: string) => (v: string) => up((x) => { (x.data[k] as Record<string, string>)[key] = v })

  const save = async () => {
    if (!f) return
    setBusy(true); setErr(''); setSaved(false)
    try {
      const r = await fetch('/api/me', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) {
        setErr(j.error === 'slug_taken' ? t('That profile link is already taken.') : j.error === 'slug' ? t('Profile link: 3–24 characters, only a–z, 0–9, - and _.') : j.error === 'name' ? t('Name must be at least 2 characters.') : t('Could not save. Try again.'))
        return
      }
      me.setUser(j.user); setF(toForm(j.user)); setSaved(true); toast(t('Saved'))
    } catch {
      setErr(t('Could not save. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    const r = await fetch('/api/me', { method: 'DELETE', credentials: 'same-origin' }).catch(() => null)
    if (r && r.ok) location.href = '/zaidejai'
    else toast(t('Could not delete. Try again.'))
  }

  if (me.loading) return <Frame me={me} active="me"><div className="glass h-[300px] animate-pulse rounded-lg" /></Frame>
  if (!me.db) return <Frame me={me} active="me"><div className="glass mx-auto mt-10 max-w-xl rounded-lg p-8 text-center text-slate-300">{t('Profiles are coming soon: the database is not connected yet.')}</div></Frame>
  if (!me.user || !f) return <Frame me={me} active="me"><LoginHint /></Frame>
  const u = me.user
  const s = f.data.settings, g = f.data.gear, l = f.data.links

  return (
    <Frame me={me} active="me">
      {fresh && (
        <div className="mb-4 rounded-md border border-ember-500/40 bg-ember-500/10 px-4 py-3 text-[14px] text-ember-200">
          {t('Your profile is ready. Stats load from Leetify on their own; fill in the rest below and press Save.')}
        </div>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold uppercase leading-none text-white lg:text-5xl">{t('Your profile')}</h1>
          <p className="mt-2 text-slate-300">{t('Stats come from Leetify. Here you fill in what Leetify does not know.')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={`/p/${u.slug}`} className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 px-4 font-display text-[15px] font-semibold uppercase text-white hover:bg-white/5">{t('View profile')} <ExternalLink className="size-3.5" /></a>
          <button onClick={save} disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-md bg-ember-500 px-5 font-display text-[15px] font-bold uppercase text-[#1a1206] hover:bg-ember-400 disabled:opacity-60">
            {saved ? <Check className="size-4" /> : <Save className="size-4" />}{busy ? t('Saving…') : saved ? t('Saved') : t('Save')}
          </button>
        </div>
      </div>
      {err && <div role="alert" className="mt-4 rounded-md border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">{err}</div>}

      <div className="mt-6 flex flex-wrap items-start gap-4">
        <nav aria-label={t('Sections')} className="glass flex flex-[1_1_200px] flex-col gap-1 rounded-lg p-2 lg:sticky lg:top-0">
          {SECTIONS.map((x) => (
            <a key={x.id} href={`#${x.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(x.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
              className="flex h-11 items-center gap-2.5 rounded-md px-3 font-semibold text-slate-200 hover:bg-white/5 hover:text-white">
              <x.icon className="size-4 text-ember-400" />{t(x.label)}
            </a>
          ))}
          <button onClick={logout} className="mt-2 flex h-11 items-center gap-2.5 rounded-md px-3 text-left font-semibold text-slate-400 hover:bg-white/5 hover:text-white"><LogOut className="size-4" />{t('Sign out')}</button>
        </nav>

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-4">
          <section id="account" className="glass scroll-mt-4 rounded-lg p-5">
            <CardTitle icon={<User />}>{t('Account')}</CardTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-md bg-white/[0.04] p-3">
                <Avatar src={u.avatar} name={u.name} className="size-10 text-lg" />
                <div className="min-w-0"><div className="font-semibold text-white">{t('Steam connected')}</div><div className="truncate text-[12px] text-slate-400">Steam ID {u.steamId}</div></div>
              </div>
              <div className="flex items-center gap-3 rounded-md bg-white/[0.04] p-3">
                <Check className={cn('size-5 shrink-0', u.hasLeetify ? 'text-emerald-400' : 'text-slate-500')} />
                <div className="min-w-0">
                  <div className="font-semibold text-white">{u.hasLeetify ? t('Leetify found your stats') : t('Leetify has no stats yet')}</div>
                  <a href={u.hasLeetify ? leetifyUrl(u.steamId) : 'https://leetify.com/'} target="_blank" rel="noopener" className="text-[12px] text-ember-400 hover:text-ember-300">{u.hasLeetify ? t('Open on Leetify') : t('Sign in at leetify.com with Steam')}</a>
                </div>
              </div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field id="name" label={t('Display name')} value={f.name} max={32} onChange={(v) => up((x) => { x.name = v })} />
              <Field id="slug" label={t('Profile link')} value={f.slug} max={24} prefix={location.host + '/p/'} onChange={(v) => up((x) => { x.slug = v.toLowerCase().replace(/[^a-z0-9_-]/g, '') })} />
            </div>
            <div className="mt-3">
              <label htmlFor="bio" className="eyebrow">{t('About you')}</label>
              <textarea id="bio" value={f.bio} maxLength={300} rows={3} onChange={(e) => up((x) => { x.bio = e.target.value })} placeholder={t('Role, team, when you play…')}
                className="mt-1.5 w-full resize-y rounded-md border border-white/10 bg-black/35 px-3 py-2.5 text-[15px] text-white outline-none placeholder:text-slate-500 focus:border-ember-500/70" />
              <div className="text-right text-[12px] text-slate-500">{f.bio.length}/300</div>
            </div>
          </section>

          <section id="settings" className="glass scroll-mt-4 rounded-lg p-5">
            <CardTitle icon={<SlidersHorizontal />}>{t('Game settings')}</CardTitle>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              <Field id="dpi" label="DPI" value={s.dpi} placeholder="800" max={8} onChange={set('settings', 'dpi')} />
              <Field id="sens" label={t('Sensitivity')} value={s.sens} placeholder="1.1" max={8} onChange={set('settings', 'sens')} />
              <Field id="hz" label={t('Refresh Rate')} value={s.hz} placeholder="240" max={8} onChange={set('settings', 'hz')} />
              <Field id="res" label={t('Resolution')} value={s.res} placeholder="1280×960" max={16} onChange={set('settings', 'res')} />
              <Field id="aspect" label={t('Aspect Ratio')} value={s.aspect} placeholder="4:3" max={8} onChange={set('settings', 'aspect')} />
              <Field id="scaling" label={t('Scaling Mode')} value={s.scaling} placeholder="Stretched" max={16} onChange={set('settings', 'scaling')} />
            </div>
            <div className="mt-3">
              <Field id="xhair" label={t('Crosshair code')} value={s.crosshair} placeholder="CSGO-xxxxx-xxxxx-xxxxx-xxxxx-xxxxx" mono max={40} hint={t('In CS2: Settings → Game → Crosshair → Share or import.')} onChange={set('settings', 'crosshair')} />
            </div>
          </section>

          <section id="gear" className="glass scroll-mt-4 rounded-lg p-5">
            <CardTitle icon={<Package />}>{t('Gear')}</CardTitle>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="mouse" label={t('Mouse')} value={g.mouse} onChange={set('gear', 'mouse')} />
              <Field id="kb" label={t('Keyboard')} value={g.keyboard} onChange={set('gear', 'keyboard')} />
              <Field id="hs" label={t('Headset')} value={g.headset} onChange={set('gear', 'headset')} />
              <Field id="mon" label={t('Monitor')} value={g.monitor} onChange={set('gear', 'monitor')} />
              <Field id="pad" label={t('Mousepad')} value={g.mousepad} onChange={set('gear', 'mousepad')} />
            </div>
          </section>

          <section id="links" className="glass scroll-mt-4 rounded-lg p-5">
            <CardTitle icon={<Link2 />}>{t('Links')}</CardTitle>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field id="tw" label="Twitch" value={l.twitch} prefix="twitch.tv/" max={25} onChange={set('links', 'twitch')} />
              <Field id="yt" label="YouTube" value={l.youtube} placeholder="@kanalas" max={60} onChange={set('links', 'youtube')} />
              <Field id="fc" label="FACEIT" value={l.faceit} placeholder={t('nickname')} max={32} onChange={set('links', 'faceit')} />
            </div>
          </section>

          <section id="privacy" className="glass scroll-mt-4 rounded-lg p-5">
            <CardTitle icon={<Shield />}>{t('Privacy')}</CardTitle>
            <Switch label={t('Show me in search')} note={t('Others can find your profile by name. The link works either way.')} on={f.visible} set={(v) => up((x) => { x.visible = v })} />
            <Switch label={t('Show match history')} note={t('Your recent matches are visible on your public profile.')} on={f.data.showMatches} set={(v) => up((x) => { x.data.showMatches = v })} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-500/30 p-4">
              <div><div className="font-semibold text-white">{t('Delete profile')}</div><div className="text-[13px] text-slate-400">{t('Removes your profile and everything you entered. This cannot be undone.')}</div></div>
              <Dialog title={t('Delete profile?')} trigger={<button className="inline-flex h-10 items-center gap-2 rounded-md border border-red-500/50 px-4 text-sm font-semibold text-red-300 hover:bg-red-500/10"><Trash2 className="size-4" />{t('Delete profile')}</button>}>
                <p className="text-slate-300">{t('Your profile, settings, gear and links will be removed for good.')}</p>
                <button onClick={remove} className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-500"><Trash2 className="size-4" />{t('Yes, delete my profile')}</button>
              </Dialog>
            </div>
          </section>

          <div className="flex justify-end">
            <button onClick={save} disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-md bg-ember-500 px-6 font-display text-[16px] font-bold uppercase text-[#1a1206] hover:bg-ember-400 disabled:opacity-60">
              <Save className="size-4" />{busy ? t('Saving…') : t('Save')}
            </button>
          </div>
        </div>
      </div>
      <LeetifyCredit className="mt-8 px-1" />
    </Frame>
  )
}
