import { useEffect, useMemo, useState } from 'react'
import { MapCanvas } from '../../components/MapCanvas'
import { AMENITIES, AMENITY_CATEGORIES } from '../../data/amenities'
import { LISTINGS, fullAddress } from '../../data/listings'
import { framedHomeCamera, NEIGHBOURHOODS } from '../../data/neighbourhoods'
import { imageUrl } from '../../lib/assets'
import { audGuide } from '../../lib/format'
import { EngineModal } from '../../shared/EngineModal'
import { LegalFooter, LegalSheet } from '../../shared/LegalSheet'
import { PropertyDossier } from '../../shared/PropertyDossier'
import { useHarbourMap } from '../../shared/useHarbourMap'
import { prefersReducedMotion } from '../../shared/motion'
import { VersionSwitcher } from '../../shared/VersionSwitcher'
import type { CameraState, ListingImage, Mood } from '../../types'
import '../../shared/shared-chrome.css'
import './pavilion.css'

const ARRIVAL: ListingImage = {
  src: imageUrl('versions/pavilion-arrival.webp'),
  alt: 'Timber jetty arrival toward a harbour pavilion and the Opera House',
  kind: 'editorial',
}
const DUSK: ListingImage = {
  src: imageUrl('versions/pavilion-dusk.webp'),
  alt: 'Infinity pool terrace looking to the Harbour Bridge at dusk',
  kind: 'editorial',
}

interface Chapter {
  id: string
  index: string
  title: string
  short: string
  copy: string
  image: ListingImage
  camera: CameraState
  mood: Mood
  time: number
  listingIds: string[]
}

const hood = (id: string) => NEIGHBOURHOODS.find((item) => item.id === id)!

function compactViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 980
}

function arrivalCamera(): CameraState {
  if (compactViewport()) return framedHomeCamera()
  return CHAPTERS[0].camera
}

function chapterCamera(chapter: Chapter): CameraState {
  if (chapter.id === 'arrival') return arrivalCamera()
  if (!compactViewport()) return chapter.camera
  const phone = window.innerWidth < 500
  return {
    ...chapter.camera,
    zoom: Math.min(chapter.camera.zoom, phone ? 14.55 : 15.15),
    pitch: Math.min(chapter.camera.pitch, phone ? 56 : 60),
  }
}

const CHAPTERS: Chapter[] = [
  {
    id: 'arrival',
    index: '01',
    short: 'Arrival',
    title: 'Harbour Arrival',
    copy: 'A cinematic approach across the water toward Kirribilli and the Lower North Shore ridge.',
    image: ARRIVAL,
    camera: { lng: 151.2136, lat: -33.8548, zoom: 14.25, pitch: 56, bearing: -6 },
    mood: 'daylight',
    time: 0.34,
    listingIds: ['HP-01', 'HP-03'],
  },
  {
    id: 'bridge',
    index: '02',
    short: 'Bridge',
    title: 'Bridge-View Residences',
    copy: 'Concept homes whose viewlines hold the Opera House, the Bridge, or both.',
    image: DUSK,
    camera: { lng: 151.2142, lat: -33.8494, zoom: 15.7, pitch: 64, bearing: -18 },
    mood: 'dusk',
    time: 0.7,
    listingIds: ['HP-01', 'HP-03', 'HP-04'],
  },
  {
    id: 'lavender',
    index: '03',
    short: 'Lavender',
    title: 'Lavender Bay & Village',
    copy: 'Village apartments, Federation sandstone and the Lavender Bay ridge.',
    image: {
      src: imageUrl('05-lavender-federation-ext.webp'),
      alt: 'Federation sandstone home with verandah and garden',
      kind: 'exterior',
    },
    camera: { lng: hood('lavender-bay').lng, lat: hood('lavender-bay').lat, zoom: 15.9, pitch: 58, bearing: 18 },
    mood: 'daylight',
    time: 0.42,
    listingIds: ['HP-02', 'HP-04', 'HP-08'],
  },
  {
    id: 'waterfront',
    index: '04',
    short: 'Estate',
    title: 'Waterfront Estates',
    copy: 'Harbourfront houses and pavilion studies on Kirribilli and Neutral Bay.',
    image: {
      src: imageUrl('09-neutral-bay-pavilion-ext.webp'),
      alt: 'Waterfront pavilion with lap pool and jetty',
      kind: 'exterior',
    },
    camera: { lng: 151.2184, lat: -33.8458, zoom: 15.55, pitch: 60, bearing: -32 },
    mood: 'dusk',
    time: 0.66,
    listingIds: ['HP-01', 'HP-07'],
  },
  {
    id: 'inspection',
    index: '05',
    short: 'Inspect',
    title: 'Private Inspection',
    copy: 'Street-level pitch for a private viewing request. Concept only — nothing is sent.',
    image: DUSK,
    camera: { lng: 151.21677, lat: -33.85045, zoom: 17.15, pitch: 72, bearing: -20 },
    mood: 'night',
    time: 0.96,
    listingIds: ['HP-01'],
  },
]

export default function PavilionApp() {
  const map = useHarbourMap({ mood: 'daylight', timeOfDay: 0.34, camera: arrivalCamera() })
  const [chapterIndex, setChapterIndex] = useState(0)
  const [legalOpen, setLegalOpen] = useState(false)
  const [dossierOpen, setDossierOpen] = useState(false)
  const chapter = CHAPTERS[chapterIndex]
  const chapterListings = LISTINGS.filter((item) => chapter.listingIds.includes(item.id))
  const visibleIds = useMemo(() => new Set(LISTINGS.map((item) => item.id)), [])

  useEffect(() => {
    const chip = document.querySelector(`[data-testid="chapter-${chapter.id}"]`)
    chip?.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [chapter.id])

  const goChapter = (index: number) => {
    const next = CHAPTERS[(index + CHAPTERS.length) % CHAPTERS.length]
    setChapterIndex((index + CHAPTERS.length) % CHAPTERS.length)
    setDossierOpen(false)
    map.setActiveId(null)
    map.setOrbit(false)
    map.setMood(next.mood)
    map.setTimeOfDay(next.time)
    map.fly(chapterCamera(next), 2800)
  }

  const openListing = (id: string) => {
    setDossierOpen(true)
    map.selectListing(id, { zoom: 16.8, pitch: 66, bearing: chapter.camera.bearing })
  }

  return (
    <div className={`pavilion-shell ${dossierOpen && map.selected ? 'has-dossier' : ''}`}>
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
        onListingClick={openListing}
        onListingHover={map.setHoverId}
        onAmenityClick={(id) => {
          const amenity = AMENITIES.find((item) => item.id === id)
          if (!amenity) return
          map.fly({ lng: amenity.lng, lat: amenity.lat, zoom: 16.8, pitch: 58, bearing: -10 }, 1800)
        }}
        onOrbitStop={() => map.setOrbit(false)}
        onReady={() => {
          map.setMapReady(true)
          map.fly(arrivalCamera(), 1600)
        }}
        onError={(message) => {
          if (map.engineId === 'google') map.fallbackOpen3d(message)
        }}
      />

      <div className="pav-chrome">
      <header className="pav-header frost">
        <div>
          <div className="pav-kicker">Harbour & Point · Cinematic</div>
          <strong>
            <span className="pav-title-full">Harbour Pavilion</span>
            <span className="pav-title-short">Pavilion</span>
          </strong>
        </div>
        <VersionSwitcher current="pavilion" />
        <div className="pav-engines">
          <button type="button" className={`chip ${map.engineId === 'maplibre' ? 'is-on' : ''}`} data-testid="engine-open3d" onClick={() => map.setEngineId('maplibre')}>Open 3D</button>
          <button type="button" className={`chip ${map.engineId === 'google' ? 'is-on' : ''}`} data-testid="engine-google" onClick={map.requestGoogle}>Photoreal 3D</button>
          <button type="button" className={`chip ${map.orbit ? 'is-on' : ''}`} data-testid="preset-orbit" onClick={() => map.setOrbit((value) => !value)}>360° Orbit</button>
        </div>
      </header>

      <nav className="pav-chapters frost" data-testid="story-chapters">
        {CHAPTERS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            className={`chip ${chapterIndex === index ? 'is-on' : ''}`}
            data-testid={`chapter-${item.id}`}
            onClick={() => goChapter(index)}
          >
            <span className="pav-chapter-index">{item.index}</span>
            <span className="pav-chapter-full">{item.title}</span>
            <span className="pav-chapter-short">{item.short}</span>
          </button>
        ))}
      </nav>
      </div>

      <article className="pav-story frost" data-testid="chapter-card">
        <img src={chapter.image.src} alt={chapter.image.alt} loading="eager" decoding="async" fetchPriority="high" />
        <div>
          <div className="pav-kicker">Chapter {chapter.index}</div>
          <h1>{chapter.title}</h1>
          <p>{chapter.copy}</p>
          <div className="pav-story-nav">
            <button className="ghost" type="button" data-testid="chapter-prev" onClick={() => goChapter(chapterIndex - 1)}>Prev</button>
            <button className="cta" type="button" data-testid="chapter-next" onClick={() => goChapter(chapterIndex + 1)}>Next</button>
          </div>
        </div>
      </article>

      <div className="pav-cards" data-testid="pavilion-cards">
        {chapterListings.map((listing) => (
          <button
            key={listing.id}
            type="button"
            className="pav-card frost"
            data-testid={`card-${listing.id}`}
            onMouseEnter={() => map.setHoverId(listing.id)}
            onMouseLeave={() => map.setHoverId(null)}
            onClick={() => openListing(listing.id)}
          >
            <img src={listing.images[0].src} alt="" loading="lazy" decoding="async" />
            <span>
              <span className="badge">Placeholder listing — concept only</span>
              <strong>{fullAddress(listing)}</strong>
              <em>{audGuide(listing.priceMin, listing.priceMax)}</em>
            </span>
          </button>
        ))}
      </div>

      <div className="pav-amenities frost" data-testid="amenity-toggles">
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
            <span className="pav-amenity-full">{item.label}</span>
            <span className="pav-amenity-short">{item.short}</span>
          </button>
        ))}
      </div>

      <LegalFooter onOpen={() => setLegalOpen(true)} />

      {dossierOpen && map.selected && (
        <PropertyDossier
          key={map.selected.id}
          listing={map.selected}
          categories={map.categories}
          extraImages={[ARRIVAL, DUSK]}
          title="Residence dossier"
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

      {!map.mapReady && <div className="map-loading frost">Loading the harbour cinema…</div>}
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
      {map.toast && <div className="toast frost">{map.toast}</div>}
    </div>
  )
}
