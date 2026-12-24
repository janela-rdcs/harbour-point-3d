import type { StyleSpecification } from 'maplibre-gl'
import type { Mood } from '../types'

const LIBERTY = 'https://tiles.openfreemap.org/styles/liberty'
const TERRAIN_TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'

interface MoodPaint {
  background: string
  water: string
  park: string
  building: string
  buildingOpacity: number
  label: string
  halo: string
  hillShadow: string
  hillHighlight: string
  sky: string
  horizon: string
  fog: string
}

const MOOD_PAINT: Record<Mood, MoodPaint> = {
  daylight: {
    background: '#F4F2EC',
    water: '#7BA3A0',
    park: '#C9D7C4',
    building: '#E6DBC9',
    buildingOpacity: 0.92,
    label: '#0C1B24',
    halo: '#F4F2EC',
    hillShadow: '#8A8174',
    hillHighlight: '#F7F1E6',
    sky: '#B9D4E8',
    horizon: '#F4F2EC',
    fog: '#E7EEF0',
  },
  dusk: {
    background: '#E6DBC9',
    water: '#1F4C52',
    park: '#8A9A72',
    building: '#C9A57A',
    buildingOpacity: 0.94,
    label: '#3A2A22',
    halo: '#E6DBC9',
    hillShadow: '#6A4A38',
    hillHighlight: '#F0D2A8',
    sky: '#E2A36A',
    horizon: '#F0C9A0',
    fog: '#D9B08A',
  },
  night: {
    background: '#0C1B24',
    water: '#07141C',
    park: '#16352E',
    building: '#8C7A58',
    buildingOpacity: 0.94,
    label: '#E6DBC9',
    halo: '#0C1B24',
    hillShadow: '#050B10',
    hillHighlight: '#B8935A',
    sky: '#071018',
    horizon: '#1A2A33',
    fog: '#0C1B24',
  },
}

const TIME_STOPS = [
  { t: 0, sky: '#8FA4C4', horizon: '#E8C9B0', fog: '#D9C4B4', light: 0.28, azimuth: 80 },
  { t: 0.2, sky: '#B9D4E8', horizon: '#F4F2EC', fog: '#E7EEF0', light: 0.42, azimuth: 110 },
  { t: 0.4, sky: '#9FCBE6', horizon: '#F7F4EE', fog: '#EAF1F2', light: 0.55, azimuth: 160 },
  { t: 0.6, sky: '#E2B07A', horizon: '#F0D2A8', fog: '#E6C4A0', light: 0.4, azimuth: 250 },
  { t: 0.8, sky: '#C47A58', horizon: '#E6A882', fog: '#C9896C', light: 0.3, azimuth: 280 },
  { t: 1, sky: '#071018', horizon: '#1A2A33', fog: '#0C1B24', light: 0.18, azimuth: 320 },
]

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function mixHex(a: string, b: string, t: number): string {
  const pa = hexToRgb(a)
  const pb = hexToRgb(b)
  const r = Math.round(lerp(pa[0], pb[0], t))
  const g = Math.round(lerp(pa[1], pb[1], t))
  const bl = Math.round(lerp(pa[2], pb[2], t))
  return `#${[r, g, bl].map((n) => n.toString(16).padStart(2, '0')).join('')}`
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

export function timeOfDaySample(t: number) {
  const clamped = Math.min(1, Math.max(0, t))
  let i = 0
  while (i < TIME_STOPS.length - 2 && TIME_STOPS[i + 1].t < clamped) i += 1
  const a = TIME_STOPS[i]
  const b = TIME_STOPS[i + 1]
  const local = (clamped - a.t) / (b.t - a.t || 1)
  return {
    sky: mixHex(a.sky, b.sky, local),
    horizon: mixHex(a.horizon, b.horizon, local),
    fog: mixHex(a.fog, b.fog, local),
    light: lerp(a.light, b.light, local),
    azimuth: lerp(a.azimuth, b.azimuth, local),
  }
}

export function moodPaint(mood: Mood): MoodPaint {
  return MOOD_PAINT[mood]
}

export async function buildHarbourStyle(mood: Mood): Promise<StyleSpecification> {
  const response = await fetch(LIBERTY)
  if (!response.ok) throw new Error('OpenFreeMap style could not be loaded')
  const style = (await response.json()) as StyleSpecification
  const paint = MOOD_PAINT[mood]

  style.sources = {
    ...style.sources,
    terrain: {
      type: 'raster-dem',
      tiles: [TERRAIN_TILES],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 15,
      attribution: 'Terrain: AWS Terrain Tiles',
    },
    hillshadeDem: {
      type: 'raster-dem',
      tiles: [TERRAIN_TILES],
      encoding: 'terrarium',
      tileSize: 256,
      maxzoom: 15,
    },
  }

  const layers = style.layers ?? []
  for (const layer of layers) {
    if (layer.id === 'background' && layer.type === 'background') {
      layer.paint = { ...layer.paint, 'background-color': paint.background }
    }
    if (layer.id === 'water' && layer.type === 'fill') {
      layer.paint = { ...layer.paint, 'fill-color': paint.water }
    }
    if (layer.id === 'park' && layer.type === 'fill') {
      layer.paint = { ...layer.paint, 'fill-color': paint.park }
    }
    if (layer.type === 'symbol' && layer.paint) {
      layer.paint = {
        ...layer.paint,
        'text-color': paint.label,
        'text-halo-color': paint.halo,
      }
    }
  }

  const building3d = layers.find((layer) => layer.id === 'building-3d')
  if (building3d && building3d.type === 'fill-extrusion') {
    building3d.minzoom = 13.2
    building3d.paint = {
      ...building3d.paint,
      'fill-extrusion-color': paint.building,
      'fill-extrusion-opacity': paint.buildingOpacity,
      'fill-extrusion-vertical-gradient': true,
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-height': [
        'case',
        ['>', ['coalesce', ['get', 'render_height'], 0], 0],
        ['get', 'render_height'],
        [
          'case',
          ['>', ['coalesce', ['to-number', ['get', 'levels']], 0], 0],
          ['*', ['to-number', ['get', 'levels']], 3.2],
          8,
        ],
      ],
    }
  }

  const hillshadeIndex = layers.findIndex((layer) => layer.id === 'water')
  const hillshade = {
    id: 'harbour-hillshade',
    type: 'hillshade' as const,
    source: 'hillshadeDem',
    paint: {
      'hillshade-exaggeration': 0.38,
      'hillshade-shadow-color': paint.hillShadow,
      'hillshade-highlight-color': paint.hillHighlight,
      'hillshade-accent-color': paint.hillShadow,
      'hillshade-illumination-direction': 315,
    },
  }
  if (hillshadeIndex >= 0) layers.splice(hillshadeIndex + 1, 0, hillshade)
  else layers.push(hillshade)

  style.layers = layers
  style.sky = {
    'sky-color': paint.sky,
    'horizon-color': paint.horizon,
    'fog-color': paint.fog,
    'sky-horizon-blend': 0.6,
    'horizon-fog-blend': 0.5,
    'fog-ground-blend': 0.4,
    'atmosphere-blend': 0.8,
  }
  style.light = {
    anchor: 'map',
    color: mood === 'night' ? '#B8935A' : '#FFF6E8',
    intensity: mood === 'night' ? 0.28 : 0.42,
    position: [1.2, 210, 40],
  }
  return style
}

export const TERRAIN_EXAGGERATION = 1.32
