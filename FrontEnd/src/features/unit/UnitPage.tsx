import {
  ArrowRight,
  FilePlus2,
  History,
  KeyRound,
  MessageSquareText,
  PaintRoller,
  PenLine,
  Tag,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useToast } from '@/app/toast'
import { BeforeAfter } from '@/components/listing/BeforeAfter'
import { BuildingSummary } from '@/components/listing/BuildingSummary'
import { HistoryTimeline } from '@/components/listing/HistoryTimeline'
import { PriceHistoryChart, pricePoints } from '@/components/listing/PriceHistoryChart'
import { ReviewCard, ReviewSummary } from '@/components/listing/Reviews'
import { ReportButton } from '@/components/listing/ShareAndReport'
import { SourceBadge, SourceLegend } from '@/components/listing/SourceBadge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { FactBox, Panel, Pill, StatTile, SummaryCard } from '@/components/ui/blocks'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Segmented } from '@/components/ui/Segmented'
import { Breadcrumbs } from '@/components/ui/misc'
import {
  averageRating,
  getActiveListingForUnit,
  getArea,
  getBuilding,
  getUnit,
  getUnitReviews,
} from '@/data/queries'
import { NotFoundPage } from '@/features/info/StatusPages'
import {
  formatDate,
  formatEuro,
  formatPrice,
  formatRating,
  plural,
  unitAddress,
} from '@/lib/format'
import type { ListingType, Unit } from '@/types/domain'

/** The full report of one apartment, independent of any listing. */
export function UnitPage() {
  const { unitId = '' } = useParams()
  const unit = getUnit(unitId)
  const building = unit && getBuilding(unit.buildingId)
  const area = building && getArea(building.district)
  if (!unit || !building || !area) return <NotFoundPage />

  const address = unitAddress(building.address, unit.apartment)
  const activeListing = getActiveListingForUnit(unit.id)
  const reviews = getUnitReviews(unit.id)
  const rating = averageRating(reviews)
  const hasRent = pricePoints(unit.history, 'rent').length > 1
  const hasSale = pricePoints(unit.history, 'sale').length > 1
  const rentPeriods = unit.history.filter((event) => event.kind === 'rent-contract').length

  return (
    <div className='container-page pt-6 pb-16'>
      <title>{`Raportul locuinței ${address} · Locuința.md`}</title>
      <Breadcrumbs
        items={[
          { label: 'Verifică o locuință', to: '/verifica' },
          { label: building.name, to: `/bloc/${building.slug}` },
          { label: `Ap. ${unit.apartment}` },
        ]}
      />

      <div className='mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start'>
        <SummaryCard>
          <div className='flex flex-wrap gap-2'>
            <Pill tone='brand'>
              <History /> Raportul locuinței
            </Pill>
            {activeListing ? (
              <Pill tone='success'>
                <Tag /> Are anunț activ
              </Pill>
            ) : (
              <Pill tone='neutral'>Fără anunț acum</Pill>
            )}
          </div>
          <h1 className='mt-4 text-4xl font-bold sm:text-5xl'>{address}</h1>
          <p className='mt-2 text-muted'>
            {building.name} ·{' '}
            <Link to={`/zona/${area.slug}`} className='font-bold text-brand-700 hover:underline'>
              {area.name}
            </Link>
          </p>

          <ul className='mt-6 grid gap-3 sm:grid-cols-2'>
            <StatTile icon={<History />} label='Evenimente cunoscute'>
              {plural(unit.history.length, 'eveniment', 'evenimente')}
            </StatTile>
            <StatTile icon={<KeyRound />} label='Perioade de chirie'>
              {rentPeriods || 'Niciuna cunoscută'}
            </StatTile>
            <StatTile icon={<PaintRoller />} label='Renovări'>
              {unit.renovations.length || 'Niciuna raportată'}
            </StatTile>
            <StatTile icon={<MessageSquareText />} label='Recenzii'>
              {rating
                ? `★ ${formatRating(rating)} · ${plural(reviews.length, 'recenzie', 'recenzii')}`
                : 'Niciuna încă'}
            </StatTile>
          </ul>

          <dl className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4'>
            <FactBox label='Camere' value={unit.rooms} />
            <FactBox label='Suprafață' value={`${unit.area} m²`} />
            <FactBox label='Etaj' value={`${unit.floor} din ${building.floors}`} />
            <FactBox label='Proprietari cunoscuți' value={unit.ownership.length} />
          </dl>

          {activeListing && (
            <div className='mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50 p-4'>
              <p>
                Anunț activ acum:{' '}
                <strong>
                  {formatPrice(activeListing.listing.price, activeListing.listing.type)}
                </strong>
              </p>
              <ButtonLink to={`/anunt/${activeListing.listing.slug}`} variant='dark' size='sm'>
                Vezi anunțul <ArrowRight />
              </ButtonLink>
            </div>
          )}
        </SummaryCard>

        <aside className='space-y-6 lg:sticky lg:top-24'>
          <div className='relative overflow-hidden rounded-[22px] border border-line bg-white p-6 shadow-pop'>
            <span
              className='absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-600 via-sky-400 to-accent'
              aria-hidden
            />
            <h2 className='text-lg font-bold'>Știi ceva ce lipsește?</h2>
            <p className='mt-1 text-sm text-muted'>
              Un preț, un contract, o renovare sau o problemă. Moderatorii verifică fiecare
              informație.
            </p>
            <ContributeButton address={address} />
            <div className='mt-4'>
              <ReportButton subject={address} />
            </div>
          </div>
          <div className='rounded-[22px] border border-line bg-white p-6 shadow-xs'>
            <h2 className='mb-4 font-bold'>Cum citești sursele</h2>
            <SourceLegend />
          </div>
        </aside>
      </div>

      <div className='mt-10 space-y-10'>
        {(hasRent || hasSale) && <PriceSection unit={unit} hasRent={hasRent} hasSale={hasSale} />}

        <Panel
          eyebrow='Istoric'
          title='Tot ce s-a întâmplat cu locuința'
          text='Fiecare eveniment are sursa lui. Treci cu mouse-ul peste etichetă pentru detalii.'
        >
          <HistoryTimeline history={unit.history} />
        </Panel>

        <div className='grid gap-10 lg:grid-cols-2'>
          <Panel
            eyebrow='Proprietate'
            title='Proprietari'
            text='Nu publicăm numele, doar perioadele și cum au fost confirmate.'
          >
            <ul className='space-y-3'>
              {unit.ownership.map((period) => (
                <li
                  key={period.from}
                  className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-4'
                >
                  <div>
                    <p className='font-bold'>{period.label}</p>
                    <p className='text-sm text-muted'>
                      {period.from} – {period.to ?? 'prezent'}
                    </p>
                  </div>
                  <SourceBadge source={period.source} />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel eyebrow='Lucrări' title='Renovări'>
            {unit.renovations.length > 0 ? (
              <ul className='space-y-3'>
                {unit.renovations.map((renovation) => (
                  <li
                    key={renovation.date}
                    className='rounded-2xl border border-line bg-canvas p-4'
                  >
                    <div className='flex flex-wrap items-center justify-between gap-3'>
                      <p className='font-bold'>
                        {formatDate(renovation.date)} · {formatEuro(renovation.cost)}
                      </p>
                      <SourceBadge source={renovation.source} />
                    </div>
                    <p className='mt-1 text-sm text-muted'>{renovation.works.join(' · ')}</p>
                    {/* Backend: fotografiile vin din încărcările proprietarului, după verificare. */}
                    {renovation.photos && (
                      <div className='mt-3'>
                        <BeforeAfter {...renovation.photos} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className='rounded-2xl bg-canvas p-4 text-sm text-muted'>
                Nu a fost raportată nicio renovare.
              </p>
            )}
          </Panel>
        </div>

        <Panel
          id='recenzii'
          eyebrow='Recenzii'
          title='Cum a fost să locuiești aici'
          action={
            <ButtonLink to={`/recenzie/noua?locuinta=${unit.id}`} variant='secondary' size='sm'>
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
              Nu există încă recenzii pentru această locuință.
            </p>
          )}
        </Panel>

        <Panel eyebrow='Bloc' title={building.name}>
          <BuildingSummary building={building} />
        </Panel>
      </div>
    </div>
  )
}

function PriceSection({
  unit,
  hasRent,
  hasSale,
}: {
  unit: Unit
  hasRent: boolean
  hasSale: boolean
}) {
  const [type, setType] = useState<ListingType>(hasRent ? 'rent' : 'sale')
  return (
    <Panel
      eyebrow='Preț'
      title='Evoluția prețului'
      action={
        hasRent &&
        hasSale && (
          <Segmented
            label='Tipul prețului'
            value={type}
            onChange={setType}
            options={[
              { value: 'rent', label: 'Chirie' },
              { value: 'sale', label: 'Vânzare' },
            ]}
          />
        )
      }
    >
      <div className='max-w-3xl'>
        <PriceHistoryChart history={unit.history} type={type} />
      </div>
    </Panel>
  )
}

/** "Add information" form. Replaces the separate contribution page of the old version. */
function ContributeButton({ address }: { address: string }) {
  const [open, setOpen] = useState(false)
  const toast = useToast()

  return (
    <>
      <Button block className='mt-5' onClick={() => setOpen(true)}>
        <FilePlus2 /> Adaugă o informație
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title='Adaugă o informație'
        description={address}
      >
        <form
          className='space-y-4'
          onSubmit={(event) => {
            event.preventDefault()
            // Backend: trimite informația și documentul spre moderare.
            setOpen(false)
            toast('Informația a fost trimisă spre verificare')
          }}
        >
          <div className='grid grid-cols-2 gap-3'>
            <Field label='Tipul informației'>
              <Select required>
                <option>Contract de închiriere</option>
                <option>Vânzare</option>
                <option>Renovare</option>
                <option>Problemă în locuință</option>
              </Select>
            </Field>
            <Field label='Luna'>
              <Input type='month' required />
            </Field>
          </div>
          <Field label='Preț sau cost (€, opțional)'>
            <Input type='number' min={0} inputMode='numeric' />
          </Field>
          <Field label='Detalii'>
            <Textarea required minLength={10} />
          </Field>
          <Field
            label='Document (opțional)'
            hint='Contract, factură sau act. Datele personale se ascund înainte de publicare.'
          >
            <Input type='file' accept='.pdf,image/*' className='pt-2' />
          </Field>
          <Button type='submit' block>
            Trimite spre verificare
          </Button>
        </form>
      </Modal>
    </>
  )
}
