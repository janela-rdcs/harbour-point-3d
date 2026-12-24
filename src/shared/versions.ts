export type VersionId = 'classic' | 'editorial' | 'monolith' | 'pavilion'

export const VERSIONS: { id: VersionId; label: string; short: string }[] = [
  { id: 'classic', label: 'Classic', short: 'Classic' },
  { id: 'editorial', label: 'Editorial', short: 'Edit.' },
  { id: 'monolith', label: 'Monolith', short: 'Mono.' },
  { id: 'pavilion', label: 'Pavilion', short: 'Pavil.' },
]
