import { AMENITIES } from '../data/amenities'
import type { Amenity, AmenityCategory, Listing, NearbyAmenity } from '../types'
import { driveMinutes, haversineMetres, walkMinutes } from './geo'

export function nearbyAmenities(
  listing: Listing,
  categories: AmenityCategory[] | null = null,
  limit = 8,
): NearbyAmenity[] {
  const pool = categories ? AMENITIES.filter((item) => categories.includes(item.category)) : AMENITIES
  return pool
    .map((amenity) => toNearby(listing, amenity))
    .sort((a, b) => a.metres - b.metres)
    .slice(0, limit)
}

export function toNearby(listing: Listing, amenity: Amenity): NearbyAmenity {
  const metres = haversineMetres(listing.lat, listing.lng, amenity.lat, amenity.lng)
  return {
    amenity,
    metres,
    walkMin: walkMinutes(metres),
    driveMin: driveMinutes(metres),
    ferryLabel: amenity.ferry ? '~6–12 min ferry to Circular Quay' : null,
  }
}

export function nearestByCategory(listing: Listing, categories: AmenityCategory[]): NearbyAmenity[] {
  return categories
    .map((category) => nearbyAmenities(listing, [category], 1)[0])
    .filter((item): item is NearbyAmenity => Boolean(item))
}
