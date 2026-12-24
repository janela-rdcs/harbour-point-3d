export type Mood = 'daylight' | 'dusk' | 'night'

export type EngineId = 'maplibre' | 'google'

export type PropertyType = 'House' | 'Apartment' | 'Penthouse' | 'Townhouse' | 'Terrace'

export type LifestyleTag = 'Waterfront' | 'Bridge View' | 'Heritage' | 'Penthouse' | 'Village'

export type Viewline = 'Opera House & Bridge' | 'Harbour' | 'Village'

export type AmenityCategory = 'parks' | 'ferry' | 'dining' | 'schools' | 'healthcare'

export type NeighbourhoodId =
  | 'all'
  | 'kirribilli'
  | 'milsons-point'
  | 'lavender-bay'
  | 'mcmahons-point'
  | 'blues-point'
  | 'neutral-bay'
  | 'north-sydney'
  | 'harbour'

export type OverlayId =
  | null
  | 'neighbourhoods'
  | 'buyers'
  | 'appraisal'
  | 'legal'
  | 'engine'
  | 'listings-grid'

export type LegalDoc = 'licence' | 'price' | 'privacy' | 'terms' | 'disclaimer'

export type CameraPreset = 'aerial' | 'street' | 'orbit' | 'tour'

export type DutyMode = 'standard' | 'first-home' | 'foreign'

export interface CameraState {
  lng: number
  lat: number
  zoom: number
  pitch: number
  bearing: number
}

export interface ListingImage {
  src: string
  alt: string
  kind: 'exterior' | 'interior' | 'editorial'
}

export interface Listing {
  id: string
  address: string
  suburb: string
  neighbourhood: Exclude<NeighbourhoodId, 'all' | 'harbour'>
  postcode: string
  lat: number
  lng: number
  type: PropertyType
  tags: LifestyleTag[]
  viewline: Viewline
  priceMin: number
  priceMax: number
  beds: number
  baths: number
  cars: number
  internalM2: number
  landM2: number | null
  style: string
  aspect: string
  summary: string
  description: string
  images: ListingImage[]
  inspection: string
}

export interface Amenity {
  id: string
  name: string
  category: AmenityCategory
  lat: number
  lng: number
  osm: string
  ferry?: boolean
}

export interface Neighbourhood {
  id: NeighbourhoodId
  label: string
  short?: string
  lat: number
  lng: number
  zoom: number
  pitch: number
  bearing: number
  blurb: string
}

export interface Filters {
  query: string
  priceMin: number
  priceMax: number
  beds: number
  types: PropertyType[]
  tags: LifestyleTag[]
  viewlines: Viewline[]
  neighbourhood: NeighbourhoodId
  sort: 'price-asc' | 'price-desc' | 'beds-desc'
}

export interface NearbyAmenity {
  amenity: Amenity
  metres: number
  walkMin: number
  driveMin: number
  ferryLabel: string | null
}
