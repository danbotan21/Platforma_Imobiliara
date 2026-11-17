import { ArrowRight, Building2, Check, History, Search, SearchX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { SourceLegend } from '@/components/listing/SourceBadge'
import { ButtonLink } from '@/components/ui/Button'
import { getActiveListingForUnit, searchAddresses } from '@/data/queries'
import { plural, roomsLabel } from '@/lib/format'

const examples = ['Lev Tolstoi 24/1, ap. 47', 'Coșbuc 11', 'Moscova 18/2', 'Botanica']

/** Find the history of a specific home by its address. */
export function CheckPage() {
  const [params, setParams] = useSearchParams()
  const query = params.get('adresa') ?? ''
  const matches = searchAddresses(query)
  const apartment = query.match(/ap\.?\s*(\d+)/i)?.[1]

  const setQuery = (value: string) => setParams(value ? { adresa: value } : {}, { replace: true })

  return (
    <>
      <title>Verifică o locuință · Locuința.md</title>
      <section className='border-b border-line bg-linear-to-br from-canvas via-white to-brand-50/60'>
        <div className='container-page max-w-4xl py-14 text-center sm:py-20'>
          <p className='inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-semibold text-ink-strong shadow-xs'>
            <History className='size-4 text-brand-700' aria-hidden /> Raportul unei locuințe
          </p>
          <h1 className='mt-6 text-5xl leading-[1.05] font-bold tracking-[-0.045em] sm:text-6xl'>
            Verifică istoricul unei <span className='text-brand-700'>locuințe.</span>
          </h1>
          <p className='mx-auto mt-5 max-w-2xl text-lg text-muted'>
            Scrie adresa și numărul apartamentului. Vezi prețurile din trecut, renovările, cine a
            locuit acolo și ce probleme are blocul, chiar dacă nu are un anunț acum.
          </p>

          <div className='mx-auto mt-8 max-w-2xl rounded-[20px] border border-line bg-white p-2 text-left shadow-card'>
            <label className='flex items-center gap-3 rounded-2xl border border-line px-4 py-3 focus-within:border-brand-600'>
              <Search className='size-5 shrink-0 text-brand-700' aria-hidden />
              <span className='flex-1'>
                <span className='block text-xs font-bold text-ink-strong'>Adresa locuinței</span>
                <input
                  type='search'
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder='De exemplu: Lev Tolstoi 24/1, ap. 47'
                  className='w-full bg-transparent outline-none placeholder:text-muted'
                />
              </span>
            </label>
            <div className='flex flex-wrap items-center gap-2 px-2 pt-3 pb-1 text-sm'>
              <span className='text-muted'>Încearcă:</span>
              {examples.map((example) => (
                <button
                  key={example}
                  type='button'
                  onClick={() => setQuery(example)}
                  className='rounded-full border border-line-strong/70 px-3 py-1 font-semibold text-ink-strong hover:border-brand-600'
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          <ul className='mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted'>
            {[
              'Prețuri și contracte vechi',
              'Renovări și probleme',
              'Fiecare informație cu sursă',
            ].map((text) => (
              <li key={text} className='flex items-center gap-1.5'>
                <Check className='size-4 text-brand-600' aria-hidden /> {text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className='container-page grid max-w-6xl gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start'>
        <section aria-live='polite' aria-label='Rezultate'>
          {query.trim().length < 2 ? (
            <p className='rounded-[18px] border border-dashed border-line-strong p-8 text-center text-muted'>
              Rezultatele apar pe măsură ce scrii.
            </p>
          ) : matches.length === 0 ? (
            <div className='rounded-[22px] border border-line bg-white p-8 text-center shadow-card'>
              <SearchX className='mx-auto size-8 text-muted' aria-hidden />
              <h2 className='mt-3 text-xl font-bold'>Nu avem încă date despre această adresă</h2>
              <p className='mt-1 text-muted'>
                Verifică ortografia sau scrie doar strada. Dacă ai locuit acolo, poți adăuga primele
                informații.
              </p>
              <ButtonLink to='/recenzie/noua' variant='secondary' className='mt-5'>
                Scrie o recenzie
              </ButtonLink>
            </div>
          ) : (
            <ul className='space-y-5'>
              {matches.map(({ building, units }) => (
                <li
                  key={building.id}
                  className='overflow-hidden rounded-[22px] border border-line bg-white shadow-card'
                >
                  <div className='flex items-center gap-4 border-b border-line p-5'>
                    <img src={building.image} alt='' className='size-16 rounded-2xl object-cover' />
                    <div className='min-w-0 flex-1'>
                      <h2 className='text-lg font-bold'>{building.address}</h2>
                      <p className='text-sm text-muted'>
                        {building.name} · construit în {building.yearBuilt}
                      </p>
                    </div>
                    <ButtonLink
                      to={`/bloc/${building.slug}`}
                      variant='secondary'
                      size='sm'
                      className='hidden sm:inline-flex'
                    >
                      <Building2 /> Blocul
                    </ButtonLink>
                  </div>
                  {units.length > 0 ? (
                    <ul className='divide-y divide-line'>
                      {units.map((unit) => (
                        <li key={unit.id}>
                          <Link
                            to={`/locuinta/${unit.id}`}
                            className='flex items-center justify-between gap-4 px-5 py-4 hover:bg-canvas'
                          >
                            <span className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                              <span className='font-bold'>Ap. {unit.apartment}</span>
                              <span className='text-sm text-muted'>
                                {roomsLabel(unit.rooms)} · {unit.area} m² ·{' '}
                                {plural(unit.history.length, 'eveniment', 'evenimente')}
                              </span>
                              {getActiveListingForUnit(unit.id) && (
                                <span className='rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-800'>
                                  Anunț activ
                                </span>
                              )}
                            </span>
                            <span className='flex items-center gap-1 text-sm font-bold text-brand-700'>
                              Raportul <ArrowRight className='size-4' aria-hidden />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className='p-5 text-sm text-muted'>
                      Nu avem date despre ap. {apartment} în acest bloc.{' '}
                      <Link
                        to={`/bloc/${building.slug}`}
                        className='font-bold text-brand-700 hover:underline'
                      >
                        Vezi ce știm despre bloc
                      </Link>
                      .
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className='rounded-[22px] border border-line bg-white p-6 shadow-xs lg:sticky lg:top-24'>
          <p className='eyebrow'>Surse</p>
          <h2 className='mt-1 mb-4 text-lg font-bold'>De unde vin datele</h2>
          <SourceLegend />
        </aside>
      </div>
    </>
  )
}
