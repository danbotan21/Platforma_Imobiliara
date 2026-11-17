import {
  ArrowRight,
  CalendarDays,
  CircleCheck,
  CircleDot,
  Home,
  Layers,
  PenLine,
  TriangleAlert,
} from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ListingCard } from '@/components/listing/ListingCard'
import { ReviewCard, ReviewSummary } from '@/components/listing/Reviews'
import { SourceBadge } from '@/components/listing/SourceBadge'
import { PointMap } from '@/components/map/PointMap'
import { Badge } from '@/components/ui/Badge'
import { ButtonLink } from '@/components/ui/Button'
import { FactBox, Panel, Pill, StatTile, SummaryCard } from '@/components/ui/blocks'
import { Breadcrumbs } from '@/components/ui/misc'
import {
  getActiveListingsInBuilding,
  getArea,
  getBuilding,
  getBuildingReviews,
  getUnitsInBuilding,
} from '@/data/queries'
import { NotFoundPage } from '@/features/info/StatusPages'
import { formatDate, plural, roomsLabel } from '@/lib/format'
import type { BuildingIssue } from '@/types/domain'

const issueStatus: Record<
  BuildingIssue['status'],
  { label: string; tone: 'warning' | 'brand' | 'success' }
> = {
  open: { label: 'Nerezolvată', tone: 'warning' },
  'in-progress': { label: 'În lucru', tone: 'brand' },
  resolved: { label: 'Rezolvată', tone: 'success' },
}

export function BuildingPage() {
  const { slug = '' } = useParams()
  const building = getBuilding(slug)
  const area = building && getArea(building.district)
  if (!building || !area) return <NotFoundPage />

  const listings = getActiveListingsInBuilding(building.id)
  const units = getUnitsInBuilding(building.id)
  const reviews = getBuildingReviews(building.id)
  const openIssues = building.issues.filter((issue) => issue.status !== 'resolved').length

  return (
    <div className='container-page pt-6 pb-16'>
      <title>{`${building.name}, ${building.address} · Locuința.md`}</title>
      <Breadcrumbs
        items={[{ label: area.name, to: `/zona/${area.slug}` }, { label: building.name }]}
      />

      <div className='mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-start'>
        <SummaryCard>
          <div className='flex flex-wrap gap-2'>
            <Pill tone='brand'>Bloc</Pill>
            {openIssues > 0 ? (
              <Pill tone='warning'>
                <TriangleAlert /> {plural(openIssues, 'problemă deschisă', 'probleme deschise')}
              </Pill>
            ) : (
              <Pill tone='success'>
                <CircleCheck /> Fără probleme deschise
              </Pill>
            )}
          </div>
          <h1 className='mt-4 text-4xl font-bold sm:text-5xl'>{building.name}</h1>
          <p className='mt-2 text-muted'>
            {building.address} ·{' '}
            <Link to={`/zona/${area.slug}`} className='font-bold text-brand-700 hover:underline'>
              {area.name}
            </Link>
          </p>

          <ul className='mt-6 grid gap-3 sm:grid-cols-2'>
            <StatTile icon={<CalendarDays />} label='Construit'>
              {building.yearBuilt}
            </StatTile>
            <StatTile icon={<Layers />} label='Etaje'>
              {building.floors}
            </StatTile>
            <StatTile icon={<Home />} label='Locuințe cu istoric'>
              {units.length}
            </StatTile>
            <StatTile icon={<PenLine />} label='Recenzii'>
              {reviews.length || 'Niciuna încă'}
            </StatTile>
          </ul>

          <dl className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3'>
            <FactBox label='Structură' value={building.structure} />
            <FactBox label='Încălzire' value={building.heating} />
            <FactBox label='Parcare' value={building.parking} />
            <FactBox label='Ascensoare' value={building.elevators || 'Fără'} />
            <div className='col-span-2'>
              <FactBox label='Administrare' value={building.manager} />
            </div>
          </dl>
        </SummaryCard>

        <div className='space-y-4 lg:sticky lg:top-24'>
          <img
            src={building.image}
            alt={`Blocul ${building.name}`}
            className='aspect-[4/3] w-full rounded-[22px] object-cover shadow-card'
          />
          <PointMap
            coordinates={building.coordinates}
            label={building.address}
            className='h-56 rounded-[22px]'
          />
        </div>
      </div>

      <div className='mt-10 space-y-10'>
        <Panel
          eyebrow='Probleme'
          title='Probleme raportate'
          text='Raportate de locatari sau de administrator, cu stadiul lor actual.'
        >
          {building.issues.length > 0 ? (
            <ul className='space-y-3'>
              {building.issues.map((issue) => (
                <li
                  key={issue.id}
                  className='flex gap-3 rounded-2xl border border-line bg-canvas p-4'
                >
                  {issue.status === 'resolved' ? (
                    <CircleCheck className='mt-0.5 size-5 shrink-0 text-emerald-600' aria-hidden />
                  ) : (
                    <CircleDot className='mt-0.5 size-5 shrink-0 text-amber-600' aria-hidden />
                  )}
                  <div className='min-w-0 flex-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <p className='font-bold'>{issue.title}</p>
                      <Badge tone={issueStatus[issue.status].tone}>
                        {issueStatus[issue.status].label}
                      </Badge>
                    </div>
                    <p className='mt-1 text-sm text-muted'>{issue.details}</p>
                    <p className='mt-2 flex flex-wrap items-center gap-2 text-xs'>
                      <span className='text-muted'>{formatDate(issue.reportedAt)}</span>
                      <SourceBadge source={issue.source} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className='rounded-2xl bg-canvas p-4 text-sm text-muted'>
              Nu a fost raportată nicio problemă.
            </p>
          )}
        </Panel>

        <Panel eyebrow='Apartamente' title='Locuințe cu istoric în acest bloc'>
          <ul className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {units.map((unit) => (
              <li key={unit.id}>
                <Link
                  to={`/locuinta/${unit.id}`}
                  className='flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-xs hover:border-brand-600'
                >
                  <span>
                    <span className='block font-bold'>Ap. {unit.apartment}</span>
                    <span className='text-sm text-muted'>
                      {roomsLabel(unit.rooms)} · {unit.area} m² ·{' '}
                      {plural(unit.history.length, 'eveniment', 'evenimente')}
                    </span>
                  </span>
                  <ArrowRight className='size-4 text-brand-700' aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        {listings.length > 0 && (
          <Panel eyebrow='Disponibile' title='Anunțuri active în bloc'>
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
              {listings.map((view) => (
                <ListingCard key={view.listing.id} view={view} />
              ))}
            </div>
          </Panel>
        )}

        <Panel
          id='recenzii'
          eyebrow='Recenzii'
          title='Ce spun locatarii'
          text='Despre bloc și despre apartamentele din el.'
          action={
            <ButtonLink to='/recenzie/noua' variant='secondary' size='sm'>
              <PenLine /> Scrie o recenzie
            </ButtonLink>
          }
        >
          {reviews.length > 0 ? (
            <>
              <ReviewSummary reviews={reviews} />
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </>
          ) : (
            <p className='rounded-2xl bg-canvas p-4 text-sm text-muted'>
              Nu există încă recenzii despre acest bloc.
            </p>
          )}
        </Panel>
      </div>
    </div>
  )
}
