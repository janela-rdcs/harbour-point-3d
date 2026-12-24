import { useMemo, useState } from 'react'
import { MapCanvas } from '../../components/MapCanvas'
import { AMENITIES, AMENITY_CATEGORIES } from '../../data/amenities'
import { LISTINGS, fullAddress } from '../../data/listings'
import { framedHomeCamera } from '../../data/neighbourhoods'
import { imageUrl } from '../../lib/assets'
import { audGuide } from '../../lib/format'
import { EngineModal } from '../../shared/EngineModal'
import { LegalFooter, LegalSheet } from '../../shared/LegalSheet'
import { PropertyDossier } from '../../shared/PropertyDossier'
import { listingTelemetry } from '../../shared/telemetry'
import { useHarbourMap } from '../../shared/useHarbourMap'
import { VersionSwitcher } from '../../shared/VersionSwitcher'
import type { ListingImage, Mood } from '../../types'
import '../../shared/shared-chrome.css'
import './monolith.css'

const MODEL: ListingImage = {
  src: imageUrl('versions/monolith-model.webp'),
  alt: 'Cantilevered concrete residence above the harbour at blue hour',
  kind: 'editorial',
}
const INTERIOR: ListingImage = {
  src: imageUrl('versions/monolith-interior.webp'),
  alt: 'Dark stone interior with Harbour Bridge night view',
  kind: 'interior',
}

const SUN_PATHS: { id: string; label: string; short: string; mood: Mood; time: number }[] = [
  { id: 'morning', label: 'Morning East', short: 'Morning', mood: 'daylight', time: 0.12 },
  { id: 'noon', label: 'Solar Noon', short: 'Noon', mood: 'daylight', time: 0.4 },
  { id: 'golden', label: 'Golden West', short: 'Golden', mood: 'dusk', time: 0.62 },
  { id: 'blue', label: 'Blue Hour', short: 'Blue', mood: 'dusk', time: 0.84 },
  { id: 'night', label: 'Night', short: 'Night', mood: 'night', time: 1 },
]

const RING_OPTIONS = [
  { metres: 300, label: '300 m' },
  { metres: 600, label: '600 m' },
  { metres: 1000, label: '1 km' },
]

export default function MonolithApp() {
  const map = useHarbourMap({ mood: 'night', timeOfDay: 1, camera: framedHomeCamera() })
  const [sunId, setSunId] = useState('night')
  const [rings, setRings] = useState<number[]>([300, 600, 1000])
  const [legalOpen, setLegalOpen] = useState(false)
  const [dossierOpen, setDossierOpen] = useState(false)
  const [focusId, setFocusId] = useState(LISTINGS[0].id)
  const [mobileAmenities, setMobileAmenities] = useState(false)
  const visibleIds = useMemo(() => new Set(LISTINGS.map((item) => item.id)), [])
  const focus = LISTINGS.find((item) => item.id === (map.activeId ?? focusId)) ?? LISTINGS[0]
  const telemetry = listingTelemetry(focus)

  const applySun = (id: string) => {
    const next = SUN_PATHS.find((item) => item.id === id)
    if (!next) return
    setSunId(id)
    map.setMood(next.mood)
    map.setTimeOfDay(next.time)
  }

  const browse = (id: string) => {
    const listing = LISTINGS.find((item) => item.id === id)
    if (!listing) return
    setFocusId(id)
    setDossierOpen(false)
    map.setActiveId(null)
    map.setOrbit(false)
    map.fly({ lng: listing.lng, lat: listing.lat, zoom: 16.85, pitch: 68, bearing: -22 }, 2400)
  }

  const openDossier = (id: string) => {
    setFocusId(id)
    setDossierOpen(true)
    map.selectListing(id, { zoom: 16.85, pitch: 68, bearing: -22 })
  }

  return (
    <div className={`monolith-shell ${dossierOpen && map.selected ? 'has-dossier' : ''}`}>
      <MapCanvas
        engineId={map.engineId}
        mood={map.mood}
        timeOfDay={map.timeOfDay}
        camera={map.mountCamera}
        listings={LISTINGS}
        visibleIds={visibleIds}
        activeId={map.activeId}
        hoverId={map.hoverId}
        amenities={AMENITIES}
        categories={map.categories}
        selected={map.selected ?? focus}
        ringRadii={rings}
        orbit={map.orbit}
        onEngine={map.setEngine}
        onListingClick={openDossier}
        onListingHover={map.setHoverId}
        onAmenityClick={(id) => {
          const amenity = AMENITIES.find((item) => item.id === id)
          if (!amenity) return
          map.fly({ lng: amenity.lng, lat: amenity.lat, zoom: 16.8, pitch: 58, bearing: -10 }, 1800)
        }}
        onOrbitStop={() => map.setOrbit(false)}
        onReady={() => map.setMapReady(true)}
        onError={(message) => {
          if (map.engineId === 'google') map.fallbackOpen3d(message)
        }}
      />

      <header className="mono-header">
        <div>
          <div className="mono-kicker">Harbour & Point · Sales gallery</div>
          <strong>
            <span className="mono-title-full">Architectural Monolith</span>
            <span className="mono-title-short">Monolith</span>
          </strong>
        </div>
        <VersionSwitcher current="monolith" />
        <div className="mono-engines">
          <button type="button" className={`chip ${map.engineId === 'maplibre' ? 'is-on' : ''}`} data-testid="engine-open3d" onClick={() => map.setEngineId('maplibre')}>Open 3D</button>
          <button type="button" className={`chip ${map.engineId === 'google' ? 'is-on' : ''}`} data-testid="engine-google" onClick={map.requestGoogle}>Photoreal 3D</button>
        </div>
      </header>

      <aside className="mono-rail">
        <img src={MODEL.src} alt={MODEL.alt} className="mono-hero" loading="eager" decoding="async" fetchPriority="high" />
        <img src={INTERIOR.src} alt={INTERIOR.alt} className="mono-hero secondary" loading="lazy" decoding="async" />
        <div className="mono-list" data-testid="monolith-list">
          {LISTINGS.map((listing) => (
            <button
              key={listing.id}
              type="button"
              className={`mono-card ${focus.id === listing.id ? 'is-on' : ''}`}
              data-testid={`card-${listing.id}`}
              onMouseEnter={() => map.setHoverId(listing.id)}
              onMouseLeave={() => map.setHoverId(null)}
              onClick={() => browse(listing.id)}
            >
              <span className="font-mono">{listing.id}</span>
              <strong>{listing.address}</strong>
              <em>{audGuide(listing.priceMin, listing.priceMax)}</em>
            </button>
          ))}
        </div>
      </aside>

      <aside className="mono-hud" data-testid="telemetry-hud">
        <div className="mono-kicker">Live architectural telemetry</div>
        <h2>{focus.address}</h2>
        <p className="font-mono">{fullAddress(focus)}</p>
        <dl>
          <div><dt>Lot area</dt><dd>{telemetry.lotLabel}</dd></div>
          <div><dt>Internal</dt><dd>{telemetry.internalLabel}</dd></div>
          <div><dt>Floors</dt><dd>{telemetry.floorsLabel}</dd></div>
          <div><dt>Height</dt><dd>{telemetry.heightLabel}</dd></div>
          <div><dt>Aspect</dt><dd>{telemetry.aspect}</dd></div>
          <div><dt>Frontage</dt><dd>{telemetry.frontage}</dd></div>
          <div><dt>Coordinates</dt><dd>{telemetry.coordinates}</dd></div>
        </dl>
        <button className="cta" type="button" data-testid="open-dossier" onClick={() => openDossier(focus.id)}>Open dossier</button>
      </aside>

      <div className="mono-mobile-list" data-testid="monolith-mobile-list">
        <div className="mono-mobile-chips">
          {LISTINGS.map((listing) => (
            <button
              key={listing.id}
              type="button"
              className={`chip ${focus.id === listing.id ? 'is-on' : ''}`}
              data-testid={`mobile-card-${listing.id}`}
              onClick={() => browse(listing.id)}
            >
              {listing.id}
            </button>
          ))}
        </div>
        <div className="mono-mobile-actions">
          <button className="cta" type="button" data-testid="mobile-open-dossier" onClick={() => openDossier(focus.id)}>Dossier</button>
          <button
            type="button"
            className={`chip ${mobileAmenities || map.categories.length ? 'is-on' : ''}`}
            data-testid="mobile-amenities"
            onClick={() => setMobileAmenities((value) => !value)}
          >
            Amenities
          </button>
        </div>
      </div>

      <div className={`mono-bottom ${mobileAmenities ? 'show-amenities' : ''}`}>
        <div className="sun-path" data-testid="sun-path">
          <div className="sun-path-chips">
            {SUN_PATHS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${sunId === item.id ? 'is-on' : ''}`}
                data-testid={`sun-${item.id}`}
                onClick={() => applySun(item.id)}
              >
                <span className="sun-full">{item.label}</span>
                <span className="sun-short">{item.short}</span>
              </button>
            ))}
          </div>
          <label className="font-mono sun-slider">
            Sun path
            <input
              data-testid="sun-slider"
              type="range"
              min={0}
              max={4}
              step={1}
              value={SUN_PATHS.findIndex((item) => item.id === sunId)}
              onChange={(event) => applySun(SUN_PATHS[Number(event.target.value)].id)}
            />
          </label>
        </div>
        <div className="ring-toggles" data-testid="ring-toggles">
          {RING_OPTIONS.map((item) => (
            <button
              key={item.metres}
              type="button"
              className={`chip ${rings.includes(item.metres) ? 'is-on' : ''}`}
              data-testid={`ring-${item.metres}`}
              onClick={() =>
                setRings((current) =>
                  current.includes(item.metres) ? current.filter((value) => value !== item.metres) : [...current, item.metres],
                )
              }
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="amenity-toggles" data-testid="amenity-toggles">
          {AMENITY_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${map.categories.includes(item.id) ? 'is-on' : ''}`}
              data-testid={`amenity-cat-${item.id}`}
              onClick={() =>
                map.setCategories((current) =>
                  current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id],
                )
              }
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <LegalFooter onOpen={() => setLegalOpen(true)} />

      {dossierOpen && map.selected && (
        <PropertyDossier
          key={map.selected.id}
          listing={map.selected}
          categories={map.categories}
          extraImages={[MODEL, INTERIOR]}
          tone="dark"
          title="Architectural dossier"
          onClose={() => {
            setDossierOpen(false)
            map.setActiveId(null)
          }}
          onAmenity={(id) => {
            const amenity = AMENITIES.find((item) => item.id === id)
            if (!amenity) return
            map.fly({ lng: amenity.lng, lat: amenity.lat, zoom: 16.8, pitch: 58, bearing: -10 }, 1800)
          }}
        />
      )}

      {!map.mapReady && <div className="map-loading">Calibrating harbour model…</div>}
      <LegalSheet open={legalOpen} onClose={() => setLegalOpen(false)} />
      <EngineModal
        open={map.engineOpen}
        googleKeyDraft={map.googleKeyDraft}
        engineError={map.engineError}
        onClose={() => map.setEngineOpen(false)}
        onGoogleKey={map.setGoogleKeyDraft}
        onSave={map.saveGoogleKey}
        onClear={map.clearGoogleKey}
      />
      {map.toast && <div className="toast">{map.toast}</div>}
    </div>
  )
}
