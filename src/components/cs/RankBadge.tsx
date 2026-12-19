/* CS2 skill group emblems (1–18). Images: github.com/dumbasPL/cs2-checker (MIT), converted to WebP. */
export function RankBadge({ rank, wingman = false, className }: { rank: number; wingman?: boolean; className?: string }) {
  if (!rank || rank < 1 || rank > 18) return null
  return (
    <img
      src={`/img/ranks/${wingman ? 'wingman' : 'skillgroup'}${rank}.webp`}
      alt={`Skill group ${rank}`}
      loading="lazy"
      draggable={false}
      className={'object-contain ' + (className || '')}
    />
  )
}
