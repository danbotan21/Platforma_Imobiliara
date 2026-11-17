import { MessageSquareQuote, PenLine, SearchX } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ReviewCard, ReviewSummary } from '@/components/listing/Reviews'
import { ButtonLink } from '@/components/ui/Button'
import { Input, Select } from '@/components/ui/Field'
import { Segmented } from '@/components/ui/Segmented'
import { Breadcrumbs, Card, EmptyState } from '@/components/ui/misc'
import { areas } from '@/data/areas'
import { getBuilding, getUnit, normalize } from '@/data/queries'
import { reviews } from '@/data/reviews'
import { plural, relationLabel } from '@/lib/format'
import type { DistrictSlug, ReviewerRelation } from '@/types/domain'

type Sort = 'noi' | 'utile' | 'nota-mica'

const sorts: Record<Sort, string> = {
  noi: 'Cele mai noi',
  utile: 'Cele mai utile',
  'nota-mica': 'Nota cea mai mică',
}

/** Every review on the site, with the building it belongs to. */
const entries = reviews.map((review) => {
  const building = getBuilding(review.buildingId)!
  const unit = review.unitId ? getUnit(review.unitId) : undefined
  return {
    review,
    building,
    unit,
    text: normalize(`${building.name} ${building.address}`),
  }
})

export function ReviewsPage() {
  const [query, setQuery] = useState('')
  const [zone, setZone] = useState<DistrictSlug | ''>('')
  const [relation, setRelation] = useState<ReviewerRelation | 'all'>('all')
  const [sort, setSort] = useState<Sort>('noi')

  const needle = normalize(query)
  const shown = entries
    .filter(
      ({ review, building, text }) =>
        (!needle || text.includes(needle)) &&
        (!zone || building.district === zone) &&
        (relation === 'all' || review.relation === relation),
    )
    .toSorted((a, b) =>
      sort === 'utile'
        ? b.review.helpful - a.review.helpful
        : sort === 'nota-mica'
          ? a.review.rating - b.review.rating
          : b.review.createdAt.localeCompare(a.review.createdAt),
    )

  return (
    <>
      <title>Recenzii despre locuințe și blocuri · Locuința.md</title>
      <header className='container-page pt-6 pb-8'>
        <Breadcrumbs items={[{ label: 'Acasă', to: '/' }, { label: 'Recenzii' }]} />
        <span className='mt-6 inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-800'>
          <MessageSquareQuote className='size-4' /> Experiențe reale
        </span>
        <div className='mt-3 flex flex-wrap items-end justify-between gap-6'>
          <div className='max-w-3xl'>
            <h1 className='text-4xl font-bold sm:text-6xl'>Recenzii despre locuințe și blocuri</h1>
            <p className='mt-3 text-lg text-muted'>
              Scrise de chiriași, cumpărători și vecini. Unde relația cu locuința a fost dovedită,
              vezi bifa de verificare.
            </p>
          </div>
          <ButtonLink to='/recenzie/noua'>
            <PenLine /> Scrie o recenzie
          </ButtonLink>
        </div>
      </header>

      <section aria-label='Filtre' className='border-y border-line'>
        <div className='container-page flex flex-wrap items-center gap-3 py-5'>
          <Input
            type='search'
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder='Caută o adresă sau un bloc'
            aria-label='Caută o adresă sau un bloc'
            className='sm:w-72'
          />
          <Select
            value={zone}
            onChange={(event) => setZone(event.target.value as DistrictSlug | '')}
            aria-label='Zona'
            className='sm:w-44'
          >
            <option value=''>Toate zonele</option>
            {areas.map((area) => (
              <option key={area.slug} value={area.slug}>
                {area.name}
              </option>
            ))}
          </Select>
          <Segmented
            label='Cine a scris'
            value={relation}
            onChange={setRelation}
            options={[
              { value: 'all', label: 'Toți' },
              ...(Object.keys(relationLabel) as ReviewerRelation[]).map((value) => ({
                value,
                label: relationLabel[value],
              })),
            ]}
          />
          <Select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            aria-label='Ordonează'
            className='sm:ml-auto sm:w-48'
          >
            {(Object.keys(sorts) as Sort[]).map((value) => (
              <option key={value} value={value}>
                {sorts[value]}
              </option>
            ))}
          </Select>
        </div>
      </section>

      <div className='bg-canvas py-8 pb-16'>
        <div className='container-page'>
          <div className='max-w-5xl'>
            {shown.length > 0 && (
              <Card className='mb-6 p-2'>
                <ReviewSummary reviews={shown.map(({ review }) => review)} />
              </Card>
            )}
            <div>
              <p className='mb-4 text-sm font-semibold text-muted'>
                {plural(shown.length, 'recenzie', 'recenzii')}
              </p>
              {shown.length === 0 ? (
                <EmptyState
                  icon={SearchX}
                  title='Nicio recenzie pentru aceste filtre'
                  text='Încearcă altă adresă sau alege „Toate zonele”.'
                />
              ) : (
                <ul className='space-y-4'>
                  {shown.map(({ review, building, unit }) => (
                    <li key={review.id}>
                      <Card className='px-5 pt-4'>
                        <Link
                          to={unit ? `/locuinta/${unit.id}` : `/bloc/${building.slug}`}
                          className='text-xs font-bold tracking-wide text-brand-700 uppercase hover:underline'
                        >
                          {unit ? `${building.address}, ap. ${unit.apartment}` : building.name}
                        </Link>
                        <ReviewCard review={review} />
                      </Card>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
