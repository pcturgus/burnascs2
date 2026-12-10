export type Match = {
  i?: string; t: string; o: 'win' | 'loss' | 'tie'; r?: number; rt?: number; m?: string; s?: [number, number]; l?: number
  rx?: number; pa?: number; ac?: number; hs?: number; sp?: number
  k?: number; d?: number; a?: number; adr?: number; dmg?: number; mvp?: number; hsk?: number; mk?: number[]
  trd?: number; tro?: number; flh?: number; flt?: number; ctl?: number; tl?: number
  _dl?: number | null; _kd?: number | null
}
export type Mate = { id: string; name: string; avatar?: string; n: number; w: number | null; l: number | null; t: number | null }
export type Leetify = {
  teammates?: Mate[]
  fetchedAt: string; name?: string; winrate: number; total_matches: number
  ranks: { leetify?: number; premier?: number; faceit?: number; faceit_elo?: number }
  premier_peak: number
  rating: { aim?: number; positioning?: number; utility?: number }
  stats: Record<string, number | undefined>
  recent_matches: Match[]
}
export type TwitchState = { live: boolean; viewers?: number; title?: string; game?: string; startedAt?: string }
export type Clip = { id: string; title: string; url: string; thumb: string; views: number; created: string; duration: number }
