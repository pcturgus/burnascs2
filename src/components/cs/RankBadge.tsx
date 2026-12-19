/* CS2-style competitive skill group badge (own drawing, 1–18). */
const STAR = 'M0,-1 L0.2245,-0.309 L0.951,-0.309 L0.363,0.118 L0.588,0.809 L0,0.382 L-0.588,0.809 L-0.363,0.118 L-0.951,-0.309 L-0.2245,-0.309Z'

const tierOf = (r: number) =>
  r <= 6 ? { c: '#c9d3df', d: '#5b6675' } : r <= 10 ? { c: '#f2c14e', d: '#7a5a12' } : r <= 14 ? { c: '#7fb2ff', d: '#1f3f78' } : r <= 16 ? { c: '#ff6b5b', d: '#6e1a14' } : { c: '#ffd166', d: '#8a5a00' }

function Star({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <path d={STAR} transform={`translate(${x} ${y}) scale(${s})`} fill={fill} />
}
function Stars({ n, y = 24, s = 5.2, gap = 12, fill }: { n: number; y?: number; s?: number; gap?: number; fill: string }) {
  const x0 = 60 - ((n - 1) * gap) / 2
  return <>{Array.from({ length: n }, (_, i) => <Star key={i} x={x0 + i * gap} y={y} s={s} fill={fill} />)}</>
}
function Laurel({ fill, side }: { fill: string; side: 1 | -1 }) {
  return (
    <g transform={`translate(60 24) scale(${side} 1)`} fill={fill}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = (-70 + i * 32) * (Math.PI / 180)
        return <ellipse key={i} cx={Math.cos(a) * 15} cy={Math.sin(a) * 13 + 2} rx="2.2" ry="4.4" transform={`rotate(${(-70 + i * 32) + 90} ${Math.cos(a) * 15} ${Math.sin(a) * 13 + 2})`} />
      })}
    </g>
  )
}
function Wings({ fill }: { fill: string }) {
  const w = 'M0,0 C-8,-10 -22,-14 -34,-12 C-28,-9 -24,-7 -22,-5 C-28,-5 -32,-3 -36,0 C-30,0 -26,1 -23,2 C-28,3 -31,6 -33,9 C-24,8 -14,6 0,6Z'
  return (
    <g transform="translate(60 22)" fill={fill}>
      <path d={w} transform="translate(-5 0)" />
      <path d={w} transform="translate(5 0) scale(-1 1)" />
    </g>
  )
}
function Globe({ c }: { c: string }) {
  return (
    <g transform="translate(60 24)" fill="none" stroke={c} strokeWidth="1.6">
      <circle r="11" fill={c} fillOpacity=".18" />
      <ellipse rx="5" ry="11" />
      <path d="M-11,0 H11 M-9.5,-5.5 H9.5 M-9.5,5.5 H9.5" />
    </g>
  )
}

export function RankBadge({ rank, className }: { rank: number; className?: string }) {
  if (!rank) return null
  const { c, d } = tierOf(rank)
  const id = `rb${rank}`
  let emblem: React.ReactNode
  if (rank <= 4) emblem = <g fill={c}>{Array.from({ length: rank }, (_, i) => <path key={i} d={`M${60 - 14},${14 + i * 6} L60,${20 + i * 6} L${60 + 14},${14 + i * 6} L${60 + 14},${17 + i * 6} L60,${23 + i * 6} L${60 - 14},${17 + i * 6}Z`} />)}</g>
  else if (rank <= 6) emblem = <><Stars n={rank === 5 ? 1 : 2} fill={c} s={7} gap={18} /><path d="M38,36 H82" stroke={c} strokeWidth="1.5" /></>
  else if (rank <= 10) emblem = <Stars n={rank - 6} fill={c} />
  else if (rank <= 12) emblem = <><Laurel fill={c} side={1} /><Laurel fill={c} side={-1} /><Star x={60} y={24} s={7} fill={c} />{rank === 12 && <Stars n={2} y={40} s={2.6} gap={7} fill={c} />}</>
  else if (rank <= 14) emblem = <><Laurel fill={c} side={1} /><Laurel fill={c} side={-1} /><Star x={60} y={22} s={rank === 14 ? 8.5 : 7} fill={c} /><path d="M50,36 H70" stroke={c} strokeWidth={rank === 14 ? 3 : 1.6} /></>
  else if (rank <= 16) emblem = <><Wings fill={c} />{rank === 16 && <Star x={60} y={21} s={5} fill="#fff" />}</>
  else if (rank === 17) emblem = <><Wings fill={c} /><Stars n={3} y={36} s={3} gap={8} fill="#fff" /></>
  else emblem = <Globe c={c} />

  return (
    <svg viewBox="0 0 120 48" className={className} role="img" aria-label={`Skill group ${rank}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={d} stopOpacity=".95" /><stop offset="1" stopColor="#0b0f14" /></linearGradient>
      </defs>
      <path d="M10,2 H110 L118,10 V38 L110,46 H10 L2,38 V10Z" fill={`url(#${id})`} stroke={c} strokeWidth="2" />
      <path d="M12,6 H108 L114,12" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1" />
      {emblem}
    </svg>
  )
}
