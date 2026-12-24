import type { CameraState, Neighbourhood } from '../types'

export const HOME_CAMERA: CameraState = {
  lng: 151.2115,
  lat: -33.8475,
  zoom: 15.6,
  pitch: 62,
  bearing: -20,
}

export const INTRO_START: CameraState = {
  lng: 151.2148,
  lat: -33.8638,
  zoom: 13.15,
  pitch: 40,
  bearing: 8,
}

export const INTRO_MID: CameraState = {
  lng: 151.2124,
  lat: -33.8546,
  zoom: 14.4,
  pitch: 54,
  bearing: -8,
}

export const NEIGHBOURHOODS: Neighbourhood[] = [
  {
    id: 'harbour',
    label: 'Harbour Overview',
    lat: -33.8524,
    lng: 151.2132,
    zoom: 14.35,
    pitch: 58,
    bearing: -12,
    blurb: 'Bridge, Opera House and the Lower North Shore ridgeline in one frame.',
  },
  {
    id: 'all',
    label: 'All precincts',
    lat: HOME_CAMERA.lat,
    lng: HOME_CAMERA.lng,
    zoom: HOME_CAMERA.zoom,
    pitch: HOME_CAMERA.pitch,
    bearing: HOME_CAMERA.bearing,
    blurb: 'Kirribilli village, Milsons Point and the harbour approaches.',
  },
  {
    id: 'kirribilli',
    label: 'Kirribilli',
    lat: -33.84767,
    lng: 151.21581,
    zoom: 16.05,
    pitch: 60,
    bearing: -28,
    blurb: 'Village streets, Admiralty House lawns and the eastern foreshore.',
  },
  {
    id: 'milsons-point',
    label: 'Milsons Point',
    lat: -33.84713,
    lng: 151.21152,
    zoom: 16.1,
    pitch: 64,
    bearing: -18,
    blurb: 'Station, Luna Park and the north pylons of the Harbour Bridge.',
  },
  {
    id: 'lavender-bay',
    label: 'Lavender Bay',
    lat: -33.8432,
    lng: 151.20742,
    zoom: 16.0,
    pitch: 58,
    bearing: 22,
    blurb: 'Ridge gardens, Wendy Whiteley’s Secret Garden and the rail cutting.',
  },
  {
    id: 'mcmahons-point',
    label: 'McMahons Point',
    lat: -33.84434,
    lng: 151.2028,
    zoom: 16.0,
    pitch: 58,
    bearing: 36,
    blurb: 'Peninsula streets falling toward the western harbour.',
  },
  {
    id: 'blues-point',
    label: 'Blues Point',
    lat: -33.8506,
    lng: 151.20389,
    zoom: 16.15,
    pitch: 62,
    bearing: 48,
    blurb: 'Lookout, reserve and terraces at the water’s edge.',
  },
  {
    id: 'neutral-bay',
    label: 'Neutral Bay',
    lat: -33.83429,
    lng: 151.2182,
    zoom: 15.7,
    pitch: 56,
    bearing: -40,
    blurb: 'Sheltered cove, waterfront houses and the eastern ridge.',
  },
  {
    id: 'north-sydney',
    label: 'North Sydney',
    lat: -33.83886,
    lng: 151.20665,
    zoom: 15.55,
    pitch: 54,
    bearing: 10,
    blurb: 'Victoria Cross ridge, metro and the commercial skyline.',
  },
]

export const TOUR_STOPS: CameraState[] = [
  { lng: 151.21516, lat: -33.85712, zoom: 15.4, pitch: 62, bearing: 18 },
  { lng: 151.21209, lat: -33.85003, zoom: 16.0, pitch: 66, bearing: -8 },
  { lng: 151.2112, lat: -33.8472, zoom: 16.15, pitch: 62, bearing: -22 },
  { lng: 151.21283, lat: -33.84685, zoom: 16.4, pitch: 58, bearing: -30 },
  { lng: 151.21469, lat: -33.8443, zoom: 16.3, pitch: 56, bearing: -16 },
  { lng: 151.20875, lat: -33.84404, zoom: 16.2, pitch: 58, bearing: 24 },
  { lng: 151.20389, lat: -33.8506, zoom: 16.15, pitch: 62, bearing: 42 },
  { lng: 151.22096, lat: -33.84096, zoom: 15.9, pitch: 58, bearing: -36 },
  HOME_CAMERA,
]

export const PILL_NEIGHBOURHOODS = NEIGHBOURHOODS.filter((item) =>
  ['harbour', 'kirribilli', 'milsons-point', 'lavender-bay', 'mcmahons-point', 'blues-point', 'neutral-bay', 'north-sydney'].includes(
    item.id,
  ),
)
