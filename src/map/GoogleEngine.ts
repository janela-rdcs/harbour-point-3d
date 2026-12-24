import { AMENITY_CATEGORIES } from '../data/amenities'
import { midpoint, aud } from '../lib/format'
import type { Amenity, AmenityCategory, CameraState, Listing, Mood } from '../types'
import { prefersReducedMotion } from '../shared/motion'
import type { EngineCallbacks, MapEngine } from './types'
import { readGoogleKey } from './types'

type Maps3D = {
  Map3DElement: new (opts: Record<string, unknown>) => HTMLElement & {
    flyCameraTo?: (opts: Record<string, unknown>) => void
    center?: { lat: number; lng: number; altitude?: number }
    range?: number
    tilt?: number
    heading?: number
  }
  Marker3DInteractiveElement?: new (opts: Record<string, unknown>) => HTMLElement
  Marker3DElement?: new (opts: Record<string, unknown>) => HTMLElement
}

function zoomToRange(zoom: number): number {
  return Math.max(180, 42_000_000 / 2 ** zoom / 8)
}

function rangeToZoom(range: number): number {
  return Math.log2(42_000_000 / (range * 8))
}

function loadGoogleMaps(key: string): Promise<void> {
  if (window.google?.maps?.importLibrary) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-hp-gmaps]')
    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('Google Maps failed to load')))
      return
    }
    const script = document.createElement('script')
    script.dataset.hpGmaps = 'true'
    script.async = true
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&libraries=maps3d`
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Google Maps JavaScript API could not be loaded'))
    document.head.appendChild(script)
  })
}

export class GoogleEngine implements MapEngine {
  readonly id = 'google' as const
  private callbacks: EngineCallbacks
  private mapEl: (HTMLElement & {
    flyCameraTo?: (opts: Record<string, unknown>) => void
    center?: { lat: number; lng: number; altitude?: number }
    range?: number
    tilt?: number
    heading?: number
  }) | null = null
  private maps3d: Maps3D | null = null
  private container: HTMLElement | null = null
  private camera: CameraState
  private markers: HTMLElement[] = []
  private orbitFrame = 0
  private orbitLast = 0
  private orbitStop: (() => void) | null = null
  private listings: Listing[] = []
  private visibleIds = new Set<string>()
  private amenities: Amenity[] = []
  private categories: AmenityCategory[] = []

  constructor(callbacks: EngineCallbacks, camera: CameraState) {
    this.callbacks = callbacks
    this.camera = camera
  }

  async mount(container: HTMLElement, camera: CameraState, mood: Mood): Promise<void> {
    const key = readGoogleKey()
    if (!key) throw new Error('A Google Maps Platform API key is required for Photorealistic 3D.')
    this.container = container
    this.camera = camera
    await loadGoogleMaps(key)
    const lib = (await window.google?.maps?.importLibrary('maps3d')) as Maps3D | undefined
    if (!lib?.Map3DElement) throw new Error('Photorealistic 3D library is unavailable for this key.')
    this.maps3d = lib
    const mapEl = new lib.Map3DElement({
      center: { lat: camera.lat, lng: camera.lng, altitude: 40 },
      range: zoomToRange(camera.zoom),
      tilt: Math.min(67.5, camera.pitch),
      heading: camera.bearing,
      mode: mood === 'night' ? 'HYBRID' : 'SATELLITE',
      defaultUIHidden: false,
    })
    mapEl.style.width = '100%'
    mapEl.style.height = '100%'
    container.replaceChildren(mapEl)
    this.mapEl = mapEl
    this.syncMarkers()
    this.callbacks.onReady()
    window.__HP_MAP_READY = true
    window.__HP_ENGINE = 'google'
  }

  destroy(): void {
    this.stopOrbit()
    this.container?.replaceChildren()
    this.mapEl = null
    this.markers = []
    window.__HP_MAP_READY = false
  }

  flyTo(camera: CameraState, durationMs = 2200): void {
    this.stopOrbit()
    this.camera = camera
    const endCamera = {
      center: { lat: camera.lat, lng: camera.lng, altitude: 30 },
      range: zoomToRange(camera.zoom),
      tilt: Math.min(67.5, camera.pitch),
      heading: camera.bearing,
    }
    const duration = prefersReducedMotion() ? 0 : durationMs
    if (this.mapEl?.flyCameraTo && duration > 0) {
      this.mapEl.flyCameraTo({ endCamera, durationMillis: duration })
    } else if (this.mapEl) {
      this.mapEl.center = endCamera.center
      this.mapEl.range = endCamera.range
      this.mapEl.tilt = endCamera.tilt
      this.mapEl.heading = endCamera.heading
    }
  }

  getCamera(): CameraState {
    const el = this.mapEl
    if (!el?.center) return this.camera
    const range = el.range ?? zoomToRange(this.camera.zoom)
    return {
      lat: el.center.lat,
      lng: el.center.lng,
      zoom: rangeToZoom(range),
      pitch: el.tilt ?? this.camera.pitch,
      bearing: el.heading ?? this.camera.bearing,
    }
  }

  async setMood(_mood: Mood): Promise<void> {
    // Photorealistic tiles keep their own lighting; UI tint is handled by the shell.
  }

  setTimeOfDay(_t: number): void {
    // Google 3D uses native lighting.
  }

  setListings(
    listings: Listing[],
    visibleIds: Set<string>,
    _activeId: string | null,
    _hoverId: string | null,
  ): void {
    this.listings = listings
    this.visibleIds = visibleIds
    this.syncMarkers()
  }

  setAmenities(amenities: Amenity[], categories: AmenityCategory[]): void {
    this.amenities = amenities
    this.categories = categories
    this.syncMarkers()
  }

  setRings(_listing: Listing | null): void {
    // Distance rings stay a MapLibre overlay; Google mode keeps amenity markers.
  }

  setRingRadii(_radii: number[]): void {
    // Distance rings stay a MapLibre overlay.
  }

  startOrbit(target?: { lng: number; lat: number }): void {
    this.stopOrbit()
    if (!this.mapEl || prefersReducedMotion()) return
    if (target) {
      this.flyTo({ ...this.getCamera(), lng: target.lng, lat: target.lat, pitch: 62, zoom: 16.2 }, 800)
    }
    this.orbitLast = 0
    const step = (now: number) => {
      if (!this.mapEl) return
      const dt = this.orbitLast ? Math.min(34, now - this.orbitLast) : 16.7
      this.orbitLast = now
      const cam = this.getCamera()
      this.mapEl.heading = cam.bearing + dt * 0.0108
      this.orbitFrame = window.requestAnimationFrame(step)
    }
    this.orbitFrame = window.requestAnimationFrame(step)
    const stop = () => {
      this.stopOrbit()
      this.callbacks.onOrbitStop?.()
    }
    this.orbitStop = stop
    this.mapEl.addEventListener('pointerdown', stop)
    this.mapEl.addEventListener('wheel', stop, { passive: true })
  }

  stopOrbit(): void {
    if (this.orbitFrame) window.cancelAnimationFrame(this.orbitFrame)
    this.orbitFrame = 0
    this.orbitLast = 0
    if (this.mapEl && this.orbitStop) {
      this.mapEl.removeEventListener('pointerdown', this.orbitStop)
      this.mapEl.removeEventListener('wheel', this.orbitStop)
    }
    this.orbitStop = null
  }

  resize(): void {
    // Custom element fills the container.
  }

  private syncMarkers(): void {
    if (!this.mapEl || !this.maps3d) return
    for (const marker of this.markers) marker.remove()
    this.markers = []
    const MarkerCtor = this.maps3d.Marker3DInteractiveElement ?? this.maps3d.Marker3DElement
    if (!MarkerCtor) return
    for (const listing of this.listings) {
      if (!this.visibleIds.has(listing.id)) continue
      const marker = new MarkerCtor({
        position: { lat: listing.lat, lng: listing.lng },
        altitudeMode: 'RELATIVE_TO_MESH',
        extruded: true,
        label: `${listing.id} · ${aud(midpoint(listing.priceMin, listing.priceMax), true)}`,
      })
      marker.addEventListener('gmp-click', () => this.callbacks.onListingClick(listing.id))
      this.mapEl.append(marker)
      this.markers.push(marker)
    }
    for (const amenity of this.amenities) {
      if (!this.categories.includes(amenity.category)) continue
      const colour = AMENITY_CATEGORIES.find((item) => item.id === amenity.category)?.colour
      const marker = new MarkerCtor({
        position: { lat: amenity.lat, lng: amenity.lng },
        altitudeMode: 'RELATIVE_TO_MESH',
        label: amenity.name,
        extruded: false,
      })
      if (colour) marker.style.setProperty('--amenity', colour)
      marker.addEventListener('gmp-click', () => this.callbacks.onAmenityClick(amenity.id))
      this.mapEl.append(marker)
      this.markers.push(marker)
    }
  }
}
