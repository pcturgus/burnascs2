export const LINKS = {
  twitch: 'https://twitch.tv/burnascs2',
  youtube: 'https://www.youtube.com/@BurnasCS2',
  donate: 'https://streamlabs.com/burnascs/tip',
  leetify: 'https://leetify.com/@burnas',
  steam: 'https://steamcommunity.com/profiles/76561197970987115',
  // įrašyk tikras nuorodas – tuščios nerodomos
  x: '',
  discord: '',
  streameriai: 'https://streameriai.lt',
}

export const MOUSE = {
  name: 'Logitech G Pro X Superlight 2',
  // eDPI skaičiuojamas automatiškai: DPI × Sensitivity
  rows: [['DPI', '800'], ['Sensitivity', '1.20'], ['Zoom Sensitivity', '1'], ['Hz', '1000'], ['Windows Sensitivity', '6']],
}
export const VIEWMODEL = [['FOV', '68'], ['Offset X', '2.5'], ['Offset Y', '2'], ['Offset Z', '-1.5'], ['Preset Pos', '0'], ['Bob', 'False']]

export const CROSSHAIR_CODE = 'CSQwW296RP4SErPM5FwGNSXwsDbmUqhcKxnhnD73EkjaeM'
export const CROSSHAIR_MAIN = [['Style', 'Static Cross'], ['Length (px)', '3'], ['Thickness (px)', '1'], ['Gap (px)', '5'], ['Outline', 'Yes'], ['Dot', 'No']]
export const CROSSHAIR_MORE = [
  ['Follow Recoil', 'No'], ['Outline Red', '0'], ['Outline Green', '0'], ['Outline Blue', '0'], ['Outline Opacity', '255'],
  ['Red', '0'], ['Green', '255'], ['Blue', '212'], ['Opacity', '255'], ['T Style', 'No'], ['Sniper Width', '0'],
  ['Use Crosshair Color for Scope Dot', 'No'], ['Scope Dot Scale', '1'],
]

export const VIDEO = [['Resolution', '1280×960'], ['Aspect Ratio', '4:3'], ['Scaling Mode', 'Stretched'], ['Brightness', '93%'], ['Display Mode', 'Fullscreen'], ['Refresh Rate', '240 Hz']]
export const VIDEO_ADV: [string, string][] = [
  ['Boost Player Contrast', 'Enabled'], ['V-Sync', 'Disabled'], ['NVIDIA Reflex Low Latency', 'Disabled'], ['NVIDIA G-Sync', 'Disabled'],
  ['Maximum FPS In Game', '400'], ['Multisampling Anti-Aliasing Mode', '2x MSAA'], ['Global Shadow Quality', 'Low'], ['Dynamic Shadows', 'All'],
  ['Model / Texture Detail', 'Low'], ['Texture Filtering Mode', 'Anisotropic 4x'], ['Shader Detail', 'Low'], ['Particle Detail', 'Low'],
  ['Ambient Occlusion', 'Low'], ['High Dynamic Range', 'Performance'], ['FidelityFX Super Resolution', 'Disabled (Highest Quality)'],
]

// Each piece of gear is shown like a CS2 inventory item with a rarity colour.
export const GEAR = [
  { kind: 'Mouse', name: 'Logitech G Pro X Superlight 2', img: '/img/gear/mouse.svg', glow: '#eb4b4b', rarity: 'Covert' },
  { kind: 'Keyboard', name: 'Razer Huntsman Mini Mercury', img: '/img/gear/keyboard.svg', glow: '#d32ce6', rarity: 'Classified' },
  { kind: 'Headset', name: 'Logitech G Pro X2 Lightspeed', img: '/img/gear/headset.svg', glow: '#8847ff', rarity: 'Restricted' },
  { kind: 'Monitor', name: 'ASUS VG259QM 240Hz', img: '/img/gear/monitor.svg', glow: '#d32ce6', rarity: 'Classified' },
  { kind: 'Mousepad', name: 'SteelSeries QcK Heavy', img: '/img/gear/mousepad.svg', glow: '#4b69ff', rarity: 'Mil-Spec' },
]
export const PC = [
  { kind: 'Processor', name: 'AMD Ryzen 7 5800X3D', img: '/img/gear/cpu.svg', glow: '#e4ae39', rarity: '★ Contraband' },
  { kind: 'Graphics Card', name: 'NVIDIA RTX 3060 Ti', img: '/img/gear/gpu.svg', glow: '#eb4b4b', rarity: 'Covert' },
]

// YouTube: id = YouTube video ID
export const YT = [
  { t: 'Clip #1', id: 'ghKi_kZ9Dp0', th: '/img/yt/1.webp' },
  { t: 'Clip #2', id: 'Vfp5ZMiT-RU', th: '/img/yt/2.webp' },
  { t: 'Clip #3', id: 'nMQqPdIhgVQ', th: '/img/yt/3.webp' },
]

export const MEDALS = Array.from({ length: 22 }, (_, i) => `/img/medals/${i + 1}.webp`)

// Optional: paste a Spline scene URL (spline.design → Export → Code → React) or a Rive file to enable them.
export const SPLINE_SCENE: string = import.meta.env.VITE_SPLINE_SCENE || ''
export const RIVE_SRC: string = import.meta.env.VITE_RIVE_SRC || ''
