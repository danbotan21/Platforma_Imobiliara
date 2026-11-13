import 'maplibre-gl/dist/maplibre-gl.css'
import { Home } from 'lucide-react'
import Map, { Marker, NavigationControl } from 'react-map-gl/maplibre'
import { cn } from '@/lib/cn'
import type { Coordinates } from '@/types/domain'
import { MAP_STYLE } from './ListingsMap'

/** Small map with one pin, for a listing, a home or a building. */
export function PointMap({
  coordinates,
  label,
  className,
}: {
  coordinates: Coordinates
  label: string
  className?: string
}) {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl', className)}>
      <Map
        mapStyle={MAP_STYLE}
        initialViewState={{ longitude: coordinates[0], latitude: coordinates[1], zoom: 14.5 }}
        scrollZoom={false}
        style={{ width: '100%', height: '100%' }}
        attributionControl={{ compact: true }}
      >
        <NavigationControl position='top-right' showCompass={false} />
        <Marker longitude={coordinates[0]} latitude={coordinates[1]} anchor='bottom'>
          <span
            role='img'
            aria-label={label}
            className='flex size-10 items-center justify-center rounded-full bg-brand-600 text-white shadow-lg ring-4 ring-white'
          >
            <Home className='size-5' />
          </span>
        </Marker>
      </Map>
    </div>
  )
}
