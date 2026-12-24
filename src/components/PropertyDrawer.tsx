import { useEffect, useMemo, useRef, useState } from 'react'
import { fullAddress } from '../data/listings'
import { nearbyAmenities } from '../lib/nearby'
import { aud, audGuide, metresLabel, midpoint, minutesLabel } from '../lib/format'
import { monthlyRepayment } from '../lib/mortgage'
import { calculateDuty } from '../lib/stampDuty'
import type { AmenityCategory, Listing } from '../types'
import { Floorplan } from './Floorplan'
import { GalleryHero } from '../shared/GalleryHero'
import { settlePendingMotion } from '../shared/motion'

interface Props {
  listing: Listing
  categories: AmenityCategory[]
  onClose: () => void
  onAmenity: (id: string) => void
}

export function PropertyDrawer({ listing, categories, onClose, onAmenity }: Props) {
  const [imageIndex, setImageIndex] = useState(0)
  const [showPlan, setShowPlan] = useState(false)
  const [price, setPrice] = useState(midpoint(listing.priceMin, listing.priceMax))
  const [deposit, setDeposit] = useState(20)
  const [rate, setRate] = useState(6.1)
  const [years, setYears] = useState(30)
  const [firstHome, setFirstHome] = useState(false)
  const [foreign, setForeign] = useState(false)
  const [enquirySent, setEnquirySent] = useState(false)

  const duty = useMemo(() => calculateDuty(price, { firstHome, foreignBuyer: foreign }), [price, firstHome, foreign])
  const loan = price * (1 - deposit / 100)
  const repayment = monthlyRepayment(loan, rate, years)
  const nearby = nearbyAmenities(listing, categories.length ? categories : null, 5)
  const image = listing.images[imageIndex] ?? listing.images[0]
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    settlePendingMotion(panelRef.current)
  }, [listing.id])

  return (
    <aside ref={panelRef} className="drawer glass" data-testid="property-drawer">
      <div className="drawer-head" style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <div>
          <span className="badge">Placeholder listing — concept only</span>
          <h2 className="font-display" style={{ margin: '8px 0 0', fontSize: 26 }}>{listing.address}</h2>
          <div className="font-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{fullAddress(listing)}</div>
        </div>
        <button className="ghost" type="button" onClick={onClose} aria-label="Close property drawer">Close</button>
      </div>
      <div className="drawer-body">
        <div className="gallery">
          <GalleryHero src={image.src} alt={image.alt} />
          <div className="gallery-nav">
            <button className="ghost" type="button" onClick={() => setImageIndex((imageIndex + listing.images.length - 1) % listing.images.length)}>Prev</button>
            <button className="ghost" type="button" onClick={() => setImageIndex((imageIndex + 1) % listing.images.length)}>Next</button>
          </div>
        </div>
        <p className="font-display" style={{ fontSize: 22, margin: '14px 0 4px' }}>{audGuide(listing.priceMin, listing.priceMax)}</p>
        <p style={{ fontSize: 12, color: 'var(--muted)' }}>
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
        <p className="font-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
          {listing.style} · {listing.aspect} · {listing.lat.toFixed(5)}, {listing.lng.toFixed(5)}
        </p>
        <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
          <button className="ghost" type="button" data-testid="toggle-floorplan" onClick={() => setShowPlan((value) => !value)}>
            {showPlan ? 'Hide floorplan' : 'Indicative floorplan'}
          </button>
        </div>
        {showPlan && <Floorplan listing={listing} />}

        <h3 className="font-display">Inspection & private viewing</h3>
        <p className="font-mono" style={{ fontSize: 12 }}>{listing.inspection}</p>
        {enquirySent ? (
          <p data-testid="enquiry-confirm">Thank you. This concept form stores nothing and does not contact an agent.</p>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              setEnquirySent(true)
            }}
          >
            <label className="field">Name<input required name="name" /></label>
            <label className="field">Email<input required type="email" name="email" /></label>
            <label className="field">Phone<input name="phone" /></label>
            <label className="field">Preferred time<input name="time" placeholder="Saturday morning" /></label>
            <label className="field">Message<textarea name="message" rows={3} /></label>
            <p style={{ fontSize: 12, color: 'var(--muted)' }}>Concept only — nothing is saved or sent.</p>
            <button className="cta" type="submit">Request a private viewing</button>
          </form>
        )}

        <h3 className="font-display">Mortgage estimator</h3>
        <label className="field">Price {aud(price)}
          <input type="range" min={listing.priceMin} max={listing.priceMax} step={10000} value={price} onChange={(event) => setPrice(Number(event.target.value))} />
        </label>
        <label className="field">Deposit {deposit}%
          <input type="range" min={5} max={50} value={deposit} onChange={(event) => setDeposit(Number(event.target.value))} />
        </label>
        <label className="field">Indicative rate {rate.toFixed(1)}%
          <input type="range" min={3} max={9} step={0.1} value={rate} onChange={(event) => setRate(Number(event.target.value))} />
        </label>
        <label className="field">Term
          <select value={years} onChange={(event) => setYears(Number(event.target.value))}>
            <option value={25}>25 years</option>
            <option value={30}>30 years</option>
          </select>
        </label>
        <p className="font-mono" data-testid="mortgage-result">Monthly repayment {aud(Math.round(repayment))} · loan {aud(Math.round(loan))}</p>

        <h3 className="font-display">NSW stamp duty · 2026–27</h3>
        <label className="field">Dutiable value {aud(price)}
          <input
            data-testid="duty-price"
            type="range"
            min={500000}
            max={12000000}
            step={10000}
            value={price}
            onChange={(event) => setPrice(Number(event.target.value))}
          />
        </label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className={`chip ${!firstHome && !foreign ? 'is-on' : ''}`} onClick={() => { setFirstHome(false); setForeign(false) }}>Standard</button>
          <button type="button" className={`chip ${firstHome ? 'is-on' : ''}`} data-testid="duty-first-home" onClick={() => setFirstHome((value) => !value)}>First home buyer</button>
          <button type="button" className={`chip ${foreign ? 'is-on' : ''}`} data-testid="duty-foreign" onClick={() => setForeign((value) => !value)}>Foreign buyer 9%</button>
        </div>
        <p className="font-mono" data-testid="duty-result">
          Duty {aud(duty.dutyPayable)}
          {duty.surcharge ? ` · surcharge ${aud(duty.surcharge)}` : ''}
          {` · total ${aud(duty.total)}`}
        </p>
        <p className="font-mono" style={{ fontSize: 12 }}>{duty.band}</p>
        {duty.firstHomeNote && <p style={{ fontSize: 13 }}>{duty.firstHomeNote}</p>}
        <p style={{ fontSize: 12, color: 'var(--muted)' }}>
          Indicative estimate only — 2026-27 NSW rates. Confirm with Revenue NSW or your conveyancer.
        </p>

        <h3 className="font-display">Nearby, approximate</h3>
        <ul style={{ paddingLeft: 18 }}>
          {nearby.map((item) => (
            <li key={item.amenity.id} style={{ marginBottom: 8 }}>
              <button className="ghost" type="button" onClick={() => onAmenity(item.amenity.id)}>
                {item.amenity.name}
              </button>
              <div className="font-mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                {metresLabel(item.metres)} · walk {minutesLabel(item.walkMin)} · drive {minutesLabel(item.driveMin)}
                {item.ferryLabel ? ` · ${item.ferryLabel}` : ''}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
