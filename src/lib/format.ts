export const isn = (x: unknown): x is number => typeof x === 'number' && isFinite(x)
export const fmt = (n: number, d = 0) =>
  Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
export const sgn = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n), 0)
export const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null)

export const premColor = (v: number) =>
  v >= 30000 ? '#e4ae39' : v >= 25000 ? '#eb4b4b' : v >= 20000 ? '#d32ce6' : v >= 15000 ? '#8847ff' : v >= 10000 ? '#4b69ff' : v >= 5000 ? '#5e98d9' : '#b0c3d9'
export const TIERS: [number, number, string][] = [
  [0, 5000, '#b0c3d9'], [5000, 10000, '#5e98d9'], [10000, 15000, '#4b69ff'], [15000, 20000, '#8847ff'],
  [20000, 25000, '#d32ce6'], [25000, 30000, '#eb4b4b'], [30000, 99999, '#e4ae39'],
]
export const lvlColor = (l: number) => (l >= 10 ? '#ff4a1c' : l >= 8 ? '#ff8a1c' : l >= 4 ? '#ffc107' : l >= 2 ? '#1ce400' : '#cfd3da')
export const lvlFromElo = (e: number) => {
  const t = [0, 501, 751, 901, 1051, 1201, 1351, 1531, 1751, 2001]
  let l = 1
  t.forEach((v, i) => { if (e >= v) l = i + 1 })
  return Math.min(l, 10)
}
export const mapName = (m?: string) => {
  const s = String(m || '').replace(/^(de|cs)_/, '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}
export const mapColor = (m?: string) => {
  const k = String(m || '').replace(/^(de|cs)_/, '')
  return ({ mirage: '#f59e0b', inferno: '#ef4444', nuke: '#94a3b8', dust2: '#eab308', anubis: '#14b8a6', ancient: '#22c55e', cache: '#a855f7', overpass: '#3b82f6', vertigo: '#ec4899', train: '#f97316' } as Record<string, string>)[k] || '#9ca3af'
}
export const dayKey = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}` }
export const ftime = (iso: string) => {
  const d = new Date(iso)
  return isNaN(d.getTime()) ? '' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
}
export const fday = (iso: string, lang: 'en' | 'lt') => {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  return lang === 'lt'
    ? `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
export const fdate = (iso: string | undefined, lang: 'en' | 'lt') => {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  return lang === 'lt' ? d.toISOString().slice(0, 10) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
export const twDur = (sec: number) => { sec = Math.round(sec || 0); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2) }
