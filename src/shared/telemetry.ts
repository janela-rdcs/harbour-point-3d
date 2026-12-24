import type { Listing } from '../types'

export interface ListingTelemetry {
  lotLabel: string
  internalLabel: string
  floorsLabel: string
  heightLabel: string
  aspect: string
  frontage: string
  coordinates: string
}

function indicativeFloors(listing: Listing): number {
  if (listing.type === 'Townhouse') return 3
  if (listing.type === 'House' || listing.type === 'Terrace') return 2
  if (listing.type === 'Penthouse') return 1
  return 1
}

export function listingTelemetry(listing: Listing): ListingTelemetry {
  const floors = indicativeFloors(listing)
  const height = (floors * 3.2).toFixed(1)
  return {
    lotLabel: listing.landM2 ? `${listing.landM2} m²` : 'Strata',
    internalLabel: `${listing.internalM2} m²`,
    floorsLabel: listing.type === 'Apartment' || listing.type === 'Penthouse'
      ? `${listing.type} floorplate · indicative`
      : `${floors} storeys · indicative`,
    heightLabel: listing.type === 'Apartment' || listing.type === 'Penthouse'
      ? 'Tower / strata · indicative'
      : `${height} m · indicative`,
    aspect: listing.aspect,
    frontage: listing.tags.includes('Waterfront') ? 'Harbour frontage' : listing.viewline,
    coordinates: `${listing.lat.toFixed(5)}, ${listing.lng.toFixed(5)}`,
  }
}
