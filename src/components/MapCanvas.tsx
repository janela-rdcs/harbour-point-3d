import { useEffect, useLayoutEffect, useRef } from 'react'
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
  onOrbitStop?: () => void
}

export function MapCanvas(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<MapEngine | null>(null)
  const propsRef = useRef(props)
  useLayoutEffect(() => {
    propsRef.current = props
  })

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    const callbacks = {
      onListingClick: (id: string) => propsRef.current.onListingClick(id),
      onListingHover: (id: string | null) => propsRef.current.onListingHover(id),
      onAmenityClick: (id: string) => propsRef.current.onAmenityClick(id),
      onReady: () => propsRef.current.onReady(),
      onError: (message: string) => propsRef.current.onError(message),
      onOrbitStop: () => propsRef.current.onOrbitStop?.(),
    }
    const start = async () => {
      const engine: MapEngine =
        props.engineId === 'google'
          ? new (await import('../map/GoogleEngine')).GoogleEngine(callbacks, props.camera)
          : new MapLibreEngine(callbacks)
      if (cancelled) {
        engine.destroy()
        return
      }
      engineRef.current = engine
      props.onEngine(engine)
      await engine.mount(host, props.camera, props.mood)
      if (cancelled) {
        engine.destroy()
        if (engineRef.current === engine) engineRef.current = null
        return
      }
      engine.setListings(props.listings, props.visibleIds, props.activeId, props.hoverId)
      for (const listing of props.listings) {
        const preview = new Image()
        preview.decoding = 'async'
        preview.src = listing.images[0]?.src ?? ''
      }
      engine.setAmenities(props.amenities, props.categories)
      engine.setRings(props.selected)
      if (props.ringRadii) engine.setRingRadii(props.ringRadii)
      engine.setTimeOfDay(props.timeOfDay)
    }

    start().catch((error: unknown) => {
      props.onError(error instanceof Error ? error.message : 'Map engine failed')
    })

    const onResize = () => engineRef.current?.resize()
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      window.removeEventListener('resize', onResize)
      engineRef.current?.destroy()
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
