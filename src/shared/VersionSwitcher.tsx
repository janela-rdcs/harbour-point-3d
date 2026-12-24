import { versionHref } from '../lib/assets'
import { VERSIONS, type VersionId } from './versions'
import './version-switcher.css'

interface Props {
  current: VersionId
  tone?: 'classic' | 'editorial' | 'monolith' | 'pavilion'
  testId?: string
}

export function VersionSwitcher({ current, tone = current, testId = 'version-switcher' }: Props) {
  const itemPrefix = testId === 'version-switcher' ? 'version' : `${testId}-version`
  return (
    <nav className={`version-switcher tone-${tone}`} aria-label="Site versions" data-testid={testId}>
      {VERSIONS.map((item) => (
        <a
          key={item.id}
          href={versionHref(item.id)}
          className={item.id === current ? 'is-on' : ''}
          aria-current={item.id === current ? 'page' : undefined}
          data-testid={`${itemPrefix}-${item.id}`}
        >
          <span className="vs-full">{item.label}</span>
          <span className="vs-short">{item.short}</span>
        </a>
      ))}
    </nav>
  )
}
