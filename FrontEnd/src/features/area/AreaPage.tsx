import { ArrowRight, Check, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ListingCard } from '@/components/listing/ListingCard'
import { ListingsMap } from '@/components/map/ListingsMap'
import { ButtonLink } from '@/components/ui/Button'
import { Panel } from '@/components/ui/blocks'
import { Breadcrumbs } from '@/components/ui/misc'
import { getActiveListingsInArea, getArea, getBuildingsInArea } from '@/data/queries'
import { NotFoundPage } from '@/features/info/StatusPages'
import { formatEuro, formatRating } from '@/lib/format'
import type { Area } from '@/types/domain'

const scoreLabels: Record<keyof Area['scores'], string> = {
  transport: 'Transport',
  greenery: 'Spații verzi',
  quiet: 'Liniște',
  services: 'Magazine și servicii',
}

export function AreaPage() {
  const { slug = '' } = useParams()
  const area = getArea(slug)
  const [activeId, setActiveId] = useState<string | null>(null)
  if (!area) return <NotFoundPage />

  const listings = getActiveListingsInArea(area.slug)
  const buildings = getBuildingsInArea(area.slug)

  return (
    <div className='container-page pt-6 pb-16'>
      <title>{`${area.name}, Chișinău: prețuri și anunțuri · Locuința.md`}</title>
      <Breadcrumbs items={[{ label: 'Acasă', to: '/' }, { label: area.name }]} />

      <section className='relative mt-6 overflow-hidden rounded-[28px] shadow-card'>
        <img src={area.image} alt='' className='absolute inset-0 size-full object-cover' />
        <div className='absolute inset-0 bg-linear-to-t from-deep/90 via-deep/50 to-deep/10' />
        <div className='relative px-6 pt-40 pb-10 text-white sm:px-10'>
          <p className='inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-sm font-bold backdrop-blur'>
            <MapPin className='size-4' aria-hidden /> Sector al Chișinăului
          </p>
          <h1 className='mt-3 text-5xl font-bold text-white sm:text-6xl'>{area.name}</h1>
          <p className='mt-2 max-w-xl text-lg text-white/85'>{area.summary}</p>
        </div>
      </section>

      <div className='mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start'>
        <Panel eyebrow='Despre zonă' title={`Cum e să locuiești în ${area.name}`}>
          <p className='text-lg leading-relaxed text-ink/85'>{area.description}</p>
          <ul className='mt-6 grid gap-3 sm:grid-cols-2'>
            {area.highlights.map((highlight) => (
              <li
                key={highlight}
                className='flex items-start gap-2 rounded-2xl border border-line bg-canvas p-4 text-sm'
              >
                <Check className='mt-0.5 size-4 shrink-0 text-brand-600' aria-hidden /> {highlight}
              </li>
            ))}
          </ul>
        </Panel>

        <aside className='relative overflow-hidden rounded-[22px] border border-line bg-white p-6 shadow-pop'>
          <span
            className='absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-600 via-sky-400 to-accent'
            aria-hidden
          />
          <p className='eyebrow'>Prețuri medii</p>
          <dl className='mt-3 grid grid-cols-2 gap-3'>
            <div className='rounded-2xl bg-canvas p-4'>
              <dt className='text-xs text-muted'>Chirie</dt>
              <dd className='font-display text-2xl font-bold text-ink-strong'>
                {formatEuro(area.medianRent)}
              </dd>
            </div>
            <div className='rounded-2xl bg-canvas p-4'>
              <dt className='text-xs text-muted'>Vânzare</dt>
              <dd className='font-display text-2xl font-bold text-ink-strong'>
                {formatEuro(area.medianSalePerSqm)}
                <span className='text-sm text-muted'>/m²</span>
              </dd>
            </div>
          </dl>
          <p className='mt-6 eyebrow'>Note de la locatari</p>
          <dl className='mt-3 space-y-3'>
            {(Object.keys(scoreLabels) as Array<keyof Area['scores']>).map((key) => (
              <div key={key} className='flex items-center gap-3 text-sm'>
                <dt className='w-36 shrink-0'>{scoreLabels[key]}</dt>
                <dd className='flex flex-1 items-center gap-2'>
                  <span className='h-2 flex-1 rounded-full bg-canvas-2'>
                    <span
                      className='block h-full rounded-full bg-brand-600'
                      style={{ width: `${(area.scores[key] / 5) * 100}%` }}
                    />
                  </span>
                  <span className='w-7 text-right font-bold'>{formatRating(area.scores[key])}</span>
                </dd>
              </div>
            ))}
          </dl>
          <div className='mt-6 grid grid-cols-2 gap-2'>
            <ButtonLink to={`/chirie?zona=${area.slug}`} size='sm'>
              Chirie <ArrowRight />
            </ButtonLink>
            <ButtonLink to={`/cumpara?zona=${area.slug}`} variant='dark' size='sm'>
              Vânzare <ArrowRight />
            </ButtonLink>
          </div>
        </aside>
      </div>

      <div className='mt-10 space-y-10'>
        <Panel eyebrow='Disponibile acum' title={`Anunțuri active în ${area.name}`}>
          <div className='grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]'>
            <div className='grid gap-5 sm:grid-cols-2'>
              {listings.map((view) => (
                <ListingCard
                  key={view.listing.id}
                  view={view}
                  active={view.listing.id === activeId}
                />
              ))}
            </div>
            <ListingsMap
              items={listings}
              activeId={activeId}
              onSelect={setActiveId}
              className='h-96 rounded-[18px] lg:sticky lg:top-24 lg:h-[34rem]'
            />
          </div>
        </Panel>

        <Panel eyebrow='Blocuri' title='Blocuri cu istoric în zonă'>
          <ul className='grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
            {buildings.map((building) => (
              <li key={building.id}>
                <Link
                  to={`/bloc/${building.slug}`}
                  className='group block overflow-hidden rounded-[18px] border border-line bg-white shadow-xs transition hover:shadow-card'
                >
                  <img
                    src={building.image}
                    alt=''
                    loading='lazy'
                    className='h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105'
                  />
                  <div className='p-4'>
                    <p className='font-bold group-hover:text-brand-700'>{building.name}</p>
                    <p className='text-sm text-muted'>
                      {building.address} · {building.yearBuilt}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
