import { ArrowLeft, Eye, Flag, HandCoins, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AccountHeader } from '@/app/layouts/AccountLayout'
import { useSaved } from '@/app/saved'
import { useToast } from '@/app/toast'
import { ListingCard } from '@/components/listing/ListingCard'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Field'
import { Card, EmptyState } from '@/components/ui/misc'
import { offers as allOffers, reports as allReports, savedSearches } from '@/data/account'
import { areas } from '@/data/areas'
import { getActiveListings, getListingById } from '@/data/queries'
import { NotFoundPage } from '@/features/info/StatusPages'
import { applyFilters, parseFilters, type Filters } from '@/features/search/filters'
import { formatDate, formatEuro, listingTypeLabel, plural } from '@/lib/format'
import type { ListingView, ReportStatus } from '@/types/domain'
import { ListingLine, offerStatus, useCurrentUser } from './shared'

// Backend: ofertele, raportările și căutările vin din datele demo; schimbările sunt doar locale.

/* ---------- Offers sent ---------- */

export function MyOffersPage() {
  const user = useCurrentUser()
  const toast = useToast()
  const [items, setItems] = useState(() => allOffers.filter((offer) => offer.buyerId === user.id))

  return (
    <>
      <AccountHeader
        title='Ofertele mele'
        text='Ofertele de preț trimise pentru apartamentele de vânzare și răspunsul primit.'
      />
      {items.length === 0 ? (
        <EmptyState
          icon={HandCoins}
          title='Nu ai trimis nicio ofertă'
          text='Pe pagina unui apartament de vânzare, apasă „Fă o ofertă”.'
          action={<ButtonLink to='/cumpara'>Vezi apartamentele de vânzare</ButtonLink>}
        />
      ) : (
        <ul className='space-y-3'>
          {items.map((offer) => {
            const listing = getListingById(offer.listingId)?.listing
            const diff = listing ? Math.round((1 - offer.amount / listing.price) * 100) : 0
            return (
              <li key={offer.id}>
                <Card className='flex flex-wrap items-center gap-4 p-4'>
                  <div className='min-w-0 flex-1'>
                    <ListingLine listingId={offer.listingId} />
                  </div>
                  <div className='text-right'>
                    <p className='font-bold text-ink-strong'>{formatEuro(offer.amount)}</p>
                    <p className='text-xs text-muted'>
                      {diff > 0 ? `cu ${diff}% sub preț · ` : ''}
                      {formatDate(offer.createdAt)}
                    </p>
                  </div>
                  <Badge tone={offerStatus[offer.status].tone}>
                    {offerStatus[offer.status].label}
                  </Badge>
                  {offer.status === 'pending' && (
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        // Backend: retrage oferta și anunță proprietarul.
                        setItems(items.filter((other) => other.id !== offer.id))
                        toast('Oferta a fost retrasă')
                      }}
                    >
                      Retrage
                    </Button>
                  )}
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

/* ---------- Recently viewed ---------- */

export function RecentPage() {
  const { recent, clearRecent } = useSaved()
  const views = recent
    .map((id) => getListingById(id))
    .filter((view): view is ListingView => Boolean(view && view.listing.status === 'active'))

  return (
    <>
      <AccountHeader
        title='Văzute recent'
        text='Ultimele anunțuri deschise pe acest dispozitiv, ca să revii ușor la ele.'
        action={
          views.length > 0 && (
            <Button variant='secondary' size='sm' onClick={clearRecent}>
              <Trash2 /> Șterge lista
            </Button>
          )
        }
      />
      {views.length === 0 ? (
        <EmptyState
          icon={Eye}
          title='Nu ai deschis încă niciun anunț'
          text='Anunțurile pe care le deschizi apar aici automat.'
          action={<ButtonLink to='/chirie'>Caută o locuință</ButtonLink>}
        />
      ) : (
        <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-3'>
          {views.map((view) => (
            <ListingCard key={view.listing.id} view={view} />
          ))}
        </div>
      )}
    </>
  )
}

/* ---------- One saved search ---------- */

const etajLabel = { 'nu-parter': 'Fără parter', 'nu-ultimul': 'Fără ultimul etaj' }

/** The criteria of a search, as short readable labels. */
function criteria(filters: Filters): string[] {
  const zone = areas.find((area) => area.slug === filters.zona)
  return [
    filters.q && `„${filters.q}”`,
    zone?.name,
    filters.camere && `${filters.camere}${filters.camere === '3' ? '+' : ''} camere`,
    filters.pretMin !== null && `de la ${formatEuro(filters.pretMin)}`,
    filters.pretMax !== null && `până la ${formatEuro(filters.pretMax)}`,
    filters.suprafataMin !== null && `de la ${filters.suprafataMin} m²`,
    filters.anMin !== null && `construit după ${filters.anMin}`,
    filters.etaj && etajLabel[filters.etaj],
    ...filters.dotari,
    filters.verificat && 'Doar verificate',
  ].filter((item): item is string => Boolean(item))
}

export function SavedSearchPage() {
  const user = useCurrentUser()
  const { id } = useParams()
  const search = savedSearches.find((item) => item.id === id && item.userId === user.id)
  const [alerts, setAlerts] = useState(search?.alerts ?? false)
  if (!search) return <NotFoundPage />

  const filters = parseFilters(new URLSearchParams(search.query))
  const results = applyFilters(
    getActiveListings().filter((view) => view.listing.type === search.type),
    filters,
    null,
  )
  const isNew = (view: ListingView) => view.listing.publishedAt > search.createdAt
  const fresh = results.filter(isNew)
  const searchPath = `/${search.type === 'rent' ? 'chirie' : 'cumpara'}?${search.query}`

  return (
    <>
      <Link
        to='/cont/cautari'
        className='mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline'
      >
        <ArrowLeft className='size-4' /> Toate căutările
      </Link>
      <AccountHeader
        title={search.name}
        text={`${listingTypeLabel[search.type]} · salvată pe ${formatDate(search.createdAt)}`}
        action={
          <ButtonLink to={searchPath} variant='secondary' size='sm'>
            <Search /> Modifică filtrele
          </ButtonLink>
        }
      />

      <Card className='mb-6 flex flex-wrap items-center justify-between gap-4 p-5'>
        <ul className='flex flex-wrap gap-2'>
          {criteria(filters).map((item) => (
            <li
              key={item}
              className='rounded-full bg-canvas-2 px-3 py-1 text-sm font-semibold text-ink'
            >
              {item}
            </li>
          ))}
        </ul>
        <Toggle
          label='Alerte pe email'
          checked={alerts}
          // Backend: salvează preferința pentru alerte.
          onChange={(event) => setAlerts(event.target.checked)}
        />
      </Card>

      <h2 className='mb-4 text-xl font-bold'>
        {plural(results.length, 'anunț se potrivește', 'anunțuri se potrivesc')}
        {fresh.length > 0 && (
          <span className='ml-2 text-base font-semibold text-brand-700'>
            · {plural(fresh.length, 'nou', 'noi')} de la salvare
          </span>
        )}
      </h2>
      {results.length === 0 ? (
        <EmptyState
          icon={Search}
          title='Niciun anunț acum'
          text='Îți scriem pe email imediat ce apare unul.'
        />
      ) : (
        <div className='grid gap-5 sm:grid-cols-2 xl:grid-cols-3'>
          {[...fresh, ...results.filter((view) => !isNew(view))].map((view) => (
            <ListingCard key={view.listing.id} view={view} />
          ))}
        </div>
      )}
    </>
  )
}

/* ---------- Reports ---------- */

const reportStatus: Record<ReportStatus, { label: string; tone: BadgeTone }> = {
  open: { label: 'În verificare', tone: 'warning' },
  resolved: { label: 'Rezolvată', tone: 'success' },
  rejected: { label: 'Respinsă', tone: 'neutral' },
}

export function ReportsPage() {
  const user = useCurrentUser()
  const items = allReports.filter((report) => report.userId === user.id)

  return (
    <>
      <AccountHeader
        title='Raportările mele'
        text='Problemele trimise moderatorilor și ce s-a decis. Nimeni altcineva nu le vede.'
      />
      {items.length === 0 ? (
        <EmptyState
          icon={Flag}
          title='Nu ai raportat nimic'
          text='Dacă vezi un anunț greșit, apasă „Raportează o problemă” pe pagina lui.'
        />
      ) : (
        <ul className='space-y-3'>
          {items.map((report) => (
            <li key={report.id}>
              <Card className='p-4'>
                <div className='flex flex-wrap items-start justify-between gap-3'>
                  <ListingLine listingId={report.listingId} />
                  <Badge tone={reportStatus[report.status].tone}>
                    {reportStatus[report.status].label}
                  </Badge>
                </div>
                <p className='mt-3 text-sm'>
                  <span className='font-semibold'>{report.reason}.</span> {report.details}
                </p>
                <p className='mt-1 text-xs text-muted'>Trimisă pe {formatDate(report.createdAt)}</p>
                {report.answer && (
                  <p className='mt-3 rounded-xl bg-canvas p-3 text-sm'>
                    <span className='block text-xs font-semibold text-brand-800'>
                      Răspunsul moderatorilor
                    </span>
                    {report.answer}
                  </p>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
