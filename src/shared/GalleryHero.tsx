import { useEffect, useState } from 'react'

interface Props {
  src: string
  alt: string
}

function loadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const probe = new Image()
    probe.decoding = 'async'
    const done = () => resolve()
    probe.onload = () => {
      if (typeof probe.decode === 'function') {
        probe.decode().then(done).catch(done)
        return
      }
      done()
    }
    probe.onerror = done
    probe.src = src
    if (probe.complete) {
      if (probe.naturalWidth > 0 && typeof probe.decode === 'function') {
        probe.decode().then(done).catch(done)
        return
      }
      done()
    }
  })
}

export function GalleryHero({ src, alt }: Props) {
  const [shownSrc, setShownSrc] = useState(src)

  useEffect(() => {
    let cancelled = false
    if (src === shownSrc) return
    loadImage(src).then(() => {
      if (!cancelled) setShownSrc(src)
    })
    return () => {
      cancelled = true
    }
  }, [shownSrc, src])

  return (
    <img
      src={shownSrc}
      alt={alt}
      data-testid="drawer-hero"
      fetchPriority="high"
      loading="eager"
      decoding="async"
      className="is-ready"
    />
  )
}
