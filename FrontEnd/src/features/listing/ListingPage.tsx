import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  CircleDot,
  History,
  PaintRoller,
  PenLine,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { useSaved } from '@/app/saved'
import { BuildingSummary } from '@/components/listing/BuildingSummary'
import { HistoryTimeline } from '@/components/listing/HistoryTimeline'
import { CompareButton, FavoriteButton } from '@/components/listing/ListingActions'
import { ListingCard } from '@/components/listing/ListingCard'
import { PriceHistoryChart } from '@/components/listing/PriceHistoryChart'
import { ReviewCard, ReviewSummary } from '@/components/listing/Reviews'
import { ReportButton, ShareButton } from '@/components/listing/ShareAndReport'
import { PointMap } from '@/components/map/PointMap'
import { ButtonLink, buttonClasses } from '@/components/ui/Button'
import { CheckGroup, FactBox, Panel, Pill, StatTile, SummaryCard } from '@/components/ui/blocks'
import { SectionTitle } from '@/components/ui/misc'
import {
  averageRating,
  getBuildingReviews,
  getListingBySlug,
  getSimilarListings,
  getUnitReviews,
} from '@/data/queries'
import { NotFoundPage } from '@/features/info/StatusPages'
import { cn } from '@/lib/cn'
import {
  formatDate,
  formatEuro,
  formatPercent,
  formatPrice,
  formatRating,
  listingTypeLabel,
  percentChange,
  plural,
} from '@/lib/format'
import { ContactPanel } from './ContactPanel'
import { Gallery } from './Gallery'

const sections = [
  { id: 'prezentare', label: 'Prezentare' },
  { id: 'istoric', label: 'Istoric și preț' },
  { id: 'recenzii', label: 'Recenzii' },
  { id: 'bloc', label: 'Bloc' },
  { id: 'locatie', label: 'Zonă' },
]

export function ListingPage() {
  const { slug = '' } = useParams()
  const view = getListingBySlug(slug)
  if (!view || view.listing.status === 'draft') return <NotFoundPage />

  const { listing, unit, building, area } = view
  const unitReviews = getUnitReviews(unit.id)
  const rating = averageRating(unitReviews)
  const buildingReviewCount = getBuildingReviews(building.id).length - unitReviews.length
  const similar = getSimilarListings(view)
  const searchPath = listing.type === 'rent' ? '/chirie' : '/cumpara'
  const change = listing.previousPrice ? percentChange(listing.previousPrice, listing.price) : null
  const lastRenovation = unit.renovations.at(-1)

  return (
    <div className='pb-28 lg:pb-16'>
      <title>{`${listing.title}, ${building.address} · Locuința.md`}</title>
      <RememberView listingId={listing.id} />

      <div className='container-page'>
        <div className='flex flex-wrap items-center justify-between gap-3 py-5'>
          <nav aria-label='Unde te afli' className='flex flex-wrap items-center gap-2 text-sm'>
            <Link
              to={searchPath}
              className='flex items-center gap-1.5 font-semibold text-brand-700 hover:underline'
            >
              <ArrowLeft className='size-4' /> Înapoi la rezultate
            </Link>
            <span className='text-muted'>/</span>
            <Link to={`/zona/${area.slug}`} className='text-muted hover:text-ink'>
              {area.name}
            </Link>
            <span className='text-muted'>/</span>
            <span className='font-semibold text-ink-strong'>{building.address}</span>
          </nav>
          <div className='flex flex-wrap gap-2'>
            <FavoriteButton listingId={listing.id} variant='inline' />
            <CompareButton listingId={listing.id} variant='inline' />
            <ShareButton />
          </div>
        </div>

        <Gallery images={listing.images} title={listing.title} />

        <div className='mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start'>
          <SummaryCard>
            <div className='flex flex-wrap gap-2'>
              <Pill tone='brand'>{listingTypeLabel[listing.type]}</Pill>
              {listing.verified ? (
                <Pill tone='success'>
                  <ShieldCheck className='size-3.5' aria-hidden /> Verificat prin document
                </Pill>
              ) : (
                <Pill tone='warning'>Acte neverificate încă</Pill>
              )}
              {listing.status === 'pending' && <Pill tone='warning'>În verificare</Pill>}
            </div>
            <h1 className='mt-4 text-4xl font-bold sm:text-5xl'>{building.address}</h1>
            <p className='mt-2 text-muted'>
              {listing.title} · {area.name} · {building.name} ·{' '}
              <a href='#locatie' className='font-bold text-brand-700 hover:underline'>
                Vezi pe hartă
              </a>
            </p>

            <ul className='mt-6 grid gap-3 sm:grid-cols-2'>
              <StatTile
                icon={<CircleDot className='size-4 text-emerald-600' />}
                label='Status actual'
              >
                {listing.status === 'closed'
                  ? 'Închis'
                  : listing.rent
                    ? `Disponibil din ${formatDate(listing.rent.availableFrom)}`
                    : 'Disponibil acum'}
              </StatTile>
              <StatTile icon={<CalendarCheck className='size-4 text-brand-700' />} label='Publicat'>
                {formatDate(listing.publishedAt)}
              </StatTile>
              <StatTile
                icon={<PaintRoller className='size-4 text-brand-700' />}
                label='Ultima renovare'
              >
                {lastRenovation ? formatDate(lastRenovation.date) : 'Nicio renovare raportată'}
              </StatTile>
              <StatTile
                icon={<History className='size-4 text-brand-700' />}
                label='Istoricul locuinței'
              >
                {plural(unit.history.length, 'eveniment', 'evenimente')}
              </StatTile>
            </ul>

            <dl className='mt-4 grid overflow-hidden rounded-2xl border border-line bg-canvas sm:grid-cols-[1.4fr_1fr_1fr]'>
              <div className='p-5'>
                <dt className='text-sm font-semibold text-muted'>Preț actual</dt>
                <dd className='mt-2 font-display text-4xl font-bold tracking-tight text-ink-strong'>
                  {formatEuro(listing.price)}
                  {listing.type === 'rent' && (
                    <span className='text-base font-semibold text-muted'>/lună</span>
                  )}
                </dd>
              </div>
              <div className='border-t border-line p-5 sm:border-t-0 sm:border-l'>
                <dt className='text-sm font-semibold text-muted'>Preț anterior</dt>
                <dd className='mt-3 text-xl font-bold text-muted'>
                  {listing.previousPrice ? (
                    <s>{formatPrice(listing.previousPrice, listing.type)}</s>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className='border-t border-line p-5 sm:border-t-0 sm:border-l'>
                <dt className='text-sm font-semibold text-muted'>Evoluție</dt>
                <dd
                  className={cn(
                    'mt-3 flex items-center gap-1.5 text-xl font-bold',
                    change === null
                      ? 'text-muted'
                      : change > 0
                        ? 'text-emerald-700'
                        : 'text-red-700',
                  )}
                >
                  {change === null ? (
                    'Primul preț'
                  ) : (
                    <>
                      {change > 0 ? (
                        <TrendingUp className='size-5' />
                      ) : (
                        <TrendingDown className='size-5' />
                      )}
                      {formatPercent(change)}
                    </>
                  )}
                </dd>
              </div>
            </dl>

            <dl className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3'>
              <FactBox label='Camere' value={unit.rooms} />
              <FactBox label='Suprafață' value={`${unit.area} m²`} />
              <FactBox label='Etaj' value={`${unit.floor} din ${building.floors}`} />
              <FactBox label='An construcție' value={building.yearBuilt} />
              <FactBox
                label='Nota locuinței'
                value={rating ? `★ ${formatRating(rating)}` : '—'}
                hint={plural(unitReviews.length, 'recenzie', 'recenzii')}
              />
              <FactBox label='Vizualizări' value={listing.views} hint={`Cod ${listing.id}`} />
            </dl>
          </SummaryCard>

          <aside className='hidden lg:sticky lg:top-24 lg:block'>
            <ContactPanel view={view} />
          </aside>
        </div>
      </div>

      <nav
        aria-label='Secțiuni'
        className='sticky top-[72px] z-20 mt-10 border-y border-line bg-white/95 backdrop-blur'
      >
        <ul className='container-page flex gap-1 overflow-x-auto'>
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className='block border-b-2 border-transparent px-3 py-3.5 text-sm font-semibold whitespace-nowrap text-muted hover:border-brand-600 hover:text-ink-strong'
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className='container-page mt-10 space-y-10'>
        <Panel id='prezentare' eyebrow='Prezentare' title='Descriere și facilități'>
          <p className='max-w-4xl text-lg leading-relaxed text-ink/85'>{listing.description}</p>
          <div className='mt-8 grid gap-4 md:grid-cols-3'>
            <CheckGroup title='Dotări' items={listing.features} />
            <CheckGroup
              title='Clădire'
              items={[
                building.structure,
                building.elevators
                  ? plural(building.elevators, 'ascensor', 'ascensoare')
                  : 'Fără ascensor',
                building.heating,
                building.parking,
              ]}
            />
            <CheckGroup
              title={listing.rent ? 'Condiții' : 'Preț'}
              items={
                listing.rent
                  ? [
                      `Garanție ${formatEuro(listing.rent.deposit)}`,
                      listing.rent.commission
                        ? `Comision ${formatEuro(listing.rent.commission)}`
                        : 'Fără comision',
                      listing.rent.petsAllowed ? 'Animale acceptate' : 'Fără animale',
                      `Disponibil din ${formatDate(listing.rent.availableFrom)}`,
                    ]
                  : [
                      `${formatEuro(Math.round(listing.price / unit.area))}/m²`,
                      `Media în ${area.name}: ${formatEuro(area.medianSalePerSqm)}/m²`,
                      listing.verified ? 'Act de proprietate verificat' : 'Act încă neverificat',
                    ]
              }
            />
          </div>
        </Panel>

        <section id='istoric' className='scroll-mt-36'>
          <div className='flex items-center gap-4 rounded-t-[22px] bg-deep px-6 py-5 text-white sm:px-8'>
            <span className='flex size-10 items-center justify-center rounded-full border border-white/25 text-sm font-bold'>
              02
            </span>
            <div className='flex-1'>
              <h2 className='text-xl font-bold text-white'>Istoric și preț</h2>
              <p className='text-sm text-white/70'>
                Ce se știe despre apartament din toate anunțurile și contractele lui, nu doar din
                acesta.
              </p>
            </div>
            <History className='size-5 text-brand-200' aria-hidden />
          </div>
          <div className='grid gap-8 rounded-b-[22px] border border-t-0 border-line bg-white p-6 shadow-card sm:p-8 lg:grid-cols-2'>
            <div>
              <p className='mb-2 text-sm font-bold text-ink-strong'>
                {listing.type === 'rent' ? 'Chiria' : 'Prețul de vânzare'} de-a lungul timpului
              </p>
              <PriceHistoryChart history={unit.history} type={listing.type} />
            </div>
            <div>
              <HistoryTimeline history={unit.history} limit={4} />
              <ButtonLink to={`/locuinta/${unit.id}`} variant='secondary' className='mt-6'>
                Raportul complet al locuinței <ArrowRight />
              </ButtonLink>
            </div>
          </div>
        </section>

        <Panel
          id='recenzii'
          eyebrow='Recenzii'
          title='Cum a fost să locuiești aici'
          action={
            <ButtonLink to={`/recenzie/noua?locuinta=${unit.id}`} variant='secondary' size='sm'>
              <PenLine /> Ai locuit aici?
            </ButtonLink>
          }
        >
          {unitReviews.length > 0 ? (
            <>
              <ReviewSummary reviews={unitReviews} />
              <div className='mt-2'>
                {unitReviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            </>
          ) : (
            <p className='rounded-xl bg-canvas p-4 text-sm text-muted'>
              Nu există încă recenzii pentru acest apartament.
            </p>
          )}
          {buildingReviewCount > 0 && (
            <Link
              to={`/bloc/${building.slug}#recenzii`}
              className='mt-3 inline-block text-sm font-bold text-brand-700 hover:underline'
            >
              Încă {plural(buildingReviewCount, 'recenzie', 'recenzii')} despre bloc →
            </Link>
          )}
        </Panel>

        <Panel id='bloc' eyebrow='Bloc' title={building.name}>
          <BuildingSummary building={building} />
        </Panel>

        <Panel
          id='locatie'
          eyebrow='Zonă'
          title={area.name}
          action={
            <Link
              to={`/zona/${area.slug}`}
              className='text-sm font-bold text-brand-700 hover:underline'
            >
              Despre {area.name} →
            </Link>
          }
        >
          <PointMap coordinates={building.coordinates} label={building.address} className='h-80' />
          <p className='mt-3 text-sm text-muted'>{area.summary}</p>
        </Panel>

        <ReportButton subject={`${listing.title}, ${building.address}`} />

        {/* On phones the contact panel comes after the content; the bar keeps the main action in reach. */}
        <div className='scroll-mt-24 lg:hidden' id='contact'>
          <ContactPanel view={view} />
        </div>

        {similar.length > 0 && (
          <section>
            <SectionTitle eyebrow='Alte opțiuni' title='Anunțuri asemănătoare' />
            <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
              {similar.map((item) => (
                <ListingCard key={item.listing.id} view={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      <div className='fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-white px-4 py-3 lg:hidden'>
        <p className='text-lg font-bold'>{formatPrice(listing.price, listing.type)}</p>
        <a href='#contact' className={buttonClasses()}>
          Contactează
        </a>
      </div>
    </div>
  )
}

/** Adds the listing to "Văzute recent" in the account. */
function RememberView({ listingId }: { listingId: string }) {
  const { addRecent } = useSaved()
  // Run once per listing; addRecent changes after every save.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => addRecent(listingId), [listingId])
  return null
}
