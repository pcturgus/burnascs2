import { useEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLeetify, useTwitch } from '@/lib/data'
import { useI18n } from '@/lib/i18n'
import { Navbar, MobileDock } from '@/sections/Navbar'
import { Hero } from '@/sections/Hero'
import { Stats } from '@/sections/Stats'
import { Matches } from '@/sections/Matches'
import { Settings } from '@/sections/Settings'
import { Gear } from '@/sections/Gear'
import { Twitch } from '@/sections/Twitch'
import { YouTube } from '@/sections/YouTube'
import { Footer } from '@/sections/Footer'
import { ClickSpark } from '@/components/fx/ClickSpark'

export default function App() {
  const { data: lt, live } = useLeetify()
  const tw = useTwitch()
  const { lang } = useI18n()
  // layout can shift after live data / language switch → recompute pinned sections
  useEffect(() => { const id = setTimeout(() => ScrollTrigger.refresh(), 400); return () => clearTimeout(id) }, [lt, lang])
  useEffect(() => { const f = () => ScrollTrigger.refresh(); addEventListener('load', f); return () => removeEventListener('load', f) }, [])
  return (
    <div className="noise relative">
      <Navbar tw={tw} />
      <main>
        <Hero lt={lt} tw={tw} />
        <Stats lt={lt} live={live} />
        <Matches lt={lt} />
        <Settings />
        <Gear />
        <Twitch tw={tw} />
        <YouTube />
      </main>
      <Footer />
      <MobileDock />
      <ClickSpark />
    </div>
  )
}
