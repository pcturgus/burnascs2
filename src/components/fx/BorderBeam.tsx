// Magic UI — Border Beam
import { BorderBeam as MBorderBeam } from '@/components/magicui/border-beam'

export function BorderBeam({ className, size = 220, duration = 9, delay = 0, from = '#ff4d1f', to = '#ffb38a' }: { className?: string; size?: number; duration?: number; delay?: number; from?: string; to?: string }) {
  return <MBorderBeam className={className} size={size} duration={duration} delay={delay} colorFrom={from} colorTo={to} borderWidth={1.5} />
}
