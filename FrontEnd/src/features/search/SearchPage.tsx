import {
  BellPlus,
  Home,
  KeyRound,
  List,
  Map as MapIcon,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useSession } from '@/app/session'
import { useToast } from '@/app/toast'
import { ListingCard } from '@/components/listing/ListingCard'
import { ListingsMap, type Bounds } from '@/components/map/ListingsMap'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Field'
import { Breadcrumbs, EmptyState } from '@/components/ui/misc'
import { areas } from '@/data/areas'
import { getActiveListings } from '@/data/queries'
import { cn } from '@/lib/cn'
import { formatEuro, plural } from '@/lib/format'
import type { ListingType } from '@/types/domain'
import {
  advancedFilterCount,
  applyFilters,
  emptyFilters,
  parseFilters,
  sortOptions,
  toSearchParams,
  type Filters,
} from './filters'
import { FiltersDialog } from './FiltersDialog'

const priceSteps: Record<ListingType, number[]> = {
  rent: [350, 450, 550, 650, 800],
  sale: [60000, 80000, 100000, 130000, 180000],
}

const quickAmenities = ['Parcare', 'Ascensor', 'Mobilat', 'Animale acceptate']

const average = (values: number[]) =>
  Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
const cityRent = average(areas.map((area) => area.medianRent))
const citySalePerSqm = average(areas.map((area) => area.medianSalePerSqm))

export function RentSearchPage() {
  return <SearchPage type='rent' />
}

export function SaleSearchPage() {
  return <SearchPage type='sale' />
}

function SearchPage({ type }: { type: ListingType }) {
  const [params, setParams] = useSearchParams()
  const filters = parseFilters(params)
  const [bounds, setBounds] = useState<Bounds | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [view, setView] = useState<'list' | 'map'>('list')
  const [dialogOpen, setDialogOpen] = useState(false)

  const ofType = useMemo(
    () => getActiveListings().filter((item) => item.listing.type === type),
    [type],
  )
  const results = applyFilters(ofType, filters, bounds)
  const zone = areas.find((area) => area.slug === filters.zona)

  const update = (changes: Partial<Filters>) => {
    setParams(toSearchParams({ ...filters, ...changes }), { replace: true })
  }

  const label = type === 'rent' ? 'Apartamente de închiriat' : 'Apartamente de vânzare'
  const title = `${label} în Chișinău`

  return (
    <>
      <title>{`${title} · Locuința.md`}</title>

      <header className='container-page pt-6 pb-8'>
        <Breadcrumbs items={[{ label: 'Acasă', to: '/' }, { label }]} />
        <span className='mt-6 inline-flex items-center gap-1.5 rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-bold text-brand-800'>
          {type === 'rent' ? <KeyRound className='size-4' /> : <Home className='size-4' />}
          {type === 'rent' ? 'Chirie' : 'Vânzare'}
        </span>
        <div className='mt-3 flex flex-wrap items-end justify-between gap-6'>
          <div className='max-w-3xl'>
            <h1 className='text-4xl font-bold sm:text-6xl'>{title}</h1>
            <p className='mt-3 text-lg text-muted'>
              Fiecare anunț e legat de o locuință reală. Din el deschizi istoricul apartamentului și
              pagina blocului.
            </p>
          </div>
          <SaveSearchButton type={type} query={toSearchParams(filters).toString()} />
        </div>
      </header>

      <section aria-label='Filtre' className='border-y border-line'>
        <div className='container-page py-5'>
          <TypeSwitch type={type} params={params} />

          <div className='mt-4 grid overflow-hidden rounded-2xl border border-line-strong/70 bg-white shadow-xs md:grid-cols-[minmax(0,2.4fr)_repeat(3,minmax(0,1fr))_auto]'>
            <BarField label='Locație' icon>
              <input
                type='search'
                value={filters.q}
                onChange={(event) => update({ q: event.target.value })}
                placeholder='Adresă, stradă, sector sau complex'
                className='w-full bg-transparent text-sm font-semibold text-ink-strong outline-none placeholder:font-medium placeholder:text-muted'
              />
            </BarField>
            <BarField label='Preț'>
              <BarSelect
                value={filters.pretMax ?? ''}
                onChange={(value) => update({ pretMax: value ? Number(value) : null })}
              >
                <option value=''>Orice preț</option>
                {priceSteps[type].map((step) => (
                  <option key={step} value={step}>
                    până la {formatEuro(step)}
                  </option>
                ))}
              </BarSelect>
            </BarField>
            <BarField label='Camere'>
              <BarSelect
                value={filters.camere}
                onChange={(value) => update({ camere: value as Filters['camere'] })}
              >
                <option value=''>Oricâte</option>
                <option value='1'>1 cameră</option>
                <option value='2'>2 camere</option>
                <option value='3'>3+ camere</option>
              </BarSelect>
            </BarField>
            <BarField label='Sector'>
              <BarSelect
                value={filters.zona}
                onChange={(value) => update({ zona: value as Filters['zona'] })}
              >
                <option value=''>Toate sectoarele</option>
                {areas.map((area) => (
                  <option key={area.slug} value={area.slug}>
                    {area.name}
                  </option>
                ))}
              </BarSelect>
            </BarField>
            <div className='p-2'>
              <Button
                variant='dark'
                className='h-full min-h-11 w-full'
                onClick={() => setDialogOpen(true)}
              >
                <SlidersHorizontal /> Toate filtrele
                <span className='flex size-5 items-center justify-center rounded-full bg-white text-xs text-deep'>
                  {advancedFilterCount(filters)}
                </span>
              </Button>
            </div>
          </div>

          <div className='mt-4 flex flex-wrap items-center gap-2 text-sm'>
            <span className='mr-1 text-muted'>Filtre rapide</span>
            <QuickFilter
              active={filters.verificat}
              onClick={() => update({ verificat: !filters.verificat })}
            >
              Verificate
            </QuickFilter>
            {quickAmenities.map((amenity) => {
              const on = filters.dotari.includes(amenity)
              return (
                <QuickFilter
                  key={amenity}
                  active={on}
                  onClick={() =>
                    update({
                      dotari: on
                        ? filters.dotari.filter((item) => item !== amenity)
                        : [...filters.dotari, amenity],
                    })
                  }
                >
                  {amenity}
                </QuickFilter>
              )
            })}
          </div>
        </div>
      </section>

      <div className='container-page grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)]'>
        <section aria-label='Rezultate' className={cn(view === 'map' && 'hidden lg:block')}>
          <ActiveFilters
            filters={filters}
            bounds={bounds}
            onChange={update}
            onClearBounds={() => setBounds(null)}
          />

          <div className='flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4'>
            <div>
              <p className='text-lg font-bold text-ink-strong' aria-live='polite'>
                {plural(results.length, 'anunț activ', 'anunțuri active')}
              </p>
              <p className='text-sm text-muted'>pentru locuințe care corespund criteriilor tale</p>
            </div>
            <label className='flex items-center gap-2 text-sm text-muted'>
              Sortează după
              <Select
                value={filters.sort}
                onChange={(event) => update({ sort: event.target.value as Filters['sort'] })}
                className='h-10 w-44 font-semibold text-ink-strong'
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </label>
          </div>

          {results.length > 0 ? (
            <div className='mt-5 space-y-5'>
              {results.map((item) => (
                <ListingCard
                  key={item.listing.id}
                  view={item}
                  layout='row'
                  active={item.listing.id === activeId}
                  onHover={setHoveredId}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              className='mt-6'
              icon={SearchX}
              title='Niciun anunț nu corespunde filtrelor'
              text='Încearcă un preț mai mare, alt sector sau mai puține filtre.'
              action={
                <Button
                  variant='secondary'
                  onClick={() => {
                    setParams(new URLSearchParams(), { replace: true })
                    setBounds(null)
                  }}
                >
                  Șterge toate filtrele
                </Button>
              }
            />
          )}
        </section>

        <aside
          aria-label='Hartă'
          className={cn(
            'space-y-4 lg:sticky lg:top-24 lg:block lg:self-start',
            view === 'map' ? 'block' : 'hidden',
          )}
        >
          <div className='overflow-hidden rounded-[18px] border border-line bg-white shadow-card'>
            <div className='flex items-center justify-between border-b border-line px-4 py-3'>
              <p className='flex items-center gap-2 text-sm font-bold text-ink-strong'>
                <MapIcon className='size-4' aria-hidden /> Chișinău
              </p>
              <p className='text-xs text-muted'>Mută harta și caută în zonă</p>
            </div>
            <ListingsMap
              items={results}
              activeId={activeId ?? hoveredId}
              onSelect={setActiveId}
              onAreaSearch={setBounds}
              className='h-[calc(100dvh-17rem)] min-h-[420px]'
            />
            <p className='flex items-center gap-2 px-4 py-3 text-xs text-muted'>
              <span
                className={cn('size-2 rounded-full', type === 'rent' ? 'bg-rent' : 'bg-sale')}
              />
              {type === 'rent' ? 'Locuințe de închiriat' : 'Locuințe de vânzare'} · prețul apare pe
              fiecare pin
            </p>
          </div>
          <div className='rounded-[18px] border border-brand-200 bg-brand-50 p-4'>
            <p className='eyebrow'>Reper de piață</p>
            <p className='mt-1 font-bold text-ink-strong'>
              {type === 'rent'
                ? `${formatEuro(zone?.medianRent ?? cityRent)}/lună, chiria medie`
                : `${formatEuro(zone?.medianSalePerSqm ?? citySalePerSqm)}/m², prețul mediu`}{' '}
              în {zone?.name ?? 'Chișinău'}
            </p>
            <p className='text-xs text-muted'>Calculat din anunțurile active de pe platformă.</p>
          </div>
        </aside>
      </div>

      {/* Mobile list/map switch */}
      <div className='fixed inset-x-0 bottom-6 z-30 flex justify-center lg:hidden'>
        <Button
          variant='dark'
          className='rounded-full shadow-pop'
          onClick={() => setView(view === 'list' ? 'map' : 'list')}
        >
          {view === 'list' ? (
            <>
              <MapIcon /> Hartă
            </>
          ) : (
            <>
              <List /> Listă
            </>
          )}
        </Button>
      </div>

      <FiltersDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        filters={filters}
        type={type}
        countFor={(draft) => applyFilters(ofType, draft, bounds).length}
        onApply={(draft) => {
          update(draft)
          setDialogOpen(false)
        }}
      />
    </>
  )
}

/** One cell of the search bar: a small uppercase label above the control. */
function BarField({
  label,
  icon,
  children,
}: {
  label: string
  icon?: boolean
  children: ReactNode
}) {
  return (
    <label className='flex items-center gap-3 border-b border-line px-4 py-2.5 md:border-r md:border-b-0'>
      {icon && <Search className='size-5 shrink-0 text-brand-700' aria-hidden />}
      <span className='min-w-0 flex-1'>
        <span className='block text-[11px] font-bold tracking-wider text-muted uppercase'>
          {label}
        </span>
        {children}
      </span>
    </label>
  )
}

function BarSelect({
  value,
  onChange,
  children,
}: {
  value: string | number
  onChange: (value: string) => void
  children: ReactNode
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className='-ml-1 w-full cursor-pointer bg-transparent text-sm font-semibold text-ink-strong outline-none'
    >
      {children}
    </select>
  )
}

function QuickFilter({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type='button'
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3.5 py-1.5 font-semibold transition-colors',
        active
          ? 'border-brand-600 bg-brand-50 text-brand-800'
          : 'border-line-strong/70 bg-white text-ink-strong hover:border-brand-600',
      )}
    >
      {children}
    </button>
  )
}

/** Switches between rent and sale, keeping the location filters. */
function TypeSwitch({ type, params }: { type: ListingType; params: URLSearchParams }) {
  const keep = new URLSearchParams()
  for (const key of ['q', 'zona', 'camere']) {
    const value = params.get(key)
    if (value) keep.set(key, value)
  }
  const suffix = keep.size ? `?${keep}` : ''

  return (
    <nav
      aria-label='Tipul anunțului'
      className='inline-flex rounded-xl border border-line bg-white p-1 shadow-xs'
    >
      {(['rent', 'sale'] as const).map((option) => (
        <Link
          key={option}
          to={(option === 'rent' ? '/chirie' : '/cumpara') + suffix}
          aria-current={option === type ? 'page' : undefined}
          className={cn(
            'flex h-9 items-center gap-2 rounded-lg px-4 text-sm font-semibold',
            option === type ? 'bg-brand-50 text-brand-800' : 'text-muted hover:text-ink-strong',
          )}
        >
          {option === 'rent' ? <KeyRound className='size-4' /> : <Home className='size-4' />}
          {option === 'rent' ? 'Chirie' : 'Vânzare'}
        </Link>
      ))}
    </nav>
  )
}

function SaveSearchButton({ type, query }: { type: ListingType; query: string }) {
  const { user } = useSession()
  const toast = useToast()
  const navigate = useNavigate()

  const save = () => {
    if (!user) {
      const here = `${type === 'rent' ? '/chirie' : '/cumpara'}?${query}`
      navigate(`/autentificare?next=${encodeURIComponent(here)}`)
      return
    }
    // Backend: POST the search; here it is only confirmed.
    toast('Căutarea a fost salvată. Te anunțăm când apar anunțuri noi.')
  }

  return (
    <Button variant='secondary' size='lg' onClick={save}>
      <BellPlus /> Salvează căutarea
    </Button>
  )
}

function ActiveFilters({
  filters,
  bounds,
  onChange,
  onClearBounds,
}: {
  filters: Filters
  bounds: Bounds | null
  onChange: (changes: Partial<Filters>) => void
  onClearBounds: () => void
}) {
  const chips: Array<{ label: string; clear: () => void }> = []
  if (bounds) chips.push({ label: 'Zona selectată pe hartă', clear: onClearBounds })
  if (filters.q) chips.push({ label: `„${filters.q}”`, clear: () => onChange({ q: '' }) })
  if (filters.zona)
    chips.push({
      label: areas.find((area) => area.slug === filters.zona)?.name ?? filters.zona,
      clear: () => onChange({ zona: '' }),
    })
  if (filters.camere)
    chips.push({
      label: filters.camere === '3' ? '3+ camere' : `${filters.camere} cam.`,
      clear: () => onChange({ camere: '' }),
    })
  if (filters.pretMin !== null)
    chips.push({
      label: `de la ${formatEuro(filters.pretMin)}`,
      clear: () => onChange({ pretMin: null }),
    })
  if (filters.pretMax !== null)
    chips.push({
      label: `până la ${formatEuro(filters.pretMax)}`,
      clear: () => onChange({ pretMax: null }),
    })
  if (filters.suprafataMin !== null)
    chips.push({
      label: `min. ${filters.suprafataMin} m²`,
      clear: () => onChange({ suprafataMin: null }),
    })
  if (filters.anMin !== null)
    chips.push({ label: `bloc din ${filters.anMin}+`, clear: () => onChange({ anMin: null }) })
  if (filters.etaj)
    chips.push({
      label: filters.etaj === 'nu-parter' ? 'Fără parter' : 'Fără ultimul etaj',
      clear: () => onChange({ etaj: '' }),
    })
  if (filters.verificat)
    chips.push({ label: 'Doar verificate', clear: () => onChange({ verificat: false }) })
  for (const amenity of filters.dotari) {
    chips.push({
      label: amenity,
      clear: () => onChange({ dotari: filters.dotari.filter((item) => item !== amenity) }),
    })
  }
  if (chips.length === 0) return null

  return (
    <ul className='mb-4 flex flex-wrap items-center gap-2'>
      {chips.map((chip) => (
        <li key={chip.label}>
          <button
            type='button'
            onClick={chip.clear}
            className='flex items-center gap-1 rounded-full border border-line bg-canvas py-1 pr-2 pl-3 text-sm font-semibold text-ink-strong hover:border-brand-600'
            aria-label={`Elimină filtrul ${chip.label}`}
          >
            {chip.label} <X className='size-3.5' />
          </button>
        </li>
      ))}
      <li>
        <button
          type='button'
          onClick={() => {
            onChange({ ...emptyFilters, sort: filters.sort })
            onClearBounds()
          }}
          className='px-2 text-sm font-semibold text-muted underline-offset-2 hover:text-ink hover:underline'
        >
          Șterge tot
        </button>
      </li>
    </ul>
  )
}
