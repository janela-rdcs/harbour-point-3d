import {
  AttributionControl,
  Map,
  Marker,
  NavigationControl,
  Popup,
  type GeoJSONSource,
  type Map as MapLibreMap,
} from 'maplibre-gl'
import { AMENITY_CATEGORIES } from '../data/amenities'
import { circlePolygon } from '../lib/geo'
import { aud } from '../lib/format'
import { midpoint } from '../lib/format'
import type { Amenity, AmenityCategory, CameraState, Listing, Mood } from '../types'
import { buildHarbourStyle, moodPaint, TERRAIN_EXAGGERATION, timeOfDaySample } from './style'
import type { EngineCallbacks, MapEngine } from './types'

const RING_RADII = [300, 600, 1000]
const FOOTPRINT_CORE_M = 38
const FOOTPRINT_GLOW_M = 62
const FOOTPRINT_OUTER_M = 86

export class MapLibreEngine implements MapEngine {
  readonly id = 'maplibre' as const
  private map: MapLibreMap | null = null
  private callbacks: EngineCallbacks
  private listingMarkers = new globalThis.Map<string, Marker>()
  private amenityMarkers = new globalThis.Map<string, Marker>()
  private popup: Popup | null = null
  private mood: Mood = 'daylight'
  private time = 0.4
  private orbitFrame = 0
  private listings: Listing[] = []
  private visibleIds = new Set<string>()
  private activeId: string | null = null
  private hoverId: string | null = null
  private amenities: Amenity[] = []
  private categories: AmenityCategory[] = []
  private ringListing: Listing | null = null
  private ringRadii = [...RING_RADII]
  private styleReady = false

  constructor(callbacks: EngineCallbacks) {
    this.callbacks = callbacks
  }

  async mount(container: HTMLElement, camera: CameraState, mood: Mood): Promise<void> {
    this.mood = mood
    const style = await buildHarbourStyle(mood)
    const map = new Map({
      container,
      style,
      center: [camera.lng, camera.lat],
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
      maxPitch: 85,
      attributionControl: false,
      canvasContextAttributes: { antialias: true },
    })
    this.map = map
    map.addControl(new NavigationControl({ visualizePitch: true, showCompass: true }), 'bottom-right')
    map.addControl(
      new AttributionControl({
        compact: true,
        customAttribution:
          '© OpenStreetMap contributors © OpenMapTiles © OpenFreeMap · Terrain: AWS Terrain Tiles',
      }),
      'bottom-right',
    )

    map.setMissingStyleImageResolver((id) => {
      if (!map.hasImage(id)) {
        map.addImage(id, { width: 1, height: 1, data: new Uint8Array(4) })
      }
    })

    map.on('error', (event) => {
      const message = event.error?.message ?? 'MapLibre error'
      if (!/tile|ajax|failed to fetch/i.test(message)) {
        this.callbacks.onError(message)
      }
    })

    await new Promise<void>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('Map load timed out')), 25000)
      map.once('load', () => {
        window.clearTimeout(timer)
        resolve()
      })
    })

    this.applyTerrainAndSky()
    this.ensureOverlaySources()
    this.styleReady = true
    this.collapseAttribution()
    this.syncMarkers()
    this.syncAmenities()
    this.syncRings()
    this.callbacks.onReady()
    window.__HP_MAP_READY = true
    window.__HP_ENGINE = 'maplibre'
  }

  destroy(): void {
    this.stopOrbit()
    this.clearMarkers(this.listingMarkers)
    this.clearMarkers(this.amenityMarkers)
    this.popup?.remove()
    this.map?.remove()
    this.map = null
    this.styleReady = false
    window.__HP_MAP_READY = false
  }

  flyTo(camera: CameraState, durationMs = 2200): void {
    this.stopOrbit()
    this.map?.flyTo({
      center: [camera.lng, camera.lat],
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
      duration: durationMs,
      essential: true,
      curve: 1.35,
    })
  }

  getCamera(): CameraState {
    const map = this.map
    if (!map) return { lng: 151.2115, lat: -33.8475, zoom: 15.6, pitch: 62, bearing: -20 }
    const c = map.getCenter()
    return { lng: c.lng, lat: c.lat, zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() }
  }

  async setMood(mood: Mood): Promise<void> {
    if (!this.map) return
    this.mood = mood
    const camera = this.getCamera()
    const style = await buildHarbourStyle(mood)
    this.styleReady = false
    this.map.setStyle(style)
    await new Promise<void>((resolve) => {
      const map = this.map
      if (!map) {
        resolve()
        return
      }
      const done = () => resolve()
      map.once('style.load', done)
      window.setTimeout(done, 4000)
    })
    this.map.jumpTo({
      center: [camera.lng, camera.lat],
      zoom: camera.zoom,
      pitch: camera.pitch,
      bearing: camera.bearing,
    })
    this.applyTerrainAndSky()
    this.ensureOverlaySources()
    this.styleReady = true
    this.collapseAttribution()
    this.syncRings()
    this.setTimeOfDay(this.time)
  }

  setTimeOfDay(t: number): void {
    this.time = t
    const map = this.map
    if (!map || !this.styleReady) return
    const sample = timeOfDaySample(t)
    const paint = moodPaint(this.mood)
    try {
      map.setSky({
        'sky-color': this.mood === 'daylight' ? sample.sky : paint.sky,
        'horizon-color': this.mood === 'daylight' ? sample.horizon : paint.horizon,
        'fog-color': this.mood === 'daylight' ? sample.fog : paint.fog,
        'atmosphere-blend': 0.85,
      })
      map.setLight({
        anchor: 'map',
        intensity: sample.light,
        color: t > 0.75 ? '#B8935A' : '#FFF4E0',
        position: [1.15, sample.azimuth, 30 + (1 - t) * 25],
      })
      if (map.getLayer('harbour-hillshade')) {
        map.setPaintProperty('harbour-hillshade', 'hillshade-illumination-direction', sample.azimuth)
      }
    } catch {
      // Style may still be swapping.
    }
  }

  setListings(
    listings: Listing[],
    visibleIds: Set<string>,
    activeId: string | null,
    hoverId: string | null,
  ): void {
    this.listings = listings
    this.visibleIds = visibleIds
    this.activeId = activeId
    this.hoverId = hoverId
    this.syncMarkers()
  }

  setAmenities(amenities: Amenity[], categories: AmenityCategory[]): void {
    this.amenities = amenities
    this.categories = categories
    this.syncAmenities()
  }

  setRings(listing: Listing | null): void {
    this.ringListing = listing
    window.__HP_FOOTPRINT = Boolean(listing)
    this.syncRings()
  }

  setRingRadii(radii: number[]): void {
    this.ringRadii = radii.length ? [...radii] : []
    this.syncRings()
  }

  startOrbit(target?: { lng: number; lat: number }): void {
    this.stopOrbit()
    const map = this.map
    if (!map) return
    if (target) {
      map.easeTo({ center: [target.lng, target.lat], duration: 600 })
    }
    const step = () => {
      if (!this.map) return
      this.map.setBearing(this.map.getBearing() + 0.18)
      this.orbitFrame = window.requestAnimationFrame(step)
    }
    this.orbitFrame = window.requestAnimationFrame(step)
    const stop = () => this.stopOrbit()
    map.once('mousedown', stop)
    map.once('touchstart', stop)
    map.once('wheel', stop)
  }

  stopOrbit(): void {
    if (this.orbitFrame) window.cancelAnimationFrame(this.orbitFrame)
    this.orbitFrame = 0
  }

  resize(): void {
    this.map?.resize()
  }

  private applyTerrainAndSky(): void {
    const map = this.map
    if (!map) return
    try {
      map.setTerrain({ source: 'terrain', exaggeration: TERRAIN_EXAGGERATION })
    } catch {
      // Terrain tiles may lag; buildings still render.
    }
    this.setTimeOfDay(this.time)
  }

  private ensureOverlaySources(): void {
    const map = this.map
    if (!map) return
    if (!map.getSource('hp-rings')) {
      map.addSource('hp-rings', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
      map.addLayer({
        id: 'hp-rings-fill',
        type: 'fill',
        source: 'hp-rings',
        paint: { 'fill-color': '#B8935A', 'fill-opacity': 0.08 },
      })
      map.addLayer({
        id: 'hp-rings-line',
        type: 'line',
        source: 'hp-rings',
        paint: {
          'line-color': '#C4A46A',
          'line-width': 2,
          'line-opacity': 0.9,
          'line-dasharray': [2, 1.4],
        },
      })
    }
    if (!map.getSource('hp-footprint')) {
      map.addSource('hp-footprint', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
      map.addLayer({
        id: 'hp-footprint-glow',
        type: 'fill',
        source: 'hp-footprint',
        filter: ['==', ['get', 'kind'], 'glow'],
        paint: { 'fill-color': '#B8935A', 'fill-opacity': 0.4 },
      })
      map.addLayer({
        id: 'hp-footprint-core',
        type: 'fill',
        source: 'hp-footprint',
        filter: ['==', ['get', 'kind'], 'core'],
        paint: { 'fill-color': '#A44A36', 'fill-opacity': 0.42 },
      })
      map.addLayer({
        id: 'hp-footprint-halo',
        type: 'line',
        source: 'hp-footprint',
        filter: ['==', ['get', 'kind'], 'glow'],
        paint: {
          'line-color': '#E6DBC9',
          'line-width': 14,
          'line-blur': 5,
          'line-opacity': 0.7,
        },
      })
      map.addLayer({
        id: 'hp-footprint-line',
        type: 'line',
        source: 'hp-footprint',
        paint: {
          'line-color': [
            'case',
            ['==', ['get', 'kind'], 'core'], '#FFF8EC',
            ['==', ['get', 'kind'], 'glow'], '#D4B483',
            '#C45A42',
          ],
          'line-width': ['case', ['==', ['get', 'kind'], 'core'], 3.6, 2.8],
          'line-opacity': 1,
        },
      })
    }
    if (!map.getSource('hp-footprint-point')) {
      map.addSource('hp-footprint-point', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
      map.addLayer({
        id: 'hp-footprint-disc',
        type: 'circle',
        source: 'hp-footprint-point',
        paint: {
          'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 14, 16, 16.7, 42, 19, 96],
          'circle-color': '#B8935A',
          'circle-opacity': 0.28,
          'circle-blur': 0.35,
          'circle-stroke-width': 0,
          'circle-pitch-alignment': 'map',
          'circle-pitch-scale': 'map',
        },
      })
      map.addLayer({
        id: 'hp-footprint-disc-ring',
        type: 'circle',
        source: 'hp-footprint-point',
        paint: {
          'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 14, 11, 16.7, 28, 19, 64],
          'circle-color': '#A44A36',
          'circle-opacity': 0.18,
          'circle-stroke-color': '#F7F1E6',
          'circle-stroke-width': 2.4,
          'circle-stroke-opacity': 0.95,
          'circle-pitch-alignment': 'map',
          'circle-pitch-scale': 'map',
        },
      })
    }
    if (!map.getSource('hp-links')) {
      map.addSource('hp-links', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
      map.addLayer({
        id: 'hp-links-line',
        type: 'line',
        source: 'hp-links',
        paint: {
          'line-color': '#355C50',
          'line-width': 1.2,
          'line-opacity': 0.55,
          'line-dasharray': [1.2, 1.6],
        },
      })
    }
  }

  private syncMarkers(): void {
    const map = this.map
    if (!map) return
    const keep = new Set(this.listings.map((item) => item.id))
    for (const [id, marker] of this.listingMarkers) {
      if (!keep.has(id)) {
        marker.remove()
        this.listingMarkers.delete(id)
      }
    }
    for (const listing of this.listings) {
      let marker = this.listingMarkers.get(listing.id)
      if (!marker) {
        const el = document.createElement('button')
        el.type = 'button'
        el.className = 'hp-pin'
        el.dataset.listingId = listing.id
        el.setAttribute('data-testid', `marker-${listing.id}`)
        el.addEventListener('click', (event) => {
          event.stopPropagation()
          this.callbacks.onListingClick(listing.id)
        })
        el.addEventListener('mouseenter', () => this.callbacks.onListingHover(listing.id))
        el.addEventListener('mouseleave', () => this.callbacks.onListingHover(null))
        marker = new Marker({ element: el, anchor: 'bottom', pitchAlignment: 'viewport' })
          .setLngLat([listing.lng, listing.lat])
          .addTo(map)
        this.listingMarkers.set(listing.id, marker)
      }
      const el = marker.getElement()
      const visible = this.visibleIds.has(listing.id)
      const active = this.activeId === listing.id
      const hover = this.hoverId === listing.id
      el.style.display = visible ? 'flex' : 'none'
      el.classList.toggle('is-active', active)
      el.classList.toggle('is-hover', hover)
      el.innerHTML = `<span class="hp-footprint-mark" aria-hidden="true"></span><span class="hp-pin-id">${listing.id}</span><span class="hp-pin-price">${aud(midpoint(listing.priceMin, listing.priceMax), true)}</span>`
    }
  }

  private syncAmenities(): void {
    const map = this.map
    if (!map) return
    const active = this.amenities.filter((item) => this.categories.includes(item.category))
    const keep = new Set(active.map((item) => item.id))
    for (const [id, marker] of this.amenityMarkers) {
      if (!keep.has(id)) {
        marker.remove()
        this.amenityMarkers.delete(id)
      }
    }
    for (const amenity of active) {
      if (this.amenityMarkers.has(amenity.id)) continue
      const colour = AMENITY_CATEGORIES.find((item) => item.id === amenity.category)?.colour ?? '#355C50'
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'hp-amenity'
      el.style.setProperty('--amenity', colour)
      el.title = amenity.name
      el.dataset.testid = `amenity-${amenity.id}`
      el.innerHTML = `<span></span>`
      el.addEventListener('click', (event) => {
        event.stopPropagation()
        this.callbacks.onAmenityClick(amenity.id)
        this.popup?.remove()
        this.popup = new Popup({ offset: 16, closeButton: true, className: 'hp-popup' })
          .setLngLat([amenity.lng, amenity.lat])
          .setHTML(`<strong>${amenity.name}</strong><em>Approximate location · OSM ${amenity.osm}</em>`)
          .addTo(map)
      })
      const marker = new Marker({ element: el, anchor: 'center' }).setLngLat([amenity.lng, amenity.lat]).addTo(map)
      this.amenityMarkers.set(amenity.id, marker)
    }
    this.syncLinks()
  }

  private syncRings(): void {
    const map = this.map
    if (!map || !map.getSource('hp-rings')) return
    const source = map.getSource('hp-rings') as GeoJSONSource
    const footprint = map.getSource('hp-footprint') as GeoJSONSource | undefined
    const footprintPoint = map.getSource('hp-footprint-point') as GeoJSONSource | undefined
    if (!this.ringListing) {
      source.setData({ type: 'FeatureCollection', features: [] })
      footprint?.setData({ type: 'FeatureCollection', features: [] })
      footprintPoint?.setData({ type: 'FeatureCollection', features: [] })
      this.syncLinks()
      return
    }
    source.setData({
      type: 'FeatureCollection',
      features: this.ringRadii.map((radius) => ({
        type: 'Feature',
        properties: { radius },
        geometry: circlePolygon(this.ringListing!.lng, this.ringListing!.lat, radius),
      })),
    })
    footprint?.setData({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { kind: 'glow' },
          geometry: circlePolygon(this.ringListing.lng, this.ringListing.lat, FOOTPRINT_GLOW_M),
        },
        {
          type: 'Feature',
          properties: { kind: 'core' },
          geometry: circlePolygon(this.ringListing.lng, this.ringListing.lat, FOOTPRINT_CORE_M),
        },
        {
          type: 'Feature',
          properties: { kind: 'outer' },
          geometry: circlePolygon(this.ringListing.lng, this.ringListing.lat, FOOTPRINT_OUTER_M),
        },
      ],
    })
    footprintPoint?.setData({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {},
          geometry: { type: 'Point', coordinates: [this.ringListing.lng, this.ringListing.lat] },
        },
      ],
    })
    this.syncLinks()
  }

  private syncLinks(): void {
    const map = this.map
    if (!map || !map.getSource('hp-links')) return
    const source = map.getSource('hp-links') as GeoJSONSource
    if (!this.ringListing || this.categories.length === 0) {
      source.setData({ type: 'FeatureCollection', features: [] })
      return
    }
    const listing = this.ringListing
    const features = this.categories.flatMap((category) => {
      const nearest = this.amenities
        .filter((item) => item.category === category)
        .map((item) => ({
          item,
          d: (item.lat - listing.lat) ** 2 + (item.lng - listing.lng) ** 2,
        }))
        .sort((a, b) => a.d - b.d)[0]
      if (!nearest) return []
      return [
        {
          type: 'Feature' as const,
          properties: {},
          geometry: {
            type: 'LineString' as const,
            coordinates: [
              [listing.lng, listing.lat],
              [nearest.item.lng, nearest.item.lat],
            ],
          },
        },
      ]
    })
    source.setData({ type: 'FeatureCollection', features })
  }

  private collapseAttribution(): void {
    const attrib = this.map?.getContainer().querySelector('.maplibregl-ctrl-attrib')
    if (!attrib) return
    attrib.classList.add('maplibregl-compact')
    attrib.classList.remove('maplibregl-compact-show')
    attrib.setAttribute('open', '')
  }

  private clearMarkers(store: globalThis.Map<string, Marker>): void {
    for (const marker of store.values()) marker.remove()
    store.clear()
  }
}
