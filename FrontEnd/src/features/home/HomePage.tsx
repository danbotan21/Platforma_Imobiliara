import {
  ArrowRight,
  Building2,
  Check,
  FileText,
  History,
  Home,
  KeyRound,
  Map as MapIcon,
  Plus,
  Search,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { HistoryTimeline } from '@/components/listing/HistoryTimeline'
import { ListingCard } from '@/components/listing/ListingCard'
import { Button, ButtonLink } from '@/components/ui/Button'
import { SectionTitle } from '@/components/ui/misc'
import { areas } from '@/data/areas'
import {
  averageRating,
  getActiveListingForUnit,
  getActiveListings,
  getUnit,
  getUnitReviews,
} from '@/data/queries'
import { cn } from '@/lib/cn'
import { formatEuro, formatPrice, formatRating, listingTypeLabel } from '@/lib/format'
import type { ListingType } from '@/types/domain'

/** The home used as the example in the hero and in the concept section. */
const EXAMPLE_UNIT = 'U-0147'

export function HomePage() {
  const latest = getActiveListings().slice(0, 6)

  return (
    <>
      <title>Locuința.md — apartamente cu istoric verificabil în Chișinău</title>
      <Hero />
      <Paths />

      <section className='container-page py-20'>
        <SectionTitle
          eyebrow='Anunțuri active acum'
          title='Locuințe pe care le poți închiria sau cumpăra.'
          text='Fiecare card este o locuință anume, cu istoricul ei, nu un bloc întreg.'
          size='lg'
          action={
            <Link
              to='/chirie'
              className='flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline'
            >
              Vezi toate anunțurile <ArrowRight className='size-4' />
            </Link>
          }
        />
        <div className='grid gap-6 sm:grid-cols-2 lg:grid-cols-3'>
          {latest.map((view) => (
            <ListingCard key={view.listing.id} view={view} />
          ))}
        </div>
      </section>

      <Concept />

      <section className='container-page py-20'>
        <SectionTitle
          eyebrow='Zone'
          title='Explorează pe sectoare'
          text='Prețuri medii din anunțurile active.'
          size='lg'
        />
        <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-5'>
          {areas.map((area) => (
            <Link
              key={area.slug}
              to={`/zona/${area.slug}`}
              className='group overflow-hidden rounded-[18px] border border-line bg-white shadow-xs transition hover:shadow-card'
            >
              <img
                src={area.image}
                alt=''
                loading='lazy'
                className='h-36 w-full object-cover transition-transform duration-500 group-hover:scale-105'
              />
              <div className='p-4'>
                <h3 className='text-lg font-bold'>{area.name}</h3>
                <p className='mt-1 text-sm text-muted'>{area.summary}</p>
                <dl className='mt-4 space-y-1.5 border-t border-line pt-3 text-sm'>
                  <div className='flex justify-between'>
                    <dt className='text-muted'>Chirie medie</dt>
                    <dd className='font-bold text-ink-strong'>{formatEuro(area.medianRent)}</dd>
                  </div>
                  <div className='flex justify-between'>
                    <dt className='text-muted'>Vânzare</dt>
                    <dd className='font-bold text-ink-strong'>
                      {formatEuro(area.medianSalePerSqm)}/m²
                    </dd>
                  </div>
                </dl>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className='container-page pb-20'>
        <div className='grid items-center gap-10 rounded-[28px] bg-deep p-8 text-white sm:p-12 lg:grid-cols-[1.2fr_1fr]'>
          <div>
            <p className='eyebrow text-brand-200'>Pentru proprietari și agenți</p>
            <h2 className='mt-2 text-3xl font-bold text-white sm:text-4xl'>
              Ai un apartament de închiriat sau de vânzare?
            </h2>
            <p className='mt-3 max-w-lg text-white/75'>
              Publicarea durează cam 5 minute. Dacă încarci actul de proprietate, anunțul primește
              insigna „Acte verificate”, iar oamenii au mai multă încredere să te contacteze.
            </p>
            <ButtonLink to='/publica' size='lg' className='mt-7'>
              <Plus /> Publică un anunț gratuit
            </ButtonLink>
          </div>
          <ul className='space-y-3 text-sm'>
            {[
              'Primești cererile de vizionare direct în cont',
              'Vezi câte persoane au deschis anunțul',
              'Răspunzi la recenzii și corectezi informațiile greșite',
            ].map((text) => (
              <li
                key={text}
                className='flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5'
              >
                <Check className='size-4 shrink-0 text-brand-300' aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

function Hero() {
  const [type, setType] = useState<ListingType>('rent')
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const base = type === 'rent' ? '/chirie' : '/cumpara'
    navigate(query.trim() ? `${base}?q=${encodeURIComponent(query.trim())}` : base)
  }

  return (
    <section className='relative overflow-hidden border-b border-line bg-linear-to-br from-canvas via-white to-brand-50/60'>
      <div className='container-page grid items-center gap-14 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20'>
        <div>
          <p className='inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold text-ink-strong shadow-xs'>
            <Home className='size-4 text-brand-700' aria-hidden /> Locuințe disponibile în Chișinău
          </p>
          <h1 className='mt-6 text-5xl leading-[1.02] font-bold tracking-[-0.045em] sm:text-7xl'>
            Găsește locuința în care vrei să <span className='text-brand-700'>te muți.</span>
          </h1>
          <p className='mt-6 max-w-xl text-lg leading-relaxed text-muted'>
            Anunțuri de închiriere și vânzare, împreună cu ce s-a întâmplat cu fiecare apartament:
            prețuri vechi, renovări, recenziile foștilor chiriași și problemele blocului.
          </p>

          <form
            onSubmit={submit}
            className='mt-8 max-w-xl rounded-[20px] border border-line bg-white p-2 shadow-card'
          >
            <div className='flex gap-1 p-1' role='group' aria-label='Ce cauți'>
              {(['rent', 'sale'] as const).map((option) => (
                <button
                  key={option}
                  type='button'
                  aria-pressed={type === option}
                  onClick={() => setType(option)}
                  className={cn(
                    'flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-bold',
                    type === option ? 'bg-brand-50 text-brand-800' : 'text-muted hover:text-ink',
                  )}
                >
                  {option === 'rent' ? (
                    <KeyRound className='size-4' />
                  ) : (
                    <Home className='size-4' />
                  )}
                  {option === 'rent' ? 'Vreau să închiriez' : 'Vreau să cumpăr'}
                </button>
              ))}
            </div>
            <div className='mt-1 flex flex-col gap-2 rounded-2xl border border-line p-2 sm:flex-row sm:items-center'>
              <label className='flex flex-1 items-center gap-3 px-2'>
                <Search className='size-5 shrink-0 text-muted' aria-hidden />
                <span className='flex-1'>
                  <span className='block text-xs font-bold text-ink-strong'>
                    Unde vrei să locuiești?
                  </span>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder='Sector, stradă sau complex rezidențial'
                    className='w-full bg-transparent text-sm outline-none placeholder:text-muted'
                  />
                </span>
              </label>
              <Button type='submit' size='lg'>
                Vezi anunțurile <ArrowRight />
              </Button>
            </div>
            <div className='flex flex-wrap gap-x-6 gap-y-2 px-3 pt-3 pb-1.5 text-sm font-semibold text-ink-strong'>
              <Link to='/verifica' className='flex items-center gap-2 hover:text-brand-700'>
                <History className='size-4' aria-hidden /> Am deja o locuință exactă de verificat
              </Link>
              <Link
                to={type === 'rent' ? '/chirie' : '/cumpara'}
                className='flex items-center gap-2 hover:text-brand-700'
              >
                <MapIcon className='size-4' aria-hidden /> Explorează anunțurile pe hartă
              </Link>
            </div>
          </form>

          <ul className='mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted'>
            {[
              'Fiecare informație are o sursă',
              'Chiria și vânzarea sunt separate',
              'Blocul are pagina lui',
            ].map((text) => (
              <li key={text} className='flex items-center gap-1.5'>
                <Check className='size-4 text-brand-600' aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>

        <FeaturedHome />
      </div>
    </section>
  )
}

/** The photo collage on the right of the hero, built from a real listing. */
function FeaturedHome() {
  const featured = getActiveListingForUnit(EXAMPLE_UNIT)
  if (!featured) return null
  const { listing, unit, building } = featured
  const rating = averageRating(getUnitReviews(unit.id))
  const prices = unit.history.filter((event) => event.price !== undefined).length

  const stats = [
    { icon: Home, value: unit.rooms, label: 'camere' },
    { icon: Building2, value: unit.area, label: 'm²' },
    { icon: History, value: prices, label: 'prețuri cunoscute' },
    { icon: Star, value: rating ? formatRating(rating) : '—', label: 'nota locuinței' },
  ]

  return (
    <div className='relative hidden pb-16 lg:block'>
      <img
        src={listing.images[0]}
        alt=''
        className='ml-auto aspect-[4/3.4] w-[88%] rounded-[30px] object-cover shadow-pop'
      />
      <div className='absolute top-8 left-0 rounded-2xl border border-line bg-white p-4 shadow-pop'>
        <span className='rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800'>
          {listingTypeLabel[listing.type]}
        </span>
        <p className='mt-3 font-display text-2xl font-bold text-ink-strong'>
          {formatPrice(listing.price, listing.type)}
        </p>
        <p className='text-xs text-muted'>{building.address}</p>
      </div>
      <div className='absolute right-6 bottom-0 left-20 rounded-[22px] border border-line bg-white p-5 shadow-pop'>
        <p className='flex items-center justify-between text-sm'>
          <span className='flex items-center gap-2 font-bold text-brand-800'>
            <ShieldCheck className='size-4' aria-hidden /> Despre această locuință
          </span>
          <span className='text-xs text-muted'>Anunț activ</span>
        </p>
        <ul className='mt-4 grid grid-cols-4 border-t border-line pt-4 text-center'>
          {stats.map(({ icon: Icon, value, label }) => (
            <li key={label}>
              <Icon className='mx-auto size-4 text-brand-700' aria-hidden />
              <p className='mt-1 text-lg font-bold text-ink-strong'>{value}</p>
              <p className='text-xs text-muted'>{label}</p>
            </li>
          ))}
        </ul>
        <ButtonLink to={`/anunt/${listing.slug}`} variant='dark' block className='mt-4'>
          Vezi anunțul și istoricul <ArrowRight />
        </ButtonLink>
      </div>
    </div>
  )
}

const paths = [
  {
    icon: Search,
    tone: 'bg-brand-50 text-brand-700',
    title: 'Caut o locuință',
    text: 'Apartamente disponibile acum pentru chirie sau cumpărare, cu filtre și hartă.',
    link: 'Explorează anunțurile',
    to: '/chirie',
  },
  {
    icon: History,
    tone: 'bg-amber-50 text-amber-700',
    title: 'Verific o locuință exactă',
    text: 'Ai deja adresa și apartamentul? Vezi istoricul locuinței și ce se știe despre bloc.',
    link: 'Verifică locuința',
    to: '/verifica',
  },
  {
    icon: Plus,
    tone: 'bg-orange-50 text-accent',
    title: 'Public o locuință',
    text: 'Ești proprietar sau agent? Creează un anunț pentru o locuință disponibilă.',
    link: 'Începe publicarea',
    to: '/publica',
  },
]

function Paths() {
  return (
    <section className='container-page pt-20'>
      <SectionTitle
        eyebrow='Alege traseul potrivit'
        title='Ce vrei să faci astăzi?'
        text='Trei drumuri separate, ca să nu amesteci căutarea cu verificarea.'
        size='lg'
      />
      <div className='grid gap-5 md:grid-cols-3'>
        {paths.map(({ icon: Icon, tone, title, text, link, to }) => (
          <Link
            key={title}
            to={to}
            className='group flex flex-col rounded-[18px] border border-line bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-card'
          >
            <span className={cn('flex size-11 items-center justify-center rounded-xl', tone)}>
              <Icon className='size-5' aria-hidden />
            </span>
            <h3 className='mt-5 text-lg font-bold'>{title}</h3>
            <p className='mt-1 flex-1 text-sm text-muted'>{text}</p>
            <span className='mt-6 flex items-center gap-1 text-sm font-bold text-brand-700'>
              {link}{' '}
              <ArrowRight className='size-4 transition-transform group-hover:translate-x-0.5' />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

/** Explains the core idea of the platform with a real example from the data. */
function Concept() {
  const example = getUnit(EXAMPLE_UNIT)

  const levels = [
    {
      icon: FileText,
      title: 'Anunțul',
      text: 'Oferta de acum: preț, poze, condiții și persoana de contact. Dispare când locuința se închiriază.',
    },
    {
      icon: Home,
      title: 'Locuința',
      text: 'Apartamentul în sine. Păstrează istoricul: prețuri vechi, chiriași, renovări, recenzii.',
    },
    {
      icon: Building2,
      title: 'Blocul',
      text: 'Ce au în comun toate apartamentele: anul construcției, administrarea, problemele raportate.',
    },
  ]

  return (
    <section className='border-y border-line bg-canvas py-20'>
      <div className='container-page grid gap-12 lg:grid-cols-2 lg:items-center'>
        <div>
          <SectionTitle
            eyebrow='Cum funcționează'
            title='Un anunț arată prezentul. Istoricul arată restul.'
            text='Pe alte site-uri, informația dispare odată cu anunțul. Aici fiecare apartament își păstrează istoricul, iar fiecare informație spune de unde vine.'
            size='lg'
          />
          <ul className='space-y-5'>
            {levels.map(({ icon: Icon, title, text }) => (
              <li key={title} className='flex gap-4'>
                <span className='flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-brand-700 shadow-xs'>
                  <Icon className='size-5' aria-hidden />
                </span>
                <div>
                  <h3 className='font-bold'>{title}</h3>
                  <p className='text-sm text-muted'>{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <ButtonLink to='/verifica' variant='secondary' className='mt-8'>
            Verifică o locuință <ArrowRight />
          </ButtonLink>
        </div>

        {example && (
          <div className='rounded-[24px] border border-line bg-white p-6 shadow-card'>
            <p className='eyebrow'>Exemplu real din platformă</p>
            <p className='mt-1 font-bold text-ink-strong'>str. Lev Tolstoi 24/1, ap. 47</p>
            <p className='mb-5 text-sm text-muted'>
              Ultimele evenimente din istoricul apartamentului
            </p>
            <HistoryTimeline history={example.history} limit={4} />
            <Link
              to={`/locuinta/${EXAMPLE_UNIT}`}
              className='mt-5 inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline'
            >
              Vezi raportul complet <ArrowRight className='size-4' />
            </Link>
          </div>
        )}
      </div>
    </section>
  )
}
