export function aud(value: number, compact = false): string {
  if (compact && value >= 1_000_000) {
    const millions = value / 1_000_000
    const digits = millions >= 10 ? 1 : 2
    return `$${millions.toFixed(digits).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1')}m`
  }
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
    maximumFractionDigits: 0,
  }).format(value)
}

export function audGuide(min: number, max: number): string {
  return `${aud(min)} – ${aud(max)}`
}

export function midpoint(min: number, max: number): number {
  return Math.round((min + max) / 2)
}

export function metresLabel(metres: number): string {
  if (metres < 1000) return `${Math.round(metres)} m`
  return `${(metres / 1000).toFixed(1)} km`
}

export function minutesLabel(mins: number): string {
  if (mins < 1) return '<1 min'
  return `${Math.round(mins)} min`
}
