import { normalize } from '@/data/queries'
import type { DistrictSlug, ListingView } from '@/types/domain'
import type { Bounds } from '@/components/map/ListingsMap'

/**
 * Search filters live in the URL (?zona=centru&camere=2), so a search can be
 * bookmarked, shared or saved. These helpers convert between the URL and a typed object.
 */
export interface Filters {
  q: string
  zona: DistrictSlug | ''
  camere: '' | '1' | '2' | '3'
  pretMin: number | null
  pretMax: number | null
  suprafataMin: number | null
  anMin: number | null
  etaj: '' | 'nu-parter' | 'nu-ultimul'
  dotari: string[]
  verificat: boolean
  sort: SortKey
}

export type SortKey = 'noi' | 'pret-asc' | 'pret-desc' | 'suprafata'

export const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'noi', label: 'Cele mai noi' },
  { value: 'pret-asc', label: 'Preț crescător' },
  { value: 'pret-desc', label: 'Preț descrescător' },
  { value: 'suprafata', label: 'Suprafață mare' },
]

export const amenityOptions = [
  'Mobilat',
  'Parcare',
  'Ascensor',
  'Aer condiționat',
  'Animale acceptate',
  'Încălzire autonomă',
  'Balcon',
]

const number = (value: string | null) =>
  value && Number.isFinite(Number(value)) ? Number(value) : null

export function parseFilters(params: URLSearchParams): Filters {
  return {
    q: params.get('q') ?? '',
    zona: (params.get('zona') as Filters['zona']) ?? '',
    camere: (params.get('camere') as Filters['camere']) ?? '',
    pretMin: number(params.get('pretMin')),
    pretMax: number(params.get('pretMax')),
    suprafataMin: number(params.get('suprafataMin')),
    anMin: number(params.get('anMin')),
    etaj: (params.get('etaj') as Filters['etaj']) ?? '',
    dotari: params.get('dotari')?.split(',').filter(Boolean) ?? [],
    verificat: params.get('verificat') === '1',
    sort: (params.get('sort') as SortKey) || 'noi',
  }
}

/** Only non-default values go into the URL, to keep it short. */
export function toSearchParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams()
  const set = (key: string, value: string | number | null | undefined) => {
    if (value !== null && value !== undefined && value !== '') params.set(key, String(value))
  }
  set('q', filters.q.trim())
  set('zona', filters.zona)
  set('camere', filters.camere)
  set('pretMin', filters.pretMin)
  set('pretMax', filters.pretMax)
  set('suprafataMin', filters.suprafataMin)
  set('anMin', filters.anMin)
  set('etaj', filters.etaj)
  set('dotari', filters.dotari.join(','))
  if (filters.verificat) params.set('verificat', '1')
  if (filters.sort !== 'noi') params.set('sort', filters.sort)
  return params
}

export const emptyFilters: Filters = parseFilters(new URLSearchParams())

export function applyFilters(
  items: ListingView[],
  filters: Filters,
  bounds: Bounds | null,
): ListingView[] {
  const query = normalize(filters.q)

  const result = items.filter(({ listing, unit, building, area }) => {
    if (query && !normalize(`${building.address} ${building.name} ${area.name}`).includes(query))
      return false
    if (filters.zona && area.slug !== filters.zona) return false
    if (
      filters.camere === '3'
        ? unit.rooms < 3
        : filters.camere && unit.rooms !== Number(filters.camere)
    )
      return false
    if (filters.pretMin !== null && listing.price < filters.pretMin) return false
    if (filters.pretMax !== null && listing.price > filters.pretMax) return false
    if (filters.suprafataMin !== null && unit.area < filters.suprafataMin) return false
    if (filters.anMin !== null && building.yearBuilt < filters.anMin) return false
    if (filters.etaj === 'nu-parter' && unit.floor <= 1) return false
    if (filters.etaj === 'nu-ultimul' && unit.floor === building.floors) return false
    if (filters.verificat && !listing.verified) return false
    if (
      filters.dotari.some(
        (amenity) => !listing.features.some((feature) => feature.includes(amenity)),
      )
    )
      return false
    if (bounds) {
      const [lng, lat] = building.coordinates
      if (lng < bounds[0] || lat < bounds[1] || lng > bounds[2] || lat > bounds[3]) return false
    }
    return true
  })

  const by: Record<SortKey, (a: ListingView, b: ListingView) => number> = {
    noi: (a, b) => b.listing.publishedAt.localeCompare(a.listing.publishedAt),
    'pret-asc': (a, b) => a.listing.price - b.listing.price,
    'pret-desc': (a, b) => b.listing.price - a.listing.price,
    suprafata: (a, b) => b.unit.area - a.unit.area,
  }
  return result.toSorted(by[filters.sort])
}

/** Number of filters hidden in the "more filters" dialog, shown on its button. */
export function advancedFilterCount(filters: Filters): number {
  return (
    [
      filters.pretMin,
      filters.suprafataMin,
      filters.anMin,
      filters.etaj || null,
      filters.verificat || null,
    ].filter((value) => value !== null).length + filters.dotari.length
  )
}
