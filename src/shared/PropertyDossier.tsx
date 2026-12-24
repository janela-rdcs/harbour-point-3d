import { useEffect, useMemo, useRef, useState } from 'react'
import { Floorplan } from '../components/Floorplan'
import { fullAddress } from '../data/listings'
import { audGuide, metresLabel, minutesLabel } from '../lib/format'
import { nearbyAmenities } from '../lib/nearby'
import type { AmenityCategory, Listing, ListingImage } from '../types'
import { EnquiryForm } from './EnquiryForm'
import { StampDutyBlock } from './StampDutyBlock'
import { GalleryHero } from './GalleryHero'
import { settlePendingMotion } from './motion'
import { listingTelemetry } from './telemetry'

interface Props {
  listing: Listing
  categories: AmenityCategory[]
  extraImages?: ListingImage[]
  tone?: 'light' | 'dark'
  title?: string
  onClose: () => void
  onAmenity: (id: string) => void
}

export function PropertyDossier({
  listing,
  categories,
  extraImages = [],
  tone = 'light',
  title = 'Private Dossier',
  onClose,
  onAmenity,
}: Props) {
  const images = useMemo(() => {
    const seen = new Set<string>()
    return [...listing.images, ...extraImages].filter((image) => {
      if (seen.has(image.src)) return false
      seen.add(image.src)
      return true
    })
  }, [extraImages, listing.images])
  const [imageIndex, setImageIndex] = useState(0)
  const [showPlan, setShowPlan] = useState(true)
  const nearby = nearbyAmenities(listing, categories.length ? categories : null, 5)
  const image = images[imageIndex] ?? images[0]
  const telemetry = listingTelemetry(listing)
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    settlePendingMotion(panelRef.current)
  }, [listing.id])

  return (
    <aside ref={panelRef} className="property-dossier" data-testid="property-drawer">
      <div className="dossier-head">
        <div>
          <span className="badge">Placeholder listing — concept only</span>
          <div className="dossier-kicker">{title}</div>
          <h2>{listing.address}</h2>
          <div className="font-mono dossier-address">{fullAddress(listing)}</div>
        </div>
        <button className="ghost" type="button" onClick={onClose} aria-label="Close property dossier">Close</button>
      </div>
      <div className="dossier-body">
        <div className="gallery">
          <GalleryHero src={image.src} alt={image.alt} />
          <div className="gallery-nav">
            <button className="ghost" type="button" onClick={() => setImageIndex((imageIndex + images.length - 1) % images.length)}>Prev</button>
            <button className="ghost" type="button" onClick={() => setImageIndex((imageIndex + 1) % images.length)}>Next</button>
          </div>
        </div>
        <p className="dossier-price">{audGuide(listing.priceMin, listing.priceMax)}</p>
        <p className="fine-print">
          Price guides are estimates only, are subject to change and may differ from the sale price. Prospective purchasers should make their own enquiries.
        </p>
        <dl className="specs">
          <div><dt>Beds</dt><dd>{listing.beds}</dd></div>
          <div><dt>Baths</dt><dd>{listing.baths}</dd></div>
          <div><dt>Cars</dt><dd>{listing.cars}</dd></div>
          <div><dt>Internal</dt><dd>{listing.internalM2} m²</dd></div>
          <div><dt>Land</dt><dd>{listing.landM2 ? `${listing.landM2} m²` : 'Strata'}</dd></div>
          <div><dt>Type</dt><dd>{listing.type}</dd></div>
        </dl>
        <p>{listing.description}</p>
        <p className="font-mono fine-print">
          {listing.style} · {listing.aspect} · {telemetry.coordinates}
        </p>
        <div className="dossier-actions">
          <button className="ghost" type="button" data-testid="toggle-floorplan" onClick={() => setShowPlan((value) => !value)}>
            {showPlan ? 'Hide floorplan' : 'Indicative floorplan'}
          </button>
        </div>
        {showPlan && <Floorplan listing={listing} tone={tone} />}

        <h3>Inspection & private viewing</h3>
        <p className="font-mono fine-print">{listing.inspection}</p>
        <EnquiryForm listingId={listing.id} />

        <StampDutyBlock listing={listing} />

        <h3>Nearby, approximate</h3>
        <ul className="nearby-list">
          {nearby.map((item) => (
            <li key={item.amenity.id}>
              <button className="ghost" type="button" onClick={() => onAmenity(item.amenity.id)}>
                {item.amenity.name}
              </button>
              <div className="font-mono fine-print">
                {metresLabel(item.metres)} · walk {minutesLabel(item.walkMin)} · drive {minutesLabel(item.driveMin)}
                {item.ferryLabel ? ` · ${item.ferryLabel}` : ''}
              </div>
            </li>
          ))}
        </ul>
        <p className="fine-print">OSM amenity locations are approximate. Distances are straight-line concept estimates.</p>
      </div>
    </aside>
  )
}
