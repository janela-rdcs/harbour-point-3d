export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || './'
  const clean = path.replace(/^\//, '')
  return `${base}${clean}`
}

export function imageUrl(file: string): string {
  return assetUrl(`images/${file}`)
}
