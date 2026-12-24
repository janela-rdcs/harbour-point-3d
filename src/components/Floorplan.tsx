import type { Listing } from '../types'

function rooms(listing: Listing, ink: string) {
  const label = { fill: ink, stroke: 'none', fontFamily: 'IBM Plex Mono, monospace', fontSize: 12, textAnchor: 'middle' as const }
  if (listing.type === 'Penthouse') {
    return (
      <>
        <rect x="40" y="36" width="220" height="150" />
        <rect x="260" y="36" width="150" height="150" />
        <rect x="40" y="186" width="140" height="110" />
        <rect x="180" y="186" width="230" height="110" />
        <rect x="420" y="70" width="90" height="180" fill="#e6dbc9" />
        <text x="150" y="118" {...label}>Living</text>
        <text x="335" y="118" {...label}>Kitchen</text>
        <text x="110" y="248" {...label}>Suite</text>
        <text x="295" y="248" {...label}>Terrace lounge</text>
        <text x="465" y="168" {...label} fill="#0c1b24">Terrace</text>
      </>
    )
  }
  if (listing.type === 'Apartment') {
    return (
      <>
        <rect x="70" y="50" width="200" height="140" />
        <rect x="270" y="50" width="160" height="90" />
        <rect x="270" y="140" width="160" height="120" />
        <rect x="70" y="190" width="200" height="90" />
        <text x="170" y="128" {...label}>Living</text>
        <text x="350" y="100" {...label}>Kitchen</text>
        <text x="350" y="208" {...label}>Bedroom</text>
        <text x="170" y="242" {...label}>Bedroom</text>
      </>
    )
  }
  if (listing.type === 'Terrace') {
    return (
      <>
        <rect x="150" y="30" width="180" height="70" />
        <rect x="150" y="100" width="180" height="90" />
        <rect x="150" y="190" width="180" height="90" />
        <rect x="150" y="280" width="180" height="50" />
        <text x="240" y="72" {...label}>Courtyard</text>
        <text x="240" y="152" {...label}>Living</text>
        <text x="240" y="242" {...label}>Kitchen / dining</text>
        <text x="240" y="310" {...label}>Garden</text>
      </>
    )
  }
  if (listing.type === 'Townhouse') {
    return (
      <>
        <rect x="80" y="40" width="160" height="120" />
        <rect x="240" y="40" width="160" height="120" />
        <rect x="80" y="160" width="320" height="90" />
        <rect x="80" y="250" width="150" height="80" />
        <rect x="230" y="250" width="170" height="80" />
        <text x="160" y="108" {...label}>Studio</text>
        <text x="320" y="108" {...label}>Bedroom</text>
        <text x="240" y="212" {...label}>Living / kitchen</text>
        <text x="155" y="296" {...label}>Garage</text>
        <text x="315" y="296" {...label}>Garden</text>
      </>
    )
  }
  return (
    <>
      <rect x="40" y="40" width="200" height="130" />
      <rect x="240" y="40" width="160" height="80" />
      <rect x="240" y="120" width="160" height="90" />
      <rect x="40" y="170" width="120" height="100" />
      <rect x="160" y="170" width="120" height="100" />
      <rect x="280" y="210" width="150" height="90" />
      <ellipse cx="455" cy="120" rx="42" ry="70" fill="#c9dce0" />
      <text x="140" y="112" {...label}>Living</text>
      <text x="320" y="86" {...label}>Kitchen</text>
      <text x="320" y="172" {...label}>Dining</text>
      <text x="100" y="228" {...label}>Suite</text>
      <text x="220" y="228" {...label}>Bedroom</text>
      <text x="355" y="262" {...label}>Garden</text>
      <text x="455" y="124" {...label} fill="#0c1b24">Pool</text>
    </>
  )
}

export function Floorplan({ listing, tone = 'light' }: { listing: Listing; tone?: 'light' | 'dark' }) {
  const paper = tone === 'dark' ? '#14181f' : '#f7f4ee'
  const ink = tone === 'dark' ? '#e8eef2' : '#0c1b24'
  const accent = tone === 'dark' ? '#c8a464' : '#355c50'
  return (
    <figure>
      <svg className="floorplan" viewBox="0 0 520 360" role="img" aria-label={`Indicative floorplan for ${listing.id}`}>
        <rect width="520" height="360" fill={paper} />
        <g fill="none" stroke={ink} strokeWidth="2.2">
          {rooms(listing, ink)}
        </g>
        <text x="18" y="348" fill={accent} fontFamily="IBM Plex Mono, monospace" fontSize="11">
          {listing.id} · {listing.internalM2} m² internal
        </text>
      </svg>
      <figcaption className="font-mono" style={{ marginTop: 8, fontSize: 11, color: 'var(--muted)' }}>
        Indicative floorplan — not to scale
      </figcaption>
    </figure>
  )
}
