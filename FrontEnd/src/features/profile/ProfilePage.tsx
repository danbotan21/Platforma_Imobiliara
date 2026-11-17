import { BadgeCheck, Building2, CalendarDays, Clock, Star } from 'lucide-react'
import { useParams } from 'react-router'
import { ListingCard } from '@/components/listing/ListingCard'
import { ReviewCard } from '@/components/listing/Reviews'
import { Panel, StatTile } from '@/components/ui/blocks'
import { Breadcrumbs, EmptyState } from '@/components/ui/misc'
import { getListingsForUser, getUnitReviews, getUser } from '@/data/queries'
import { NotFoundPage } from '@/features/info/StatusPages'
import { formatDate, formatRating, plural } from '@/lib/format'

/**
 * Public page of an owner or agent: who they are, what they publish and what
 * tenants say about them. Contact details stay on the listing page.
 */
export function ProfilePage() {
  const { id = '' } = useParams()
  const person = getUser(id)
  const all = person ? getListingsForUser(person.id) : []
  if (!person || all.length === 0) return <NotFoundPage />

  const active = all.filter((view) => view.listing.status === 'active')
  const reviews = all.flatMap((view) => getUnitReviews(view.unit.id))
  const landlord = reviews
    .map((review) => review.ratings.landlord)
    .filter((value): value is number => value !== undefined)
  const rating = landlord.length
    ? landlord.reduce((sum, value) => sum + value, 0) / landlord.length
    : undefined
  const role = person.type === 'agent' ? `Agent imobiliar · ${person.agency}` : 'Proprietar'

  return (
    <div className='bg-canvas pb-16'>
      <title>{`${person.name} · Locuința.md`}</title>
      <header className='container-page pt-6 pb-8'>
        <Breadcrumbs items={[{ label: 'Acasă', to: '/' }, { label: person.name }]} />
        <div className='mt-6 flex flex-wrap items-center gap-5'>
          <span
            aria-hidden
            className='flex size-16 shrink-0 items-center justify-center rounded-2xl bg-deep text-xl font-bold text-white'
          >
            {person.initials}
          </span>
          <div>
            <p className='eyebrow'>{role}</p>
            <h1 className='mt-1 flex items-center gap-2 text-4xl font-bold'>
              {person.name}
              {person.verified && (
                <BadgeCheck className='size-7 text-brand-600' aria-label='Identitate verificată' />
              )}
            </h1>
          </div>
        </div>
        <ul className='mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          <StatTile icon={<Building2 />} label='Anunțuri active'>
            {active.length}
          </StatTile>
          <StatTile icon={<Star />} label='Ca proprietar'>
            {rating ? `${formatRating(rating)} din 5` : 'Fără note încă'}
          </StatTile>
          <StatTile icon={<Clock />} label='Răspunde'>
            {person.responseTime}
          </StatTile>
          <StatTile icon={<CalendarDays />} label='Pe platformă din'>
            {formatDate(person.memberSince)}
          </StatTile>
        </ul>
      </header>

      <div className='container-page space-y-6'>
        <Panel eyebrow='Anunțuri' title={`Ce publică ${person.name.split(' ')[0]} acum`}>
          {active.length > 0 ? (
            <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-3'>
              {active.map((view) => (
                <ListingCard key={view.listing.id} view={view} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Building2}
              title='Niciun anunț activ acum'
              text='Anunțurile închise rămân în istoricul fiecărei locuințe.'
            />
          )}
        </Panel>

        <Panel
          eyebrow='Recenzii'
          title='Ce spun chiriașii'
          text={
            reviews.length
              ? `${plural(reviews.length, 'recenzie', 'recenzii')} despre locuințele publicate.`
              : undefined
          }
        >
          {reviews.length > 0 ? (
            reviews.map((review) => <ReviewCard key={review.id} review={review} />)
          ) : (
            <p className='rounded-2xl bg-canvas p-4 text-sm text-muted'>
              Nu există încă recenzii despre locuințele publicate.
            </p>
          )}
        </Panel>
      </div>
    </div>
  )
}
