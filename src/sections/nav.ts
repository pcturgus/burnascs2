import { BarChart3, Crosshair, Cpu, Swords, User } from 'lucide-react'
export const SECTIONS = [
  { id: 'home', label: 'Bio', icon: User, color: '#ff4d1f' },
  { id: 'stats', label: 'Stats', icon: BarChart3, color: '#f59e0b' },
  { id: 'matches', label: 'Matches', icon: Swords, color: '#22c55e' },
  { id: 'settings', label: 'Settings', icon: Crosshair, color: '#00ffd4' },
  { id: 'gear', label: 'Gear', icon: Cpu, color: '#ec4899' },
  { id: 'twitch', label: 'Twitch', icon: null, color: '#9146ff' },
  { id: 'youtube', label: 'YouTube', icon: null, color: '#ff0033' },
] as const
