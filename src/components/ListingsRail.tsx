import { fullAddress } from '../data/listings'
import { audGuide } from '../lib/format'
import type { Filters, Listing, PropertyType, LifestyleTag } from '../types'

const TYPES: PropertyType[] = ['House', 'Apartment', 'Penthouse', 'Townhouse', 'Terrace']
const TAGS: LifestyleTag[] = ['Waterfront', 'Bridge View', 'Heritage', 'Penthouse', 'Village']

interface Props {
  listings: Listing[]
  filters: Filters
  activeId: string | null
  hoverId: string | null
  collapsed: boolean
  onCollapsed: (value: boolean) => void
  onFilters: (next: Filters) => void
  onHover: (id: string | null) => void
  onSelect: (id: string) => void
}

export function ListingsRail({
  listings,
  filters,
  activeId,
  hoverId,
  collapsed,
  onCollapsed,
  onFilters,
  onHover,
  onSelect,
}: Props) {
  const toggleType = (type: PropertyType) => {
    const types = filters.types.includes(type)
      ? filters.types.filter((item) => item !== type)
      : [...filters.types, type]
    onFilters({ ...filters, types })
  }
  const toggleTag = (tag: LifestyleTag) => {
    const tags = filters.tags.includes(tag)
      ? filters.tags.filter((item) => item !== tag)
      : [...filters.tags, tag]
    onFilters({ ...filters, tags })
  }

  return (
    <aside className={`rail glass ${collapsed ? 'is-collapsed' : ''}`} data-testid="listings-rail">
      <div className="rail-head">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
          <div>
            <div className="font-display" style={{ fontSize: 22 }}>Harbour listings</div>
            <div className="font-mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
              {listings.length} concept homes · placeholder only
            </div>
          </div>
          <button
            className="ghost rail-toggle"
            type="button"
            data-testid="rail-toggle"
            onClick={() => onCollapsed(!collapsed)}
          >
            {collapsed ? 'Expand' : 'Collapse'}
          </button>
        </div>
        {!collapsed && (
          <div style={{ marginTop: 10 }}>
            <input
              value={filters.query}
              onChange={(event) => onFilters({ ...filters, query: event.target.value })}
              placeholder="Search street, suburb or HP-0…"
              aria-label="Search listings"
              style={{ width: '100%', borderRadius: 10, border: '1px solid var(--line)', padding: '8px 10px', background: 'transparent', color: 'inherit' }}
            />
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <label className="font-mono" style={{ fontSize: 11, flex: 1 }}>
                From {Math.round(filters.priceMin / 1_000_000 * 10) / 10}m
                <input
                  type="range"
                  min={1500000}
                  max={12000000}
                  step={50000}
                  value={filters.priceMin}
                  onChange={(event) => onFilters({ ...filters, priceMin: Number(event.target.value) })}
                  style={{ width: '100%' }}
                />
              </label>
              <label className="font-mono" style={{ fontSize: 11, flex: 1 }}>
                To {Math.round(filters.priceMax / 1_000_000 * 10) / 10}m
                <input
                  type="range"
                  min={1500000}
                  max={12000000}
                  step={50000}
                  value={filters.priceMax}
                  onChange={(event) => onFilters({ ...filters, priceMax: Number(event.target.value) })}
                  style={{ width: '100%' }}
                />
              </label>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {[2, 3, 4, 5].map((beds) => (
                <button
                  key={beds}
                  type="button"
                  className={`chip ${filters.beds === beds ? 'is-on' : ''}`}
                  onClick={() => onFilters({ ...filters, beds: filters.beds === beds ? 0 : beds })}
                >
                  {beds}+ bed
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {TYPES.map((type) => (
                <button key={type} type="button" className={`chip ${filters.types.includes(type) ? 'is-on' : ''}`} onClick={() => toggleType(type)}>
                  {type}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              {TAGS.map((tag) => (
                <button key={tag} type="button" className={`chip ${filters.tags.includes(tag) ? 'is-on' : ''}`} onClick={() => toggleTag(tag)}>
                  {tag}
                </button>
              ))}
            </div>
            <select
              value={filters.sort}
              onChange={(event) => onFilters({ ...filters, sort: event.target.value as Filters['sort'] })}
              style={{ marginTop: 8, width: '100%', borderRadius: 10, padding: 8, background: 'transparent', color: 'inherit', border: '1px solid var(--line)' }}
            >
              <option value="price-asc">Price · low to high</option>
              <option value="price-desc">Price · high to low</option>
              <option value="beds-desc">Bedrooms</option>
            </select>
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="rail-body">
          {listings.map((listing) => (
            <button
              key={listing.id}
              type="button"
              className={`listing-card ${activeId === listing.id ? 'is-active' : ''} ${hoverId === listing.id ? 'is-hover' : ''}`}
              data-testid={`card-${listing.id}`}
              onMouseEnter={() => onHover(listing.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelect(listing.id)}
            >
              <img src={listing.images[0].src} alt="" />
              <span>
                <span className="badge">Placeholder listing — concept only</span>
                <strong style={{ display: 'block', marginTop: 4 }}>{fullAddress(listing)}</strong>
                <span className="font-mono" style={{ display: 'block', fontSize: 12 }}>{audGuide(listing.priceMin, listing.priceMax)}</span>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--muted)' }}>
                  {listing.beds} bed · {listing.baths} bath · {listing.cars} car · {listing.viewline}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </aside>
  )
}
