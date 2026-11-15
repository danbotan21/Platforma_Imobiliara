import { Columns3, X } from 'lucide-react'
import { useSaved } from '@/app/saved'
import { ButtonLink } from '@/components/ui/Button'
import { getListingById } from '@/data/queries'

/** Floating bar shown while the user has listings selected for comparison. */
export function CompareTray() {
  const { compare, toggleCompare, clearCompare } = useSaved()
  if (compare.length === 0) return null

  const items = compare.map((id) => getListingById(id)).filter((view) => view !== undefined)

  return (
    <div className='fixed inset-x-0 bottom-4 z-30 flex justify-center px-4'>
      <div className='flex max-w-full items-center gap-3 rounded-2xl bg-ink p-2 pl-4 text-white shadow-pop'>
        <span className='hidden text-sm font-semibold sm:inline'>Comparație</span>
        <ul className='flex gap-1.5'>
          {items.map(({ listing, building }) => (
            <li key={listing.id} className='relative'>s
              <img
                src={listing.images[0]}
                alt={building.address}
                className='size-10 rounded-lg object-cover'
              />
              <button
                type='button'
                onClick={() => toggleCompare(listing.id)}
                aria-label={`Scoate ${building.address} din comparație`}
                className='absolute -top-1.5 -right-1.5 rounded-full bg-white p-0.5 text-ink shadow'
              >
                <X className='size-3' />
              </button>
            </li>
          ))}
        </ul>
        <ButtonLink to='/comparatie' size='sm' className='bg-white text-ink hover:bg-white/90'>
          <Columns3 /> Compară ({compare.length})
        </ButtonLink>
        <button
          type='button'
          onClick={clearCompare}
          className='px-2 text-sm text-white/70 hover:text-white'
        >
          Golește
        </button>
      </div>
    </div>
  )
}
