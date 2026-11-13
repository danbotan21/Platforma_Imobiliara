import { ArrowRight, History, ShieldCheck, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ButtonLink } from '@/components/ui/Button'
import { averageRating, getUnitReviews } from '@/data/queries'
import { cn } from '@/lib/cn'
import {
  formatEuro,
  formatPercent,
  formatPrice,
  formatRating,
  listingTypeLabel,
  percentChange,
  plural,
} from '@/lib/format'
import type { ListingView } from '@/types/domain'
import { CompareButton, FavoriteButton } from './ListingActions'

interface ListingCardProps {
  view: ListingView
  /** `row` puts the photo on the left (search results), `column` on top (grids). */
  layout?: 'row' | 'column'
  /** Highlights the card while its pin is selected on the map. */
  active?: boolean
  onHover?: (listingId: string | null) => void
}

/** Listings published after this moment get the "Nou listat" chip. */
const NEW_SINCE = Date.now() - 7 * 86_400_000

export function ListingCard({ view, layout = 'column', active, onHover }: ListingCardProps) {
  const { listing, unit, building, area } = view
  const href = `/anunt/${listing.slug}`
  const reviews = getUnitReviews(unit.id)
  const rating = averageRating(reviews)
  const change = listing.previousPrice ? percentChange(listing.previousPrice, listing.price) : 0
  const isNew = new Date(listing.publishedAt).getTime() > NEW_SINCE
  const rentPeriods = unit.history.filter((event) => event.kind === 'rent-contract').length
  const row = layout === 'row'

  return (
    // Hover only highlights the pin on the map; nothing is lost without a mouse.
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <article
      onMouseEnter={() => onHover?.(listing.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        'group overflow-hidden rounded-[18px] border bg-white shadow-xs transition hover:shadow-card',
        row ? 'grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.25fr)]' : 'flex flex-col',
        active ? 'border-brand-600 ring-2 ring-brand-600/25' : 'border-line',
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden',
          row ? 'aspect-[4/3] sm:aspect-auto' : 'aspect-[4/3]',
        )}
      >
        {/* Same target as the title link, so it is hidden from keyboard and screen readers. */}
        <Link to={href} tabIndex={-1} aria-hidden className='block size-full'>
          <img
            src={listing.images[0]}
            alt=''
            loading='lazy'
            className='size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]'
          />
        </Link>
        <div className='absolute top-3 left-3 flex max-w-[75%] flex-wrap gap-1.5'>
          <Chip className={listing.type === 'rent' ? 'text-brand-800' : 'text-sale'}>
            {listingTypeLabel[listing.type]}
          </Chip>
          {listing.verified && (
            <Chip className='text-brand-800'>
              <ShieldCheck className='size-3.5' aria-hidden /> Verificat
            </Chip>
          )}
          {isNew && <Chip className='bg-amber-50/95 text-amber-800'>Nou listat</Chip>}
        </div>
        <div className='absolute top-3 right-3'>
          <FavoriteButton listingId={listing.id} />
        </div>
      </div>

      <div className={cn('flex flex-1 flex-col', row ? 'p-5' : 'p-4')}>
        <div className='flex items-baseline justify-between gap-2'>
          <p className='font-display text-2xl font-bold tracking-tight text-ink-strong'>
            {formatEuro(listing.price)}
            {listing.type === 'rent' && (
              <span className='text-sm font-semibold text-muted'>/lună</span>
            )}
          </p>
          {listing.type === 'sale' && (
            <p className='text-xs text-muted'>
              {formatEuro(Math.round(listing.price / unit.area))}/m²
            </p>
          )}
        </div>
        {listing.previousPrice ? (
          <p className='mt-1 flex flex-wrap justify-between gap-x-3 text-xs text-muted'>
            <span>
              Anterior{' '}
              <s className='font-semibold'>{formatPrice(listing.previousPrice, listing.type)}</s>
            </span>
            <span className={cn('font-bold', change > 0 ? 'text-emerald-700' : 'text-red-700')}>
              {formatPercent(change)} <span className='font-medium'>față de anterior</span>
            </span>
          </p>
        ) : (
          <p className='mt-1 text-xs text-muted'>Primul preț publicat</p>
        )}

        <div className='mt-4 border-t border-line pt-4'>
          <h3 className='text-lg font-bold'>
            <Link to={href} className='hover:text-brand-700'>
              {building.address}
            </Link>
          </h3>
          <p className='mt-0.5 text-sm text-muted'>
            {area.name} <span aria-hidden>•</span> {building.name}
          </p>
          <ul className='mt-3 flex flex-wrap gap-2 text-sm'>
            <Spec>
              <b>{unit.rooms}</b> {unit.rooms === 1 ? 'cameră' : 'camere'}
            </Spec>
            <Spec>
              <b>{unit.area}</b> m²
            </Spec>
            <Spec>
              Etaj{' '}
              <b>
                {unit.floor} din {building.floors}
              </b>
            </Spec>
          </ul>
        </div>

        <div className='mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm'>
          <span className='flex items-center gap-1.5'>
            <Star className='size-4 fill-amber-400 text-amber-400' aria-hidden />
            {rating ? (
              <>
                <b>{formatRating(rating)}</b>
                <span className='text-muted'>{plural(reviews.length, 'recenzie', 'recenzii')}</span>
              </>
            ) : (
              <span className='text-muted'>Fără recenzii</span>
            )}
          </span>
          <span className='flex items-center gap-1.5 font-semibold text-brand-800'>
            <History className='size-4' aria-hidden />
            {listing.type === 'rent'
              ? plural(rentPeriods, 'perioadă de chirie', 'perioade de chirie')
              : plural(unit.history.length, 'eveniment în istoric', 'evenimente în istoric')}
          </span>
        </div>

        <div className='mt-auto flex items-center justify-between gap-2 pt-4'>
          <CompareButton listingId={listing.id} />
          <ButtonLink to={href} variant='dark' size='sm' tabIndex={-1} aria-hidden>
            Vezi detalii <ArrowRight />
          </ButtonLink>
        </div>
      </div>
    </article>
  )
}

function Chip({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        'flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold shadow-xs backdrop-blur',
        className,
      )}
    >
      {children}
    </span>
  )
}

function Spec({ children }: { children: ReactNode }) {
  return (
    <li className='rounded-lg border border-line bg-canvas px-2.5 py-1 text-muted [&_b]:font-semibold [&_b]:text-ink-strong'>
      {children}
    </li>
  )
}
