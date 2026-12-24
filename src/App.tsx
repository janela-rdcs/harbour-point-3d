import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AMENITIES, AMENITY_CATEGORIES } from './data/amenities'
import { LISTINGS, listingById } from './data/listings'
import { HOME_CAMERA, INTRO_MID, INTRO_START, NEIGHBOURHOODS, PILL_NEIGHBOURHOODS, TOUR_STOPS, framedHomeCamera } from './data/neighbourhoods'
import { ListingsRail } from './components/ListingsRail'
import { MapCanvas } from './components/MapCanvas'
import { Overlays } from './components/Overlays'
import { PropertyDrawer } from './components/PropertyDrawer'
import { Wordmark } from './components/Wordmark'
import { imageUrl } from './lib/assets'
import { VersionSwitcher } from './shared/VersionSwitcher'
import { midpoint } from './lib/format'
import type { MapEngine } from './map/types'
import { prefersReducedMotion } from './shared/motion'
import { clearSessionGoogleKey, readGoogleKey, writeSessionGoogleKey } from './map/types'
import type {
  AmenityCategory,
  CameraPreset,
  EngineId,
  Filters,
  LegalDoc,
  Listing,
  Mood,
  NeighbourhoodId,
  OverlayId,
} from './types'

const DEFAULT_FILTERS: Filters = {
  query: '',
  priceMin: 1_500_000,
  priceMax: 12_000_000,
  beds: 0,
  types: [],
  tags: [],
  viewlines: [],
  neighbourhood: 'all',
  sort: 'price-asc',
}

function qaMode(): boolean {
  return new URLSearchParams(window.location.search).has('qa')
}

function matchesNeighbourhood(listing: Listing, id: NeighbourhoodId): boolean {
  if (id === 'all' || id === 'harbour') return true
  if (id === 'mcmahons-point') return listing.neighbourhood === 'mcmahons-point' || listing.neighbourhood === 'blues-point'
  return listing.neighbourhood === id
}

export default function App() {
  const [mood, setMood] = useState<Mood>('daylight')
  const [timeOfDay, setTimeOfDay] = useState(0.4)
  const [engineId, setEngineId] = useState<EngineId>('maplibre')
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [categories, setCategories] = useState<AmenityCategory[]>([])
  const [overlay, setOverlay] = useState<OverlayId>(null)
  const [legalDoc, setLegalDoc] = useState<LegalDoc>('disclaimer')
  const [railCollapsed, setRailCollapsed] = useState(window.innerWidth < 900)
  const [mobilePanel, setMobilePanel] = useState<'controls' | 'amenities' | null>(null)
  const [intro, setIntro] = useState(!qaMode() && !prefersReducedMotion())
  const [orbit, setOrbit] = useState(false)
  const [touring, setTouring] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [googleKeyDraft, setGoogleKeyDraft] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const engineRef = useRef<MapEngine | null>(null)
  const [mountCamera] = useState(() => (intro ? INTRO_START : framedHomeCamera()))
  const cameraRef = useRef(mountCamera)
  const tourTimer = useRef<number>(0)

  const selected = activeId ? listingById(activeId) ?? null : null

  const visible = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const rows = LISTINGS.filter((listing) => {
      const price = midpoint(listing.priceMin, listing.priceMax)
      if (price < filters.priceMin || price > filters.priceMax) return false
      if (filters.beds && listing.beds < filters.beds) return false
      if (filters.types.length && !filters.types.includes(listing.type)) return false
      if (filters.tags.length && !filters.tags.some((tag) => listing.tags.includes(tag))) return false
      if (!matchesNeighbourhood(listing, filters.neighbourhood)) return false
      if (q && !`${listing.id} ${listing.address} ${listing.suburb} ${listing.style}`.toLowerCase().includes(q)) return false
      return true
    })
    rows.sort((a, b) => {
      if (filters.sort === 'beds-desc') return b.beds - a.beds
      const pa = midpoint(a.priceMin, a.priceMax)
      const pb = midpoint(b.priceMin, b.priceMax)
      return filters.sort === 'price-desc' ? pb - pa : pa - pb
    })
    return rows
  }, [filters])

  const visibleIds = useMemo(() => new Set(visible.map((item) => item.id)), [visible])

  useEffect(() => {
    document.documentElement.classList.remove('mood-daylight', 'mood-dusk', 'mood-night')
    document.documentElement.classList.add(`mood-${mood}`)
  }, [mood])

  const fly = useCallback((camera: typeof HOME_CAMERA, duration = 2200) => {
    cameraRef.current = camera
    engineRef.current?.flyTo(camera, prefersReducedMotion() ? 0 : duration)
  }, [])

  const selectListing = useCallback((id: string) => {
    const listing = listingById(id)
    if (!listing) return
    setActiveId(id)
    setOrbit(false)
    setTouring(false)
    setMobilePanel(null)
    setRailCollapsed(window.innerWidth < 900)
    fly({ lng: listing.lng, lat: listing.lat, zoom: 16.7, pitch: 64, bearing: -18 }, 2400)
  }, [fly])

  const flyNeighbourhood = (id: NeighbourhoodId) => {
    const hood = NEIGHBOURHOODS.find((item) => item.id === id)
    if (!hood) return
    setFilters((current) => ({ ...current, neighbourhood: id === 'harbour' ? 'all' : id }))
    setOrbit(false)
    fly({ lng: hood.lng, lat: hood.lat, zoom: hood.zoom, pitch: hood.pitch, bearing: hood.bearing })
  }

  const runPreset = (preset: CameraPreset) => {
    setTouring(false)
    if (preset === 'orbit') {
      setOrbit((value) => !value)
      return
    }
    setOrbit(false)
    if (preset === 'aerial') {
      fly({ ...framedHomeCamera(), zoom: 14.8, pitch: 40, bearing: -12 })
    } else if (preset === 'street') {
      const target = selected ?? { lng: HOME_CAMERA.lng, lat: HOME_CAMERA.lat }
      fly({ lng: target.lng, lat: target.lat, zoom: 17.2, pitch: 72, bearing: -20 })
    } else if (preset === 'tour') {
      setTouring(true)
    }
  }

  useEffect(() => {
    if (!touring) {
      window.clearTimeout(tourTimer.current)
      return
    }
    let index = 0
    const step = () => {
      const stop = TOUR_STOPS[index]
      fly(stop, 2600)
      index += 1
      if (index < TOUR_STOPS.length) {
        tourTimer.current = window.setTimeout(step, 3200)
      } else {
        setTouring(false)
      }
    }
    step()
    return () => window.clearTimeout(tourTimer.current)
  }, [touring, fly])

  useEffect(() => {
    if (!mapReady || !intro) return
    const t1 = window.setTimeout(() => fly(INTRO_MID, 2800), 400)
    const t2 = window.setTimeout(() => fly(framedHomeCamera(), 3200), 3400)
    const t3 = window.setTimeout(() => setIntro(false), 7000)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [mapReady, intro, fly])

  const requestGoogle = () => {
    if (readGoogleKey()) {
      setEngineId('google')
      setEngineError(null)
      return
    }
    setOverlay('engine')
  }

  const saveGoogleKey = () => {
    if (!googleKeyDraft.trim()) {
      setEngineError('Paste a Google Maps Platform API key, or stay on Open 3D.')
      return
    }
    writeSessionGoogleKey(googleKeyDraft)
    setOverlay(null)
    setEngineError(null)
    setEngineId('google')
  }

  const fallbackOpen3d = (message: string) => {
    setEngineError(message)
    setEngineId('maplibre')
    setToast('Google Photoreal 3D was unavailable. Open 3D remains active.')
  }

  const todTint =
    timeOfDay < 0.25 ? 'rgba(180,190,220,0.35)' :
    timeOfDay < 0.55 ? 'rgba(255,255,255,0)' :
    timeOfDay < 0.8 ? 'rgba(196,122,88,0.28)' :
    'rgba(12,27,36,0.35)'

  return (
    <div className={`app-shell ${selected ? 'has-drawer' : ''} ${railCollapsed ? 'rail-collapsed' : ''} ${mobilePanel ? 'mobile-panel-open' : ''}`}>
      <MapCanvas
        engineId={engineId}
        mood={mood}
        timeOfDay={timeOfDay}
        camera={mountCamera}
        listings={LISTINGS}
        visibleIds={visibleIds}
        activeId={activeId}
        hoverId={hoverId}
        amenities={AMENITIES}
        categories={categories}
        selected={selected}
        orbit={orbit}
        onEngine={(engine) => {
          engineRef.current = engine
        }}
        onListingClick={selectListing}
        onListingHover={setHoverId}
        onAmenityClick={(id) => {
          const amenity = AMENITIES.find((item) => item.id === id)
          if (!amenity) return
          fly({ lng: amenity.lng, lat: amenity.lat, zoom: 16.8, pitch: 58, bearing: -10 }, 1800)
        }}
        onOrbitStop={() => setOrbit(false)}
        onReady={() => setMapReady(true)}
        onError={(message) => {
          if (engineId === 'google') fallbackOpen3d(message)
          else setEngineError(message)
        }}
      />
      <div className="tod-overlay" style={{ background: todTint }} />

      {intro && (
        <div className="intro" style={{ ['--intro-image' as string]: `url(${imageUrl('12-sydney-harbour-editorial.webp')})` }}>
          <button className="ghost skip-intro" type="button" data-testid="skip-intro" onClick={() => { setIntro(false); fly(framedHomeCamera(), 800) }}>
            Skip intro
          </button>
          <div>
            <div className="font-mono" style={{ letterSpacing: '0.16em', textTransform: 'uppercase', fontSize: 12 }}>Kirribilli · Sydney Harbour</div>
            <h1 className="font-display" style={{ fontSize: 'clamp(36px, 6vw, 68px)', margin: '8px 0' }}>Harbour homes, seen from above.</h1>
            <p>Lower North Shore property, mapped in three dimensions.</p>
          </div>
        </div>
      )}

      <header className="hud-header glass">
        <Wordmark />
        <VersionSwitcher current="classic" />
        <nav className="nav-links">
          <button type="button" className="is-on">
            <span className="nav-full">3D Map Explorer</span>
            <span className="nav-short">Map</span>
          </button>
          <button type="button" onClick={() => setOverlay('listings-grid')}>Listings</button>
          <button type="button" onClick={() => setOverlay('neighbourhoods')}>
            <span className="nav-full">Neighbourhood Guide</span>
            <span className="nav-short">Neighbourhoods</span>
          </button>
          <button type="button" onClick={() => setOverlay('buyers')}>
            <span className="nav-full">Buyers & NSW Stamp Duty Guide</span>
            <span className="nav-short">Stamp duty</span>
          </button>
          <button type="button" onClick={() => setOverlay('appraisal')}>
            <span className="nav-full">Private Appraisal</span>
            <span className="nav-short">Appraisal</span>
          </button>
          <button type="button" onClick={() => { setLegalDoc('disclaimer'); setOverlay('legal') }}>
            <span className="nav-full">Legal / Compliance Drafts</span>
            <span className="nav-short">Legal</span>
          </button>
        </nav>
        <div className="header-tools">
          <button type="button" className={`chip ${engineId === 'maplibre' ? 'is-on' : ''}`} data-testid="engine-open3d" onClick={() => setEngineId('maplibre')}>Open 3D</button>
          <button type="button" className={`chip ${engineId === 'google' ? 'is-on' : ''}`} data-testid="engine-google" onClick={requestGoogle}>Photoreal 3D</button>
        </div>
      </header>

      <div className="mood-cluster glass">
        {([
          ['daylight', 'Harbour Daylight'],
          ['dusk', 'Bridge Dusk'],
          ['night', 'Sydney Night'],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" className={`chip ${mood === id ? 'is-on' : ''}`} data-testid={`mood-${id}`} onClick={() => setMood(id)}>
            <span className="mood-full">{label}</span>
            <span className="mood-short">{id === 'daylight' ? 'Day' : id === 'dusk' ? 'Dusk' : 'Night'}</span>
          </button>
        ))}
        <label className="font-mono tod-label">
          Time of day
          <input
            data-testid="tod-slider"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={timeOfDay}
            onChange={(event) => setTimeOfDay(Number(event.target.value))}
          />
        </label>
        <button
          type="button"
          className={`chip mobile-only ${mobilePanel === 'controls' ? 'is-on' : ''}`}
          data-testid="mobile-controls"
          onClick={() => setMobilePanel((current) => (current === 'controls' ? null : 'controls'))}
        >
          Controls
        </button>
        <button
          type="button"
          className={`chip mobile-only ${mobilePanel === 'amenities' || categories.length ? 'is-on' : ''}`}
          data-testid="mobile-amenities"
          onClick={() => setMobilePanel((current) => (current === 'amenities' ? null : 'amenities'))}
        >
          Amenities
        </button>
      </div>

      <div className="pills-row glass" data-testid="neighbourhood-pills">
        {PILL_NEIGHBOURHOODS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`chip ${filters.neighbourhood === item.id || (item.id === 'harbour' && filters.neighbourhood === 'all') ? 'is-on' : ''}`}
            onClick={() => flyNeighbourhood(item.id)}
          >
            <span className="pill-full">{item.label}</span>
            <span className="pill-short">{item.short ?? item.label}</span>
          </button>
        ))}
      </div>

      <ListingsRail
        listings={visible}
        filters={filters}
        activeId={activeId}
        hoverId={hoverId}
        collapsed={railCollapsed}
        onCollapsed={setRailCollapsed}
        onFilters={setFilters}
        onHover={setHoverId}
        onSelect={selectListing}
      />

      {selected && (
        <PropertyDrawer
          key={selected.id}
          listing={selected}
          categories={categories}
          onClose={() => setActiveId(null)}
          onAmenity={(id) => {
            const amenity = AMENITIES.find((item) => item.id === id)
            if (!amenity) return
            fly({ lng: amenity.lng, lat: amenity.lat, zoom: 16.8, pitch: 58, bearing: -10 }, 1800)
          }}
        />
      )}

      <div className={`bottom-hud ${mobilePanel ? `show-${mobilePanel}` : ''}`}>
        <div className="hud-cluster glass presets-cluster">
          <button type="button" className={`chip mobile-only ${engineId === 'maplibre' ? 'is-on' : ''}`} data-testid="mobile-engine-open3d" onClick={() => setEngineId('maplibre')}>Open 3D</button>
          <button type="button" className={`chip mobile-only ${engineId === 'google' ? 'is-on' : ''}`} data-testid="mobile-engine-google" onClick={requestGoogle}>Photoreal 3D</button>
          <button type="button" className="preset-btn" data-testid="preset-aerial" onClick={() => runPreset('aerial')}>Aerial Overview</button>
          <button type="button" className="preset-btn" data-testid="preset-street" onClick={() => runPreset('street')}>Street-Level Pitch</button>
          <button type="button" className={`preset-btn ${orbit ? 'is-on' : ''}`} data-testid="preset-orbit" onClick={() => runPreset('orbit')}>360° Orbit</button>
          <button type="button" className={`preset-btn ${touring ? 'is-on' : ''}`} data-testid="preset-tour" onClick={() => runPreset('tour')}>Harbour-to-Village Tour</button>
        </div>
        <div className="hud-cluster glass amenity-cluster" data-testid="amenity-toggles">
          {AMENITY_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${categories.includes(item.id) ? 'is-on' : ''}`}
              data-testid={`amenity-cat-${item.id}`}
              onClick={() =>
                setCategories((current) =>
                  current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id],
                )
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <Overlays
        overlay={overlay}
        legalDoc={legalDoc}
        googleKeyDraft={googleKeyDraft}
        engineError={engineError}
        onClose={() => setOverlay(null)}
        onLegal={setLegalDoc}
        onGoogleKey={setGoogleKeyDraft}
        onSaveGoogleKey={saveGoogleKey}
        onClearGoogleKey={() => {
          clearSessionGoogleKey()
          setGoogleKeyDraft('')
          setEngineId('maplibre')
          setOverlay(null)
        }}
        onSelectListing={(id) => {
          setOverlay(null)
          selectListing(id)
        }}
      />

      {toast && (
        <div className="toast glass" role="status">
          {toast}
          <button className="ghost" type="button" onClick={() => setToast(null)} style={{ marginLeft: 8 }}>OK</button>
        </div>
      )}

      {!mapReady && !intro && (
        <div className="toast glass">Loading the harbour map…</div>
      )}
    </div>
  )
}
