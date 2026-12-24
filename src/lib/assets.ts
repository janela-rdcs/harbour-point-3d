const VERSION_SEGMENTS = ['editorial', 'monolith', 'pavilion'] as const

function withSlash(value: string): string {
  return value.endsWith('/') ? value : `${value}/`
}

/** Site root that works at `/`, GitHub Pages `/harbour-point-3d/`, and nested version routes. */
export function siteRoot(): string {
  const configured = import.meta.env.BASE_URL || './'
  if (configured.startsWith('/')) return withSlash(configured)

  if (typeof window === 'undefined') return './'

  let path = window.location.pathname
  if (path.endsWith('index.html')) path = path.slice(0, -'index.html'.length)
  if (!path.endsWith('/')) path = path.slice(0, path.lastIndexOf('/') + 1) || '/'

  for (const segment of VERSION_SEGMENTS) {
    const marker = `/${segment}/`
    const index = path.lastIndexOf(marker)
    if (index >= 0) return path.slice(0, index + 1) || '/'
  }
  return path || './'
}

export function assetUrl(path: string): string {
  const clean = path.replace(/^\//, '')
  return `${siteRoot()}${clean}`
}

export function imageUrl(file: string): string {
  return assetUrl(`images/${file}`)
}

export function versionHref(id: 'classic' | 'editorial' | 'monolith' | 'pavilion'): string {
  const root = siteRoot()
  return id === 'classic' ? root : `${root}${id}/`
}
