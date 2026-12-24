import type { Amenity, AmenityCategory, CameraState, EngineId, Listing, Mood } from '../types'

export interface EngineCallbacks {
  onListingClick: (id: string) => void
  onListingHover: (id: string | null) => void
  onAmenityClick: (id: string) => void
  onReady: () => void
  onError: (message: string) => void
  onOrbitStop?: () => void
}

export interface MapEngine {
  readonly id: EngineId
  mount(container: HTMLElement, camera: CameraState, mood: Mood): Promise<void>
  destroy(): void
  flyTo(camera: CameraState, durationMs?: number): void
  getCamera(): CameraState
  setMood(mood: Mood): Promise<void>
  setTimeOfDay(t: number): void
  setListings(listings: Listing[], visibleIds: Set<string>, activeId: string | null, hoverId: string | null): void
  setAmenities(amenities: Amenity[], categories: AmenityCategory[]): void
  setRings(listing: Listing | null): void
  setRingRadii(radii: number[]): void
  startOrbit(target?: { lng: number; lat: number }): void
  stopOrbit(): void
  resize(): void
}

export const SESSION_KEY = 'hp-gmaps-key'

export function readGoogleKey(): string {
  const envKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY
  if (typeof envKey === 'string' && envKey.trim()) return envKey.trim()
  try {
    return sessionStorage.getItem(SESSION_KEY)?.trim() ?? ''
  } catch {
    return ''
  }
}

export function writeSessionGoogleKey(key: string): void {
  sessionStorage.setItem(SESSION_KEY, key.trim())
}

export function clearSessionGoogleKey(): void {
  sessionStorage.removeItem(SESSION_KEY)
}
