const EARTH_M = 6371000

export function toRad(deg: number): number {
  return (deg * Math.PI) / 180
}

export function haversineMetres(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(a)))
}

export function circlePolygon(
  lng: number,
  lat: number,
  radiusM: number,
  steps = 72,
): { type: 'Polygon'; coordinates: [number, number][][] } {
  const coords: [number, number][] = []
  const latR = radiusM / 111320
  const lngR = radiusM / (111320 * Math.cos(toRad(lat)))
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * Math.PI * 2
    coords.push([lng + lngR * Math.cos(t), lat + latR * Math.sin(t)])
  }
  return { type: 'Polygon', coordinates: [coords] }
}

export function routeMetres(straight: number): number {
  return straight * 1.3
}

export function walkMinutes(straight: number): number {
  return (routeMetres(straight) / 1000 / 4.8) * 60
}

export function driveMinutes(straight: number): number {
  return (routeMetres(straight) / 1000 / 25) * 60
}
