import { Columns3, Heart, X } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useSaved } from '@/app/saved'
import { ListingCard } from '@/components/listing/ListingCard'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/misc'
import { averageRating, getListingById, getUnitReviews } from '@/data/queries'
import { formatEuro, formatPrice, formatRating, listingTypeLabel, roomsLabel } from '@/lib/format'
import type { ListingView } from '@/types/domain'

function toViews(ids: string[]): ListingView[] {
  return ids.map(getListingById).filter((view): view is ListingView => Boolean(view))
}

export function FavoritesPage() {
  const { favorites } = useSaved()
  const views = toViews(favorites)

  return (
    <div className='container-page py-8'>
      <title>Favorite · Locuința.md</title>
      <h1 className='text-2xl font-bold'>Favorite</h1>
      <p className='mt-1 text-muted'>
        Salvate în acest browser. Autentifică-te ca să le vezi și pe telefon.
      </p>
      {views.length > 0 ? (
        <div className='mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3'>
          {views.map((view) => (
            <ListingCard key={view.listing.id} view={view} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Heart}
          title='Nu ai salvat niciun anunț'
          text='Apasă pe inimioara de pe un anunț ca să-l găsești aici.'
          action={<ButtonLink to='/chirie'>Caută anunțuri</ButtonLink>}
          className='mt-8'
        />
      )}
    </div>
  )
}

interface Row {
  label: string
  value: (view: ListingView) => ReactNode
}

const rows: Row[] = [
  {
    label: 'Preț',
    value: ({ listing }) => <strong>{formatPrice(listing.price, listing.type)}</strong>,
  },
  { label: 'Tip', value: ({ listing }) => listingTypeLabel[listing.type] },
  { label: 'Camere', value: ({ unit }) => roomsLabel(unit.rooms) },
  { label: 'Suprafață', value: ({ unit }) => `${unit.area} m²` },
  {
    label: 'Preț pe m²',
    value: ({ listing, unit }) => formatEuro(Math.round(listing.price / unit.area)),
  },
  { label: 'Etaj', value: ({ unit, building }) => `${unit.floor} din ${building.floors}` },
  { label: 'Sector', value: ({ area }) => area.name },
  { label: 'Anul blocului', value: ({ building }) => building.yearBuilt },
  { label: 'Încălzire', value: ({ building }) => building.heating },
  {
    label: 'Probleme deschise în bloc',
    value: ({ building }) =>
      building.issues.filter((i) => i.status !== 'resolved').length || 'Niciuna',
  },
  { label: 'Evenimente în istoric', value: ({ unit }) => unit.history.length },
  {
    label: 'Nota din recenzii',
    value: ({ unit }) => {
      const rating = averageRating(getUnitReviews(unit.id))
      return rating ? formatRating(rating) : '—'
    },
  },
  { label: 'Acte verificate', value: ({ listing }) => (listing.verified ? 'Da' : 'Nu') },
]

export function ComparePage() {
  const { compare, toggleCompare, clearCompare } = useSaved()
  const views = toViews(compare)

  return (
    <div className='container-page py-8'>
      <title>Comparație · Locuința.md</title>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-bold'>Comparație</h1>
          <p className='mt-1 text-muted'>Până la trei anunțuri, unul lângă altul.</p>
        </div>
        {views.length > 0 && (
          <Button variant='ghost' size='sm' onClick={clearCompare}>
            Golește lista
          </Button>
        )}
      </div>

      {views.length === 0 ? (
        <EmptyState
          icon={Columns3}
          title='Nu ai adăugat nimic la comparație'
          text='Pe fiecare anunț există butonul „Compară”.'
          action={<ButtonLink to='/chirie'>Caută anunțuri</ButtonLink>}
          className='mt-8'
        />
      ) : (
        <div className='mt-6 overflow-x-auto rounded-2xl border border-line bg-white'>
          <table className='w-full min-w-[640px] text-sm'>
            <thead>
              <tr>
                <th scope='col' className='w-44 p-4 text-left align-bottom'>
                  <span className='sr-only'>Criteriu</span>
                </th>
                {views.map(({ listing }) => (
                  <th key={listing.id} scope='col' className='p-4 text-left align-top font-normal'>
                    <div className='relative'>
                      <img
                        src={listing.images[0]}
                        alt=''
                        className='h-32 w-full rounded-xl object-cover'
                      />
                      <button
                        type='button'
                        onClick={() => toggleCompare(listing.id)}
                        aria-label={`Scoate „${listing.title}” din comparație`}
                        className='absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-white/95 shadow'
                      >
                        <X className='size-4' />
                      </button>
                    </div>
                    <Link
                      to={`/anunt/${listing.slug}`}
                      className='mt-2 block font-semibold hover:underline'
                    >
                      {listing.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className='border-t border-line even:bg-canvas/60'>
                  <th scope='row' className='p-4 text-left font-medium text-muted'>
                    {row.label}
                  </th>
                  {views.map((view) => (
                    <td key={view.listing.id} className='p-4'>
                      {row.value(view)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
