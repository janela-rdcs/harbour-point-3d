import { useEffect, useRef } from 'react'
import { GoogleEngine } from '../map/GoogleEngine'
import { MapLibreEngine } from '../map/MapLibreEngine'
import type { MapEngine } from '../map/types'
import type { Amenity, AmenityCategory, CameraState, EngineId, Listing, Mood } from '../types'

interface Props {
  engineId: EngineId
  mood: Mood
  timeOfDay: number
  camera: CameraState
  listings: Listing[]
  visibleIds: Set<string>
  activeId: string | null
  hoverId: string | null
  amenities: Amenity[]
  categories: AmenityCategory[]
  selected: Listing | null
  ringRadii?: number[]
  orbit: boolean
  onEngine: (engine: MapEngine | null) => void
  onListingClick: (id: string) => void
  onListingHover: (id: string | null) => void
  onAmenityClick: (id: string) => void
  onReady: () => void
  onError: (message: string) => void
}

export function MapCanvas(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<MapEngine | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    const callbacks = {
      onListingClick: props.onListingClick,
      onListingHover: props.onListingHover,
      onAmenityClick: props.onAmenityClick,
      onReady: props.onReady,
      onError: props.onError,
    }
    const engine: MapEngine =
      props.engineId === 'google' ? new GoogleEngine(callbacks, props.camera) : new MapLibreEngine(callbacks)

    engineRef.current = engine
    props.onEngine(engine)
    engine
      .mount(host, props.camera, props.mood)
      .then(() => {
        if (cancelled) return
        engine.setListings(props.listings, props.visibleIds, props.activeId, props.hoverId)
        engine.setAmenities(props.amenities, props.categories)
        engine.setRings(props.selected)
        if (props.ringRadii) engine.setRingRadii(props.ringRadii)
        engine.setTimeOfDay(props.timeOfDay)
      })
      .catch((error: unknown) => {
        props.onError(error instanceof Error ? error.message : 'Map engine failed')
      })

    const onResize = () => engine.resize()
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
      engine.destroy()
      engineRef.current = null
      props.onEngine(null)
    }
    // Recreate only when the engine changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.engineId])

  useEffect(() => {
    engineRef.current?.setListings(props.listings, props.visibleIds, props.activeId, props.hoverId)
  }, [props.listings, props.visibleIds, props.activeId, props.hoverId])

  useEffect(() => {
    engineRef.current?.setAmenities(props.amenities, props.categories)
  }, [props.amenities, props.categories])

  useEffect(() => {
    engineRef.current?.setRings(props.selected)
  }, [props.selected])

  useEffect(() => {
    if (props.ringRadii) engineRef.current?.setRingRadii(props.ringRadii)
  }, [props.ringRadii])

  useEffect(() => {
    void engineRef.current?.setMood(props.mood)
  }, [props.mood])

  useEffect(() => {
    engineRef.current?.setTimeOfDay(props.timeOfDay)
  }, [props.timeOfDay])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    if (props.orbit) {
      const target = props.selected ? { lng: props.selected.lng, lat: props.selected.lat } : undefined
      engine.startOrbit(target)
    } else {
      engine.stopOrbit()
    }
  }, [props.orbit, props.selected])

  return <div ref={hostRef} className="map-stage" data-testid="map-stage" />
}
