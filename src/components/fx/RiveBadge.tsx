// Rive — plays a .riv file when configured (VITE_RIVE_SRC)
import { useRive } from '@rive-app/react-canvas'

export default function RiveBadge({ src, className }: { src: string; className?: string }) {
  const { RiveComponent } = useRive({ src, autoplay: true, stateMachines: undefined })
  return <RiveComponent className={className} />
}
