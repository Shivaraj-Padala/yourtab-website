// What the mock new tab page can show: the extension's own settings, and its defaults.
import type { CSSProperties } from 'react'
import { hexToOklch, oklchToHex } from './color'
import type { FontId } from './fonts'
import type { WallpaperId } from './wallpapers'

/** The app's accent: the orange of the YourTab icon (ACCENT in the extension's lib/color.ts). It's fixed. */
export const ACCENT = '#fb542b'

/** How the Display Text moves (DISPLAY_STYLES). Every one works with every fill. */
export type DisplayStyle = 'none' | 'shimmer' | 'aurora' | 'glow' | 'spotlight'

/** What the letters are made of (DISPLAY_FILLS): black / white with the theme, one color, or a blend of three. */
export type DisplayFill = 'theme' | 'color' | 'gradient'

/** Display Text gradients (DISPLAY_PALETTES in the extension, without "Custom"). */
export const PALETTES = [
  { id: 'sunset', name: 'Sunset', colors: ['#ff5e62', '#ff9966', '#e8467c'] },
  { id: 'rosegold', name: 'Rose Gold', colors: ['#d4697a', '#e0956a', '#c25a80'] },
  { id: 'berry', name: 'Berry', colors: ['#e03e7d', '#ae3ec9', '#f0457a'] },
  { id: 'cosmic', name: 'Cosmic', colors: ['#7048e8', '#e64980', '#4c6ef5'] },
  { id: 'lavender', name: 'Lavender', colors: ['#9775fa', '#cc5de8', '#748ffc'] },
  { id: 'ocean', name: 'Ocean', colors: ['#1c7ed6', '#15aabf', '#5c7cfa'] },
  { id: 'borealis', name: 'Borealis', colors: ['#12b886', '#228be6', '#7950f2'] },
  { id: 'lagoon', name: 'Lagoon', colors: ['#0ca678', '#15aabf', '#20c997'] },
  { id: 'citrus', name: 'Citrus', colors: ['#f76707', '#f59f00', '#74b816'] },
  { id: 'gold', name: 'Gold', colors: ['#c0841f', '#e0aa3e', '#b07422'] },
  { id: 'steel', name: 'Steel', colors: ['#64788f', '#9fb2c6', '#6a7f97'] },
] as const
export type PaletteId = (typeof PALETTES)[number]['id']

/** Suggested colors for Display Text and the Face (SWATCHES in the extension's settings schema). */
export const SWATCHES = [
  { name: 'Crimson', color: '#e5484d' },
  { name: 'Orange', color: '#fb542b' },
  { name: 'Amber', color: '#f59e0b' },
  { name: 'Sunflower', color: '#ffc61a' },
  { name: 'Lime', color: '#8fc73e' },
  { name: 'Green', color: '#30a46c' },
  { name: 'Teal', color: '#12a594' },
  { name: 'Cyan', color: '#00a2c7' },
  { name: 'Blue', color: '#007aff' },
  { name: 'Indigo', color: '#5b5bd6' },
  { name: 'Violet', color: '#8e4ec6' },
  { name: 'Orchid', color: '#ab4aba' },
  { name: 'Magenta', color: '#d6409f' },
  { name: 'Pink', color: '#e93d82' },
  { name: 'Mocha', color: '#a07553' },
  { name: 'Slate', color: '#697586' },
]

export interface MockSettings {
  theme: 'light' | 'dark' | 'auto'
  glass: boolean
  font: FontId
  wallpaper: WallpaperId
  /** dim and blur for the video wallpaper (0–0.8, px) */
  dim: number
  blur: number
  layout: 'grid' | 'dock'
  shape: 'squircle' | 'circle'
  /** Display Text; empty shows "Your Name", like the extension */
  text: string
  fill: DisplayFill
  /** the text's color when `fill` is 'color' */
  color: string
  /** the blend when `fill` is 'gradient' */
  palette: PaletteId
  style: DisplayStyle
  clock24: boolean
  face: boolean
  /** the color the Face fills the page with */
  faceColor: string
}

/** A fresh install (features/settings/store/schema.ts DEFAULT_SETTINGS). */
export const DEFAULT_MOCK: MockSettings = {
  theme: 'auto',
  glass: true,
  font: 'system',
  wallpaper: 'plain',
  dim: 0.3,
  blur: 0,
  layout: 'grid',
  shape: 'squircle',
  text: '',
  fill: 'theme',
  color: '#5b5bd6',
  palette: 'ocean',
  style: 'shimmer',
  clock24: true,
  face: false,
  faceColor: ACCENT,
}

/** One color as three: itself, a lighter shade and a neighbor on the wheel, so every animation has something to move. */
function shadesOf(hex: string): [string, string, string] {
  const { l, c, h } = hexToOklch(hex)
  return [hex, oklchToHex({ l: Math.min(0.95, l + 0.16), c, h }), oklchToHex({ l, c, h: (h + 28) % 360 })]
}

/**
 * CSS variables for a Display Text look (display-vars.ts in the extension). --c1…--c3 are the
 * colors the animations move; --dt-base is the letters' own color under a passing shine; --dt-flat
 * is the still look. Auto comes from CSS (mock.css .dt-fill-theme).
 */
export function displayVars(s: Pick<MockSettings, 'fill' | 'color' | 'palette'>): CSSProperties {
  if (s.fill === 'color') {
    const [c1, c2, c3] = shadesOf(s.color)
    return { '--c1': c1, '--c2': c2, '--c3': c3, '--dt-base': s.color, '--dt-flat': `linear-gradient(${s.color}, ${s.color})` } as CSSProperties
  }
  if (s.fill === 'gradient') {
    const [c1, c2, c3] = PALETTES.find((p) => p.id === s.palette)!.colors
    return { '--c1': c1, '--c2': c2, '--c3': c3 } as CSSProperties
  }
  return {}
}
