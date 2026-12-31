import { useCallback, useEffect, useState } from 'react'
import type { Leetify, TwitchState, YtLive } from './types'

export type ProfileData = {
  settings?: { dpi?: string; sens?: string; res?: string; aspect?: string; hz?: string; scaling?: string; crosshair?: string }
  gear?: { mouse?: string; keyboard?: string; headset?: string; monitor?: string; mousepad?: string }
  links?: { twitch?: string; youtube?: string; faceit?: string }
  showMatches?: boolean
}
export type Profile = {
  steamId: string; slug: string; name: string; avatar?: string | null; bio: string; data: ProfileData
  visible: boolean; premier?: number | null; faceitLevel?: number | null; faceitElo?: number | null; hasLeetify: boolean; createdAt: string
}
export type ListItem = Pick<Profile, 'slug' | 'name' | 'avatar' | 'premier' | 'faceitLevel' | 'faceitElo' | 'hasLeetify'> & { twitch: string | null }

export const LOGIN_URL = '/api/auth?a=login'
export const steamUrl = (id: string) => `https://steamcommunity.com/profiles/${id}`
export const leetifyUrl = (id: string) => `https://leetify.com/app/profile/${id}`
export const twitchUrl = (c: string) => `https://www.twitch.tv/${c}`
export const youtubeUrl = (h: string) => `https://www.youtube.com/${h}`
export const faceitUrl = (n: string) => `https://www.faceit.com/en/players/${n}`

/** The signed-in player (null = signed out). db=false means the database is not connected yet. */
export function useMe() {
  const [state, setState] = useState<{ loading: boolean; user: Profile | null; db: boolean }>({ loading: true, user: null, db: true })
  const reload = useCallback(() => {
    fetch('/api/me', { cache: 'no-store', credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => setState({ loading: false, user: j.user || null, db: j.db !== false }))
      .catch(() => setState({ loading: false, user: null, db: true }))
  }, [])
  useEffect(reload, [reload])
  return { ...state, setUser: (user: Profile | null) => setState((s) => ({ ...s, user })), reload }
}

export async function logout() {
  await fetch('/api/auth?a=logout', { method: 'POST', credentials: 'same-origin' }).catch(() => {})
  location.href = '/zaidejai'
}

export type LoadState = 'loading' | 'ok' | 'none' | 'error'

export function usePlayerLeetify(steamId?: string) {
  const [s, setS] = useState<{ state: LoadState; data: Leetify | null }>({ state: 'loading', data: null })
  useEffect(() => {
    if (!steamId) return
    let off = false
    setS({ state: 'loading', data: null })
    fetch('/api/leetify?id=' + steamId)
      .then(async (r) => {
        if (r.status === 404) return off || setS({ state: 'none', data: null })
        if (!r.ok) throw new Error()
        const j = await r.json()
        if (!off) setS(j?.ranks ? { state: 'ok', data: j } : { state: 'none', data: null })
      })
      .catch(() => !off && setS({ state: 'error', data: null }))
    return () => { off = true }
  }, [steamId])
  return s
}

export function useChannelLive(channel?: string) {
  const [s, setS] = useState<TwitchState | null>(null)
  useEffect(() => {
    if (!channel) return
    let off = false
    fetch('/api/twitch?ch=' + encodeURIComponent(channel))
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => !off && j && typeof j.live === 'boolean' && setS(j))
      .catch(() => {})
    return () => { off = true }
  }, [channel])
  return s
}

/** YouTube live status for a stored link ('@handle' or 'channel/UC…'). */
export function useYtLive(link?: string) {
  const [s, setS] = useState<YtLive | null>(null)
  useEffect(() => {
    if (!link) return
    const q = link.startsWith('@') ? 'handle=' + encodeURIComponent(link) : link.startsWith('channel/') ? 'ch=' + encodeURIComponent(link.slice(8)) : ''
    if (!q) return
    let off = false
    fetch('/api/youtube?live=1&' + q)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => !off && j && typeof j.live === 'boolean' && setS(j))
      .catch(() => {})
    return () => { off = true }
  }, [link])
  return s
}

// empty Leetify object so shared panels can render before data arrives
export const EMPTY_LT: Leetify = { fetchedAt: '', winrate: 0, total_matches: 0, ranks: {}, premier_peak: 0, rating: {}, stats: {}, recent_matches: [] }
