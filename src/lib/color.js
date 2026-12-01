// Small color helpers (no dependencies).

/** Visualization palette, tuned to the reference screenshots. */
export const VIZ = {
  green: '#70b95d',
  'dark-green': '#4a9a3d',
  red: '#e73f54',
  'dark-red': '#c4162a',
  blue: '#5586f0',
  'dark-blue': '#2041e8',
  yellow: '#ecc813',
  orange: '#f08a3e',
  purple: '#a35ad1',
  'dark-purple': '#9c30c2',
  text: '#c2c7ce',
  transparent: 'transparent',
}

/** Classic categorical order used when a series has no fixed color. */
export const CLASSIC = ['#70b95d', '#ecc813', '#5586f0', '#f08a3e', '#e73f54', '#4fc3d9', '#a35ad1', '#b78e4a', '#3274d9', '#ff9ec4']

export function resolveColor(c) {
  if (!c) return VIZ.green
  return VIZ[c] || c
}

export function hexToRgb(hex) {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  const n = parseInt(h, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function rgbToHex({ r, g, b }) {
  const c = (x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')
  return `#${c(r)}${c(g)}${c(b)}`
}

export function alpha(hex, a) {
  const { r, g, b } = hexToRgb(resolveColor(hex))
  return `rgba(${r}, ${g}, ${b}, ${a})`
}

function rgbToHsl({ r, g, b }) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return { h, s, l }
}

function hslToRgb({ h, s, l }) {
  h = ((h % 360) + 360) % 360
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r = 0
  let g = 0
  let b = 0
  if (h < 60) [r, g, b] = [c, x, 0]
  else if (h < 120) [r, g, b] = [x, c, 0]
  else if (h < 180) [r, g, b] = [0, c, x]
  else if (h < 240) [r, g, b] = [0, x, c]
  else if (h < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 }
}

/** darken by `amount` lightness points (0-100) and rotate hue by `spin` degrees. */
export function adjust(hex, { darken = 0, spin = 0, saturate = 0 } = {}) {
  const hsl = rgbToHsl(hexToRgb(resolveColor(hex)))
  hsl.l = Math.max(0, Math.min(1, hsl.l - darken / 100))
  hsl.s = Math.max(0, Math.min(1, hsl.s + saturate / 100))
  hsl.h += spin
  return rgbToHex(hslToRgb(hsl))
}

/** Mix a color with white (positive) or black (negative). */
export function tint(hex, amount) {
  const { r, g, b } = hexToRgb(resolveColor(hex))
  const t = amount >= 0 ? 255 : 0
  const a = Math.abs(amount)
  return rgbToHex({ r: r + (t - r) * a, g: g + (t - g) * a, b: b + (t - b) * a })
}

const TAG_COLORS = [
  '#D32D20', '#1E72B8', '#B240A2', '#705DA0', '#466803', '#497A3C', '#3D71AA', '#B15415', '#890F02', '#6E6E6E',
  '#0A437C', '#6D1F62', '#584477', '#4C7A3F', '#2F4F4F', '#BF1B00', '#7662B1', '#8A2EB8', '#517A00', '#000000',
  '#3F6833', '#2F575E', '#99440A', '#AE561A', '#0E4AB4', '#58140C', '#052B51', '#511749', '#3F2B5B',
]

export function tagColor(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return TAG_COLORS[h % TAG_COLORS.length]
}
