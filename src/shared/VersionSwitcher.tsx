import { versionHref } from '../lib/assets'
import { VERSIONS, type VersionId } from './versions'
import './version-switcher.css'

interface Props {
  current: VersionId
  tone?: 'classic' | 'editorial' | 'monolith' | 'pavilion'
}

export function VersionSwitcher({ current, tone = current }: Props) {
  return (
    <nav className={`version-switcher tone-${tone}`} aria-label="Site versions" data-testid="version-switcher">
      {VERSIONS.map((item) => (
        <a
          key={item.id}
          href={versionHref(item.id)}
          className={item.id === current ? 'is-on' : ''}
          aria-current={item.id === current ? 'page' : undefined}
          data-testid={`version-${item.id}`}
        >
          {item.label}
        </a>
      ))}
    </nav>
  )
}
