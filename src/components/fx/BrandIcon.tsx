import { siTwitch, siYoutube, siDiscord, siSteam, siX, siFaceit } from 'simple-icons'

const MAP = { twitch: siTwitch, youtube: siYoutube, discord: siDiscord, steam: siSteam, x: siX, faceit: siFaceit }

export function BrandIcon({ name, className = 'size-4' }: { name: keyof typeof MAP; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={MAP[name].path} />
    </svg>
  )
}
