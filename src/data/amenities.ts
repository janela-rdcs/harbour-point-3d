import type { Amenity, AmenityCategory } from '../types'

export const AMENITY_CATEGORIES: { id: AmenityCategory; label: string; short: string; colour: string }[] = [
  { id: 'parks', label: 'Parks & Foreshore', short: 'Parks', colour: '#355C50' },
  { id: 'ferry', label: 'Ferry & Rail', short: 'Ferry', colour: '#2F5F8A' },
  { id: 'dining', label: 'Dining & Culture', short: 'Dining', colour: '#A44A36' },
  { id: 'schools', label: 'Schools', short: 'Schools', colour: '#B8935A' },
  { id: 'healthcare', label: 'Healthcare', short: 'Health', colour: '#7A3E5C' },
]

export const AMENITIES: Amenity[] = [
  { id: 'bradfield-park', name: 'Bradfield Park', category: 'parks', lat: -33.84732, lng: 151.2122, osm: 'relation 2068542' },
  { id: 'kirribilli-house', name: 'Kirribilli House', category: 'parks', lat: -33.85131, lng: 151.21912, osm: 'way 120288552' },
  { id: 'admiralty-house', name: 'Admiralty House', category: 'parks', lat: -33.85174, lng: 151.21826, osm: 'way 120288382' },
  { id: 'wendy-garden', name: "Wendy Whiteley's Secret Garden", category: 'parks', lat: -33.84404, lng: 151.20875, osm: 'way 73551128' },
  { id: 'blues-point-reserve', name: 'Blues Point Reserve', category: 'parks', lat: -33.84899, lng: 151.20435, osm: 'way 47573823' },
  { id: 'luna-park', name: 'Luna Park Sydney', category: 'parks', lat: -33.8473, lng: 151.21016, osm: 'relation 2916623' },
  { id: 'bridge-pylons', name: 'Sydney Harbour Bridge (north pylons)', category: 'parks', lat: -33.85003, lng: 151.21209, osm: 'way 156584774' },
  { id: 'opera-house', name: 'Sydney Opera House', category: 'parks', lat: -33.85712, lng: 151.21516, osm: 'relation 9596872' },
  { id: 'olympic-pool', name: 'North Sydney Olympic Pool', category: 'parks', lat: -33.84927, lng: 151.21125, osm: 'way 207298636' },
  { id: 'milson-park', name: 'Milson Park', category: 'parks', lat: -33.8443, lng: 151.21469, osm: 'way 4331551' },
  { id: 'milsons-wharf', name: 'Milsons Point Wharf', category: 'ferry', lat: -33.84959, lng: 151.21086, osm: 'node 11508357014', ferry: true },
  { id: 'kirribilli-wharf', name: 'Kirribilli Wharf', category: 'ferry', lat: -33.84939, lng: 151.22049, osm: 'node 3304182832', ferry: true },
  { id: 'mcmahons-wharf', name: 'McMahons Point Wharf', category: 'ferry', lat: -33.84887, lng: 151.20669, osm: 'node 1838532348', ferry: true },
  { id: 'milsons-station', name: 'Milsons Point Station', category: 'ferry', lat: -33.84586, lng: 151.21179, osm: 'node 1829323375' },
  { id: 'north-sydney-station', name: 'North Sydney Station', category: 'ferry', lat: -33.84121, lng: 151.20746, osm: 'node 4887412745' },
  { id: 'victoria-cross', name: 'Victoria Cross Metro Station', category: 'ferry', lat: -33.8362, lng: 151.20776, osm: 'way 1255912088' },
  { id: 'broughton-st', name: 'Broughton Street café strip', category: 'dining', lat: -33.84685, lng: 151.21283, osm: 'way 1155855324' },
  { id: 'blues-point-rd', name: 'Blues Point Road dining strip', category: 'dining', lat: -33.84399, lng: 151.20446, osm: 'way 207309911' },
  { id: 'ensemble', name: 'Ensemble Theatre', category: 'dining', lat: -33.84519, lng: 151.21519, osm: 'node 253116045' },
  { id: 'kirribilli-markets', name: 'Kirribilli Markets', category: 'dining', lat: -33.84655, lng: 151.21171, osm: 'node 12249164150' },
  { id: 'loreto', name: 'Loreto Kirribilli', category: 'schools', lat: -33.84717, lng: 151.21661, osm: 'way 207301020' },
  { id: 'st-aloysius', name: "St Aloysius' College", category: 'schools', lat: -33.84832, lng: 151.21426, osm: 'relation 20274100' },
  { id: 'north-sydney-boys', name: 'North Sydney Boys High School', category: 'schools', lat: -33.82952, lng: 151.20768, osm: 'way 36072632' },
  { id: 'mater', name: 'Mater Hospital North Sydney', category: 'healthcare', lat: -33.83172, lng: 151.20162, osm: 'way 38507406' },
]

export function categoryMeta(id: AmenityCategory) {
  return AMENITY_CATEGORIES.find((item) => item.id === id)!
}
