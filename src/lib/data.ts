import { useEffect, useState } from 'react'
import fallback from '@/data/fallback.json'
import type { Clip, Leetify, LiveState, TwitchState, YtLive } from './types'
import { LINKS } from '@/data/content'

export const FACEIT_PEAK = 2790
export const CHANNEL = 'burnascs2'

const FB = fallback as unknown as Leetify

// FACEIT: imama iš Leetify automatiškai; šis skaičius naudojamas tik jei Leetify jo neduoda
export const FACEIT_ELO = 2200
const withFaceit = (d: Leetify): Leetify => (d.ranks?.faceit_elo ? d : { ...d, ranks: { ...d.ranks, faceit_elo: FACEIT_ELO, faceit: undefined } })

export function useLeetify() {
  const [data, setData] = useState<Leetify>(withFaceit(FB))
  const [live, setLive] = useState(false)
  useEffect(() => {
    let off = false
    fetch('/api/leetify', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { if (!off && j?.ranks) { setData(withFaceit(j)); setLive(true) } })
      .catch(() => {})
    return () => { off = true }
  }, [])
  return { data, live }
}

export function useTwitch() {
  const [state, setState] = useState<TwitchState | null>(null)
  useEffect(() => {
    let off = false
    const load = () =>
      fetch('/api/twitch')
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((j) => { if (!off && typeof j?.live === 'boolean') setState(j) })
        .catch(() => {})
    load()
    const id = setInterval(load, 60_000)
    return () => { off = true; clearInterval(id) }
  }, [])
  return state
}

export function useClips() {
  const [clips, setClips] = useState<Clip[] | null>(null)
  useEffect(() => {
    fetch('/api/twitch-clips')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => setClips(j?.clips || []))
      .catch(() => setClips([]))
  }, [])
  return clips
}

export type YtVideo = { id: string; t: string; th: string; published?: string; views?: number }

/** Latest channel videos from /api/youtube; falls back to the hand-picked list until it loads (or if it fails). */
export function useYouTube(fallback: YtVideo[]) {
  const [list, setList] = useState<YtVideo[]>(fallback)
  useEffect(() => {
    let off = false
    fetch('/api/youtube')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => { if (!off && Array.isArray(j?.videos) && j.videos.length) setList(j.videos) })
      .catch(() => {})
    return () => { off = true }
  }, [])
  return list
}

export function mergeLive(tw: TwitchState | null, yt: YtLive | null, twitchUrl: string, ytChannelUrl: string): LiveState {
  if (tw?.live) return { ...tw, platform: 'twitch', url: twitchUrl, twitchLive: true, ytLive: !!yt?.live, ytId: yt?.id }
  if (yt?.live) return { live: true, viewers: yt.viewers, title: yt.title, platform: 'youtube', url: yt.id ? `https://www.youtube.com/watch?v=${yt.id}` : ytChannelUrl, twitchLive: false, ytLive: true, ytId: yt.id }
  return { live: false, platform: null, url: twitchUrl, twitchLive: false, ytLive: false }
}

/** Burnas live status on Twitch and YouTube, refreshed every minute. null until the first answer. */
export function useLive(): LiveState | null {
  const [tw, setTw] = useState<TwitchState | null>(null)
  const [yt, setYt] = useState<YtLive | null>(null)
  const [done, setDone] = useState(false)
  useEffect(() => {
    let off = false
    const load = () => Promise.allSettled([
      fetch('/api/twitch').then((r) => (r.ok ? r.json() : null)).then((j) => { if (!off && j && typeof j.live === 'boolean') setTw(j) }),
      fetch('/api/youtube?live=1').then((r) => (r.ok ? r.json() : null)).then((j) => { if (!off && j && typeof j.live === 'boolean') setYt(j) }),
    ]).then(() => { if (!off) setDone(true) })
    load()
    const id = setInterval(load, 60_000)
    return () => { off = true; clearInterval(id) }
  }, [])
  return done ? mergeLive(tw, yt, LINKS.twitch, LINKS.youtube + '/live') : null
}
