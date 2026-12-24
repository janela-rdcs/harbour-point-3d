import { imageUrl } from '../lib/assets'
import { NEIGHBOURHOODS } from '../data/neighbourhoods'
import { LISTINGS, fullAddress } from '../data/listings'
import { audGuide } from '../lib/format'
import type { LegalDoc, Listing, OverlayId } from '../types'

const LEGAL: Record<LegalDoc, { title: string; body: string[] }> = {
  licence: {
    title: 'Licence notice · DRAFT',
    body: [
      'Licensed under the Property and Stock Agents Act 2002 (NSW) — Corporation Licence No. [PLACEHOLDER].',
      'Agent details [PLACEHOLDER]. Harbour & Point Property is a placeholder concept brand.',
    ],
  },
  price: {
    title: 'Price guide disclaimer · DRAFT',
    body: [
      'Price guides are estimates only, are subject to change and may differ from the sale price. Prospective purchasers should make their own enquiries. Prices must not mislead under the Australian Consumer Law and NSW underquoting rules.',
    ],
  },
  privacy: {
    title: 'Privacy Policy · DRAFT',
    body: [
      'Draft under the Privacy Act 1988 (Cth) and the Australian Privacy Principles.',
      'Enquiry forms on this concept site collect name, contact details and a message only in the browser UI, to demonstrate a response flow. Nothing is stored on a server.',
      'Map providers — OpenFreeMap / OpenStreetMap, AWS terrain tiles, and Google Maps Platform if enabled — may receive IP address and device data.',
      'Access, correction and complaints: [PLACEHOLDER contact], then the OAIC.',
    ],
  },
  terms: {
    title: 'Terms of Use · DRAFT',
    body: [
      'This is a concept site. Listings are fictional. Do not rely on the maps, prices, travel times or calculators.',
      'Map attribution must remain visible. NSW governing law. Liability is limited to the extent permitted by law.',
    ],
  },
  disclaimer: {
    title: 'Calculators & concept disclaimer · DRAFT',
    body: [
      'Harbour & Point Property is a placeholder concept brand. All listings are fictional and for demonstration only. Images are concept imagery.',
      'Mortgage, stamp duty and travel-time figures are indicative estimates only and not financial, legal or tax advice.',
    ],
  },
}

interface Props {
  overlay: OverlayId
  legalDoc: LegalDoc
  googleKeyDraft: string
  engineError: string | null
  onClose: () => void
  onLegal: (doc: LegalDoc) => void
  onGoogleKey: (value: string) => void
  onSaveGoogleKey: () => void
  onClearGoogleKey: () => void
  onSelectListing: (id: string) => void
}

export function Overlays({
  overlay,
  legalDoc,
  googleKeyDraft,
  engineError,
  onClose,
  onLegal,
  onGoogleKey,
  onSaveGoogleKey,
  onClearGoogleKey,
  onSelectListing,
}: Props) {
  if (!overlay) return null

  return (
    <div className="overlay" data-testid={`overlay-${overlay}`} onClick={onClose}>
      <div className="overlay-card glass" onClick={(event) => event.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <h2 className="font-display" style={{ margin: 0 }}>
            {overlay === 'neighbourhoods' && 'Neighbourhood Guide'}
            {overlay === 'buyers' && 'Buyers & NSW Stamp Duty Guide'}
            {overlay === 'appraisal' && 'Private Appraisal'}
            {overlay === 'legal' && 'Legal / Compliance Drafts'}
            {overlay === 'engine' && 'Map Engine'}
            {overlay === 'listings-grid' && 'Listings'}
          </h2>
          <button className="ghost" type="button" onClick={onClose}>Close</button>
        </div>

        {overlay === 'neighbourhoods' && (
          <div>
            <img src={imageUrl('12-sydney-harbour-editorial.webp')} alt="Kirribilli foreshore and Harbour Bridge" loading="lazy" decoding="async" style={{ width: '100%', borderRadius: 16, margin: '14px 0' }} />
            <p>Kirribilli, Milsons Point, Lavender Bay, McMahons Point and Neutral Bay sit on a ridge that falls from about 85 metres at Victoria Cross to the harbour edge. This guide is editorial context for the 3D map.</p>
            {NEIGHBOURHOODS.filter((item) => item.id !== 'all').map((item) => (
              <article key={item.id} style={{ marginTop: 12 }}>
                <strong>{item.label}</strong>
                <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>{item.blurb}</p>
              </article>
            ))}
          </div>
        )}

        {overlay === 'buyers' && (
          <div>
            <p>NSW transfer duty for 2026–27 uses the Revenue NSW brackets, including premium residential duty over $3,870,000. First-home assistance applies up to $800,000 with a concession under $1,000,000. Foreign purchasers may also pay 9% surcharge purchaser duty.</p>
            <p>Ferry trips from Milsons Point, Kirribilli and McMahons Point to Circular Quay are typically about 6–12 minutes. Milsons Point Station and Victoria Cross Metro serve the ridge. All figures on this site are indicative.</p>
            <p className="font-mono" style={{ fontSize: 12 }}>Sanity checks: $1,350,000 → $55,537 · $4,000,000 → $203,237.</p>
          </div>
        )}

        {overlay === 'appraisal' && (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              onClose()
            }}
          >
            <p>Request a private appraisal conversation. Concept only — nothing is stored or sent.</p>
            <label className="field">Name<input required /></label>
            <label className="field">Email<input required type="email" /></label>
            <label className="field">Suburb<input placeholder="Kirribilli" /></label>
            <label className="field">Notes<textarea rows={3} /></label>
            <button className="cta" type="submit">Send concept enquiry</button>
          </form>
        )}

        {overlay === 'legal' && (
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '12px 0' }}>
              {(Object.keys(LEGAL) as LegalDoc[]).map((doc) => (
                <button key={doc} type="button" className={`chip ${legalDoc === doc ? 'is-on' : ''}`} onClick={() => onLegal(doc)}>
                  {LEGAL[doc].title.replace(' · DRAFT', '')}
                </button>
              ))}
            </div>
            <h3>{LEGAL[legalDoc].title}</h3>
            {LEGAL[legalDoc].body.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        )}

        {overlay === 'engine' && (
          <div>
            <p>Open 3D uses MapLibre, OpenFreeMap and AWS terrain with no key. Google Photorealistic 3D needs a Maps JavaScript API key with the Maps 3D library enabled.</p>
            <p>A pasted key is stored in <span className="font-mono">sessionStorage</span> only for this browser tab. Restrict any real key by HTTP referrer in Google Cloud.</p>
            {engineError && <p style={{ color: 'var(--terracotta)' }}>{engineError}</p>}
            <label className="field">
              Google Maps Platform API key
              <input
                data-testid="google-key-input"
                value={googleKeyDraft}
                onChange={(event) => onGoogleKey(event.target.value)}
                placeholder="Paste a session key"
                autoComplete="off"
              />
            </label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="cta" type="button" data-testid="save-google-key" onClick={onSaveGoogleKey}>Use Google Photoreal 3D</button>
              <button className="ghost" type="button" onClick={onClearGoogleKey}>Clear key & stay on Open 3D</button>
            </div>
          </div>
        )}

        {overlay === 'listings-grid' && (
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {LISTINGS.map((listing: Listing) => (
              <button key={listing.id} type="button" className="listing-card" onClick={() => onSelectListing(listing.id)}>
                <img src={listing.images[0].src} alt="" loading="lazy" decoding="async" />
                <span>
                  <span className="badge">Placeholder listing — concept only</span>
                  <strong style={{ display: 'block' }}>{fullAddress(listing)}</strong>
                  <span className="font-mono">{audGuide(listing.priceMin, listing.priceMax)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
