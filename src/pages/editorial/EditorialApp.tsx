import { useEffect, useMemo, useState } from 'react'
import { MapCanvas } from '../../components/MapCanvas'
import { AMENITIES } from '../../data/amenities'
import { LISTINGS, fullAddress } from '../../data/listings'
import { framedHomeCamera } from '../../data/neighbourhoods'
import { imageUrl } from '../../lib/assets'
import { audGuide } from '../../lib/format'
import { EngineModal } from '../../shared/EngineModal'
import { LegalFooter, LegalSheet } from '../../shared/LegalSheet'
import { PropertyDossier } from '../../shared/PropertyDossier'
import { useHarbourMap } from '../../shared/useHarbourMap'
import { VersionSwitcher } from '../../shared/VersionSwitcher'
import type { ListingImage } from '../../types'
import '../../shared/shared-chrome.css'
import './editorial.css'

const COVER: ListingImage = {
  src: imageUrl('versions/editorial-cover.webp'),
  alt: 'Travertine harbour living room opening to the Sydney Harbour Bridge',
  kind: 'editorial',
}
const TERRACE: ListingImage = {
  src: imageUrl('versions/editorial-terrace.webp'),
  alt: 'Travertine terrace with olive tree overlooking the harbour',
  kind: 'editorial',
}

export default function EditorialApp() {
  const map = useHarbourMap({ mood: 'daylight', timeOfDay: 0.38, camera: framedHomeCamera({ split: true }) })
  const [focusId, setFocusId] = useState(LISTINGS[0].id)
  const [legalOpen, setLegalOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [mobileView, setMobileView] = useState<'map' | 'story'>('map')
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.innerWidth <= 900)
  const visibleIds = useMemo(() => new Set(LISTINGS.map((item) => item.id)), [])
  const focus = LISTINGS.find((item) => item.id === focusId) ?? LISTINGS[0]

  const browse = (id: string) => {
    setFocusId(id)
    const listing = LISTINGS.find((item) => item.id === id)
    if (!listing) return
    map.setActiveId(id)
    setSheetOpen(false)
    setMobileView('map')
    map.fly({ lng: listing.lng, lat: listing.lat, zoom: 16.45, pitch: 58, bearing: -16 }, 2200)
  }

  const openDossier = (id: string) => {
    setFocusId(id)
    setSheetOpen(true)
    setMobileView('map')
    map.selectListing(id)
  }

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)')
    const sync = () => setCompact(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    window.dispatchEvent(new Event('resize'))
  }, [mobileView, sheetOpen, compact])

  return (
    <div
      className={`editorial-shell ${sheetOpen && map.selected ? 'has-dossier' : ''}`}
      data-mobile-view={mobileView}
    >
      <div className="editorial-mobile-bar" data-testid="editorial-mobile-bar">
        <VersionSwitcher current="editorial" testId="editorial-mobile-switcher" />
        <div className="editorial-view-switch" role="tablist" aria-label="Editorial view">
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'story'}
            className={`chip ${mobileView === 'story' ? 'is-on' : ''}`}
            data-testid="view-story"
            onClick={() => setMobileView('story')}
          >
            Story
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileView === 'map'}
            className={`chip ${mobileView === 'map' ? 'is-on' : ''}`}
            data-testid="view-map"
            onClick={() => setMobileView('map')}
          >
            3D Map
          </button>
        </div>
      </div>
      {(!compact || mobileView === 'story') && (
      <section className="editorial-story">
        <header className="editorial-top">
          <div>
            <div className="editorial-kicker">Harbour & Point · Kirribilli</div>
            <h1>Quiet houses, harbour light.</h1>
          </div>
          <VersionSwitcher current="editorial" />
        </header>

        <figure className="editorial-cover">
          <img src={COVER.src} alt={COVER.alt} decoding="async" fetchPriority="high" loading="eager" />
          <figcaption>Cover study · travertine, linen and the Bridge</figcaption>
        </figure>

        <p className="editorial-lede">
          A calm editorial reading of eight concept residences on the Lower North Shore. Select a home and the 3D harbour map travels with you.
        </p>

        <figure className="editorial-terrace">
          <img src={TERRACE.src} alt={TERRACE.alt} loading="lazy" decoding="async" />
        </figure>

        <div className="editorial-tools">
          <button type="button" className={`chip ${map.engineId === 'maplibre' ? 'is-on' : ''}`} data-testid="engine-open3d" onClick={() => map.setEngineId('maplibre')}>Open 3D</button>
          <button type="button" className={`chip ${map.engineId === 'google' ? 'is-on' : ''}`} data-testid="engine-google" onClick={map.requestGoogle}>Photoreal 3D</button>
        </div>

        <div className="editorial-list" data-testid="editorial-list">
          {LISTINGS.map((listing, index) => (
            <button
              key={listing.id}
              type="button"
              className={`editorial-card ${focusId === listing.id ? 'is-on' : ''}`}
              data-testid={`card-${listing.id}`}
              onMouseEnter={() => map.setHoverId(listing.id)}
              onMouseLeave={() => map.setHoverId(null)}
              onClick={() => browse(listing.id)}
              onDoubleClick={() => openDossier(listing.id)}
            >
              <img
                src={listing.images[0].src}
                alt=""
                loading={index === 0 && !compact ? 'eager' : 'lazy'}
                decoding="async"
                fetchPriority={index === 0 && !compact ? 'high' : 'auto'}
              />
              <span>
                <span className="badge">Placeholder listing — concept only</span>
                <strong>{fullAddress(listing)}</strong>
                <em>{audGuide(listing.priceMin, listing.priceMax)}</em>
                <small>{listing.beds} bed · {listing.internalM2} m² · {listing.viewline}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="editorial-focus">
          <div>
            <div className="editorial-kicker">{focus.id} · {focus.suburb}</div>
            <h2>{focus.address}</h2>
            <p>{focus.summary}</p>
          </div>
          <button className="cta" type="button" data-testid="open-dossier" onClick={() => openDossier(focus.id)}>
            Open private dossier
          </button>
        </div>

        <LegalFooter onOpen={() => setLegalOpen(true)} />
      </section>
      )}

      <section className="editorial-map">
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
          selected={map.selected}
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
        {!map.mapReady && <div className="map-loading">Loading the harbour map…</div>}
        <div className="editorial-map-caption">Sydney Harbour · Open 3D</div>
        {compact && mobileView === 'map' && !sheetOpen && (
          <div className="editorial-map-dock" data-testid="editorial-map-dock">
            <div>
              <div className="editorial-kicker">{focus.id} · {focus.suburb}</div>
              <strong>{focus.address}</strong>
              <em>{audGuide(focus.priceMin, focus.priceMax)}</em>
            </div>
            <button className="cta" type="button" data-testid="open-dossier" onClick={() => openDossier(focus.id)}>
              Open dossier
            </button>
          </div>
        )}
        {sheetOpen && map.selected && (
          <PropertyDossier
            key={map.selected.id}
            listing={map.selected}
            categories={map.categories}
            extraImages={[COVER, TERRACE]}
            title="Private Dossier"
            onClose={() => {
              setSheetOpen(false)
              map.setActiveId(null)
            }}
            onAmenity={(id) => {
              const amenity = AMENITIES.find((item) => item.id === id)
              if (!amenity) return
              map.fly({ lng: amenity.lng, lat: amenity.lat, zoom: 16.8, pitch: 58, bearing: -10 }, 1800)
            }}
          />
        )}
      </section>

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
