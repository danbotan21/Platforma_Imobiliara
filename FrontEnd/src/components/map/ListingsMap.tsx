import 'maplibre-gl/dist/maplibre-gl.css'
import { Search, X } from 'lucide-react'
import { setWorkerUrl } from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import Map, { Marker, NavigationControl, type MapRef } from 'react-map-gl/maplibre'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { formatPrice, roomsLabel } from '@/lib/format'
import type { Coordinates, ListingView } from '@/types/domain'

/** Free vector map tiles, no API key needed (https://openfreemap.org). */
export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron'
export const CHISINAU: Coordinates = [28.8575, 47.0105]

// maplibre-gl 6 looks for its tile worker next to its own bundle, which Vite moves and rewrites.
// `npm run copy:map-worker` (run before dev and build) puts an untouched copy in public/.
setWorkerUrl('/vendor/maplibre-gl-worker.mjs')

/** [west, south, east, north] */
export type Bounds = [number, number, number, number]

function shortPrice(view: ListingView) {
  const { price, type } = view.listing
  if (type === 'rent') return `€${price}`
  return `€${(price / 1000).toLocaleString('ro-RO', { maximumFractionDigits: 1 })}k`
}

function boundsOf(points: Coordinates[]): Bounds {
  const lngs = points.map((point) => point[0])
  const lats = points.map((point) => point[1])
  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)]
}

interface ListingsMapProps {
  items: ListingView[]
  activeId?: string | null
  onSelect?: (listingId: string | null) => void
  /** When set, a "search this area" button appears after the user moves the map. */
  onAreaSearch?: (bounds: Bounds) => void
  className?: string
}

export function ListingsMap({
  items,
  activeId,
  onSelect,
  onAreaSearch,
  className,
}: ListingsMapProps) {
  const mapRef = useRef<MapRef>(null)
  const [moved, setMoved] = useState(false)
  const selected = items.find((view) => view.listing.id === activeId)

  // Fit the map to the results whenever they change.
  const key = items.map((view) => view.listing.id).join()
  useEffect(() => {
    const map = mapRef.current
    if (!map || items.length === 0) return
    const [w, s, e, n] = boundsOf(items.map((view) => view.building.coordinates))
    map.fitBounds(
      [
        [w, s],
        [e, n],
      ],
      { padding: 60, maxZoom: 15, duration: 600 },
    )
    setMoved(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refit only when the set of results changes
  }, [key])

  const searchArea = () => {
    const bounds = mapRef.current?.getBounds()
    if (!bounds || !onAreaSearch) return
    onAreaSearch([bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()])
    setMoved(false)
  }

  return (
    <div className={cn('relative overflow-hidden', className)}>
      <Map
        ref={mapRef}
        mapStyle={MAP_STYLE}
        initialViewState={{ longitude: CHISINAU[0], latitude: CHISINAU[1], zoom: 11.5 }}
        onDragEnd={() => setMoved(true)}
        onZoomEnd={(event) => event.originalEvent && setMoved(true)}
        onClick={() => onSelect?.(null)}
        style={{ width: '100%', height: '100%' }}
        attributionControl={{ compact: true }}
      >
        <NavigationControl position='top-right' showCompass={false} />
        {items.map((view) => {
          const isActive = view.listing.id === activeId
          return (
            <Marker
              key={view.listing.id}
              longitude={view.building.coordinates[0]}
              latitude={view.building.coordinates[1]}
              anchor='bottom'
              style={{ zIndex: isActive ? 2 : 1 }}
              onClick={(event) => {
                event.originalEvent.stopPropagation()
                onSelect?.(view.listing.id)
              }}
            >
              <button
                type='button'
                aria-label={`${view.building.address}, ${formatPrice(view.listing.price, view.listing.type)}`}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-bold shadow-md ring-2 ring-white transition-transform',
                  isActive
                    ? 'scale-110 bg-ink text-white'
                    : view.listing.type === 'rent'
                      ? 'bg-rent text-white hover:scale-110'
                      : 'bg-sale text-white hover:scale-110',
                )}
              >
                {shortPrice(view)}
              </button>
            </Marker>
          )
        })}
      </Map>

      {onAreaSearch && moved && (
        <button
          type='button'
          onClick={searchArea}
          className='absolute top-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink shadow-pop'
        >
          <Search className='size-4' /> Caută în această zonă
        </button>
      )}

      {selected && (
        <div className='absolute inset-x-3 bottom-3 sm:right-auto sm:w-80'>
          <article className='relative flex gap-3 rounded-2xl bg-white p-2.5 shadow-pop'>
            <img
              src={selected.listing.images[0]}
              alt=''
              className='size-20 shrink-0 rounded-xl object-cover'
            />
            <div className='min-w-0 py-0.5 pr-6'>
              <p className='font-bold'>
                {formatPrice(selected.listing.price, selected.listing.type)}
              </p>
              <Link
                to={`/anunt/${selected.listing.slug}`}
                className='block truncate text-sm font-semibold after:absolute after:inset-0 hover:underline'
              >
                {selected.building.address}
              </Link>
              <p className='text-xs text-muted'>
                {roomsLabel(selected.unit.rooms)} · {selected.unit.area} m² · {selected.area.name}
              </p>
            </div>
            <button
              type='button'
              onClick={() => onSelect?.(null)}
              aria-label='Închide'
              className='absolute top-2 right-2 z-10 rounded p-1 text-muted hover:text-ink'
            >
              <X className='size-4' />
            </button>
          </article>
        </div>
      )}
    </div>
  )
}
