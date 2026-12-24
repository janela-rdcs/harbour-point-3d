import { useCallback, useEffect, useRef, useState } from 'react'
import { listingById } from '../data/listings'
import type { MapEngine } from '../map/types'
import { clearSessionGoogleKey, readGoogleKey, writeSessionGoogleKey } from '../map/types'
import type { AmenityCategory, CameraState, EngineId, Listing, Mood } from '../types'
import { flyDuration } from './motion'

export function qaMode(): boolean {
  return new URLSearchParams(window.location.search).has('qa')
}

export function useHarbourMap(initial: {
  mood: Mood
  timeOfDay: number
  camera: CameraState
}) {
  const [mood, setMood] = useState<Mood>(initial.mood)
  const [timeOfDay, setTimeOfDay] = useState(initial.timeOfDay)
  const [engineId, setEngineId] = useState<EngineId>('maplibre')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [categories, setCategories] = useState<AmenityCategory[]>([])
  const [orbit, setOrbit] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [googleKeyDraft, setGoogleKeyDraft] = useState('')
  const [engineOpen, setEngineOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const engineRef = useRef<MapEngine | null>(null)
  const [mountCamera] = useState(initial.camera)
  const cameraRef = useRef(mountCamera)

  const selected: Listing | null = activeId ? listingById(activeId) ?? null : null

  const fly = useCallback((camera: CameraState, duration = 2200) => {
    cameraRef.current = camera
    engineRef.current?.flyTo(camera, flyDuration(duration))
  }, [])

  const selectListing = useCallback((id: string, camera?: Partial<CameraState>) => {
    const listing = listingById(id)
    if (!listing) return
    setActiveId(id)
    setOrbit(false)
    fly({
      lng: listing.lng,
      lat: listing.lat,
      zoom: camera?.zoom ?? 16.7,
      pitch: camera?.pitch ?? 64,
      bearing: camera?.bearing ?? -18,
    }, 2400)
  }, [fly])

  const requestGoogle = () => {
    if (readGoogleKey()) {
      setEngineId('google')
      setEngineError(null)
      return
    }
    setEngineOpen(true)
  }

  const saveGoogleKey = () => {
    if (!googleKeyDraft.trim()) {
      setEngineError('Paste a Google Maps Platform API key, or stay on Open 3D.')
      return
    }
    writeSessionGoogleKey(googleKeyDraft)
    setEngineOpen(false)
    setEngineError(null)
    setEngineId('google')
  }

  const fallbackOpen3d = (message: string) => {
    setEngineError(message)
    setEngineId('maplibre')
    setToast('Google Photoreal 3D was unavailable. Open 3D remains active.')
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  return {
    mood,
    setMood,
    timeOfDay,
    setTimeOfDay,
    engineId,
    setEngineId,
    activeId,
    setActiveId,
    hoverId,
    setHoverId,
    categories,
    setCategories,
    orbit,
    setOrbit,
    mapReady,
    setMapReady,
    engineError,
    googleKeyDraft,
    setGoogleKeyDraft,
    engineOpen,
    setEngineOpen,
    toast,
    setToast,
    engineRef,
    cameraRef,
    mountCamera,
    selected,
    setEngine: (engine: MapEngine | null) => {
      engineRef.current = engine
    },
    fly,
    selectListing,
    requestGoogle,
    saveGoogleKey,
    fallbackOpen3d,
    clearGoogleKey: () => {
      clearSessionGoogleKey()
      setGoogleKeyDraft('')
      setEngineId('maplibre')
      setEngineOpen(false)
    },
  }
}
