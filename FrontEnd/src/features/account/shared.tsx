import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useSession } from '@/app/session'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Card } from '@/components/ui/misc'
import { getListingById } from '@/data/queries'
import { formatPrice, formatShortDate } from '@/lib/format'
import type { ListingStatus, OfferStatus, User, Visit, VisitStatus } from '@/types/domain'

/** Helpers shared by the account pages. */

/** Account routes are behind RequireAuth, so the user always exists here. */
export function useCurrentUser(): User {
  const { user } = useSession()
  if (!user) throw new Error('Account pages need a signed-in user')
  return user
}

export const isMine = (listingId: string, userId: string) =>
  getListingById(listingId)?.listing.contactId === userId

export const visitStatus: Record<VisitStatus, { label: string; tone: BadgeTone }> = {
  requested: { label: 'Așteaptă confirmare', tone: 'warning' },
  confirmed: { label: 'Confirmată', tone: 'success' },
  cancelled: { label: 'Anulată', tone: 'neutral' },
  done: { label: 'Încheiată', tone: 'neutral' },
}

export const offerStatus: Record<OfferStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'În așteptare', tone: 'warning' },
  accepted: { label: 'Acceptată', tone: 'success' },
  declined: { label: 'Refuzată', tone: 'neutral' },
}

export const listingStatus: Record<ListingStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Activ', tone: 'success' },
  pending: { label: 'În verificare', tone: 'warning' },
  draft: { label: 'Ciornă', tone: 'neutral' },
  closed: { label: 'Închis', tone: 'dark' },
}

export function ListingLine({ listingId }: { listingId: string }) {
  const view = getListingById(listingId)
  if (!view) return null
  return (
    <Link
      to={`/anunt/${view.listing.slug}`}
      className='flex min-w-0 items-center gap-3 hover:underline'
    >
      <img
        src={view.listing.images[0]}
        alt=''
        className='size-12 shrink-0 rounded-lg object-cover'
      />
      <span className='min-w-0'>
        <span className='block truncate font-semibold'>{view.listing.title}</span>
        <span className='block text-sm text-muted'>
          {formatPrice(view.listing.price, view.listing.type)}
        </span>
      </span>
    </Link>
  )
}

export function VisitRow({
  visit,
  person,
  actions,
}: {
  visit: Visit
  person?: User
  actions?: ReactNode
}) {
  return (
    <li>
      <Card className='flex flex-wrap items-center gap-4 p-4'>
        <div className='w-16 shrink-0 rounded-xl bg-brand-50 py-2 text-center text-brand-800'>
          <p className='text-xs font-semibold uppercase'>{formatShortDate(visit.date)}</p>
          <p className='font-bold'>{visit.time}</p>
        </div>
        <div className='min-w-0 flex-1 space-y-1'>
          <ListingLine listingId={visit.listingId} />
          {person && <p className='text-sm text-muted'>Cerută de {person.name}</p>}
          {visit.note && <p className='text-sm text-muted italic'>„{visit.note}”</p>}
        </div>
        <Badge tone={visitStatus[visit.status].tone}>{visitStatus[visit.status].label}</Badge>
        {actions}
      </Card>
    </li>
  )
}
