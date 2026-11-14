import { Check, CircleCheck, ImagePlus, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { useSession } from '@/app/session'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Segmented } from '@/components/ui/Segmented'
import { Card } from '@/components/ui/misc'
import { areas } from '@/data/areas'
import { getListingById } from '@/data/queries'
import { ForbiddenPage, NotFoundPage } from '@/features/info/StatusPages'
import { cn } from '@/lib/cn'
import { formatPrice, listingTypeLabel, roomsLabel } from '@/lib/format'
import type { DistrictSlug, ListingType, ListingView } from '@/types/domain'

interface Draft {
  type: ListingType
  district: DistrictSlug
  street: string
  apartment: string
  rooms: number
  area: number
  floor: number
  title: string
  description: string
  price: number
  deposit: number
  availableFrom: string
  petsAllowed: boolean
  photos: string[]
  phone: string
  hasDocument: boolean
}

const emptyDraft: Draft = {
  type: 'rent',
  district: 'centru',
  street: '',
  apartment: '',
  rooms: 2,
  area: 50,
  floor: 1,
  title: '',
  description: '',
  price: 0,
  deposit: 0,
  availableFrom: '',
  petsAllowed: false,
  photos: [],
  phone: '',
  hasDocument: false,
}

function draftFromListing({ listing, unit, building }: ListingView): Draft {
  return {
    ...emptyDraft,
    type: listing.type,
    district: building.district,
    street: building.address,
    apartment: unit.apartment,
    rooms: unit.rooms,
    area: unit.area,
    floor: unit.floor,
    title: listing.title,
    description: listing.description,
    price: listing.price,
    deposit: listing.rent?.deposit ?? 0,
    availableFrom: listing.rent?.availableFrom ?? '',
    petsAllowed: listing.rent?.petsAllowed ?? false,
    photos: listing.images,
    hasDocument: listing.verified,
  }
}

const steps = ['Adresa', 'Detalii', 'Preț', 'Fotografii', 'Contact', 'Verificare'] as const

export function PublishPage() {
  return <ListingWizard initial={emptyDraft} />
}

export function EditListingPage() {
  const { id = '' } = useParams()
  const { user } = useSession()
  const view = getListingById(id)
  if (!view) return <NotFoundPage />
  if (view.listing.contactId !== user?.id) return <ForbiddenPage />
  return <ListingWizard initial={draftFromListing(view)} editing />
}

function ListingWizard({ initial, editing = false }: { initial: Draft; editing?: boolean }) {
  const [draft, setDraft] = useState(initial)
  const [step, setStep] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))
  const isLast = step === steps.length - 1

  // Object URLs for the local photo previews, released when the wizard closes.
  const objectUrls = useRef<string[]>([])
  useEffect(() => {
    const urls = objectUrls.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])
  const addPhotos = (files: FileList) => {
    const added = Array.from(files, (file) => URL.createObjectURL(file))
    objectUrls.current.push(...added)
    set('photos', [...draft.photos, ...added].slice(0, 15))
  }

  const next = (event: FormEvent) => {
    event.preventDefault()
    if (!isLast) {
      setStep(step + 1)
      window.scrollTo({ top: 0 })
      return
    }
    // Backend: trimite anunțul (și fotografiile) spre moderare.
    setSubmitted(true)
  }

  const heading = editing ? 'Editează anunțul' : 'Publică un anunț'

  if (submitted) {
    return (
      <div className='container-page max-w-xl py-16 text-center'>
        <title>{`${heading} · Locuința.md`}</title>
        <CircleCheck className='mx-auto size-12 text-brand-600' aria-hidden />
        <h1 className='mt-4 text-2xl font-bold'>
          {editing ? 'Modificările au fost trimise' : 'Anunțul a fost trimis spre moderare'}
        </h1>
        <p className='mt-2 text-muted'>
          De obicei verificăm în câteva ore. Primești o notificare când anunțul apare pe site.
        </p>
        <div className='mt-6 flex justify-center gap-3'>
          <ButtonLink to='/cont/anunturi'>Anunțurile mele</ButtonLink>
          <ButtonLink to='/' variant='secondary'>
            Prima pagină
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <div className='container-page max-w-3xl py-8'>
      <title>{`${heading} · Locuința.md`}</title>
      <h1 className='text-2xl font-bold'>{heading}</h1>

      <ol className='mt-6 flex gap-1.5' aria-label='Pași'>
        {steps.map((label, index) => (
          <li key={label} className='flex-1'>
            <button
              type='button'
              disabled={index > step}
              onClick={() => setStep(index)}
              aria-current={index === step ? 'step' : undefined}
              className='w-full text-left disabled:cursor-default'
            >
              <span
                className={cn(
                  'block h-1.5 rounded-full',
                  index <= step ? 'bg-brand-600' : 'bg-line',
                )}
              />
              <span
                className={cn(
                  'mt-2 hidden text-xs font-medium sm:block',
                  index === step ? 'text-ink' : 'text-muted',
                )}
              >
                {label}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className='mt-3 text-sm text-muted sm:hidden'>
        Pasul {step + 1} din {steps.length}: {steps[step]}
      </p>

      <form onSubmit={next} className='mt-8'>
        <Card className='space-y-5 p-5 sm:p-6'>
          {step === 0 && (
            <>
              <Segmented
                label='Tipul anunțului'
                value={draft.type}
                onChange={(value) => set('type', value)}
                options={[
                  { value: 'rent', label: 'Închiriez' },
                  { value: 'sale', label: 'Vând' },
                ]}
              />
              <div className='grid gap-4 sm:grid-cols-[1fr_2fr_1fr]'>
                <Field label='Sector'>
                  <Select
                    value={draft.district}
                    onChange={(event) => set('district', event.target.value as DistrictSlug)}
                  >
                    {areas.map((area) => (
                      <option key={area.slug} value={area.slug}>
                        {area.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label='Strada și numărul blocului'>
                  <Input
                    required
                    value={draft.street}
                    onChange={(event) => set('street', event.target.value)}
                    placeholder='str. Lev Tolstoi 24/1'
                  />
                </Field>
                <Field label='Apartament'>
                  <Input
                    required
                    value={draft.apartment}
                    onChange={(event) => set('apartment', event.target.value)}
                  />
                </Field>
              </div>
              <p className='text-sm text-muted'>
                Dacă locuința există deja pe site, anunțul se leagă automat de istoricul ei. Numărul
                apartamentului nu apare în anunț.
              </p>
            </>
          )}

          {step === 1 && (
            <>
              <div className='grid grid-cols-3 gap-4'>
                <Field label='Camere'>
                  <Select
                    value={draft.rooms}
                    onChange={(event) => set('rooms', Number(event.target.value))}
                  >
                    {[1, 2, 3, 4, 5].map((rooms) => (
                      <option key={rooms} value={rooms}>
                        {roomsLabel(rooms)}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label='Suprafață (m²)'>
                  <Input
                    type='number'
                    min={10}
                    required
                    value={draft.area}
                    onChange={(event) => set('area', Number(event.target.value))}
                  />
                </Field>
                <Field label='Etaj'>
                  <Input
                    type='number'
                    min={0}
                    required
                    value={draft.floor}
                    onChange={(event) => set('floor', Number(event.target.value))}
                  />
                </Field>
              </div>
              <Field label='Titlu'>
                <Input
                  required
                  maxLength={80}
                  value={draft.title}
                  onChange={(event) => set('title', event.target.value)}
                />
              </Field>
              <Field
                label='Descriere'
                hint='Ce e nou, ce trebuie reparat, cum e blocul și vecinătatea.'
              >
                <Textarea
                  required
                  minLength={40}
                  rows={6}
                  value={draft.description}
                  onChange={(event) => set('description', event.target.value)}
                />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label={draft.type === 'rent' ? 'Chiria pe lună (€)' : 'Prețul (€)'}>
                <Input
                  type='number'
                  min={1}
                  required
                  value={draft.price || ''}
                  onChange={(event) => set('price', Number(event.target.value))}
                />
              </Field>
              {draft.type === 'rent' && (
                <div className='grid gap-4 sm:grid-cols-2'>
                  <Field label='Garanție (€)'>
                    <Input
                      type='number'
                      min={0}
                      value={draft.deposit || ''}
                      onChange={(event) => set('deposit', Number(event.target.value))}
                    />
                  </Field>
                  <Field label='Disponibil din'>
                    <Input
                      type='date'
                      required
                      value={draft.availableFrom}
                      onChange={(event) => set('availableFrom', event.target.value)}
                    />
                  </Field>
                  <Checkbox
                    label='Se acceptă animale'
                    checked={draft.petsAllowed}
                    onChange={(event) => set('petsAllowed', event.target.checked)}
                  />
                </div>
              )}
            </>
          )}

          {step === 3 && (
            <PhotosStep
              photos={draft.photos}
              onAdd={addPhotos}
              onRemove={(src) =>
                set(
                  'photos',
                  draft.photos.filter((photo) => photo !== src),
                )
              }
            />
          )}

          {step === 4 && (
            <>
              <Field
                label='Telefon de contact'
                hint='Apare doar după ce cineva apasă „Arată numărul”.'
              >
                <Input
                  type='tel'
                  autoComplete='tel'
                  required
                  value={draft.phone}
                  onChange={(event) => set('phone', event.target.value)}
                  placeholder='+373 6x xxx xxx'
                />
              </Field>
              <div className='flex gap-3 rounded-xl bg-canvas p-4'>
                <ShieldCheck className='size-6 shrink-0 text-brand-700' aria-hidden />
                <div className='space-y-3'>
                  <p className='text-sm'>
                    Încarcă actul de proprietate ca anunțul să primească insigna{' '}
                    <strong>„Acte verificate”</strong>. Îl vede doar moderatorul.
                  </p>
                  <Input
                    type='file'
                    accept='.pdf,image/*'
                    className='pt-2'
                    onChange={(event) => set('hasDocument', Boolean(event.target.files?.length))}
                  />
                </div>
              </div>
            </>
          )}

          {step === 5 && <Preview draft={draft} />}
        </Card>

        <div className='mt-6 flex justify-between gap-3'>
          {step > 0 ? (
            <Button variant='secondary' onClick={() => setStep(step - 1)}>
              Înapoi
            </Button>
          ) : (
            <span />
          )}
          <Button type='submit'>{isLast ? 'Trimite spre moderare' : 'Continuă'}</Button>
        </div>
      </form>
    </div>
  )
}

interface PhotosStepProps {
  photos: string[]
  onAdd: (files: FileList) => void
  onRemove: (src: string) => void
}

/** Local previews only; the files are not uploaded anywhere yet. */
function PhotosStep({ photos, onAdd, onRemove }: PhotosStepProps) {
  return (
    <div>
      <p className='font-semibold'>Fotografii</p>
      <p className='text-sm text-muted'>
        Până la 15. Prima apare pe card. Fotografiile luminoase, fără filtre, primesc mai multe
        cereri.
      </p>
      <ul className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4'>
        {photos.map((src, index) => (
          <li key={src} className='relative'>
            <img
              src={src}
              alt={`Fotografia ${index + 1}`}
              className='aspect-[4/3] w-full rounded-xl object-cover'
            />
            {index === 0 && (
              <span className='absolute bottom-2 left-2 rounded bg-ink/80 px-1.5 py-0.5 text-xs text-white'>
                Principală
              </span>
            )}
            <button
              type='button'
              aria-label={`Șterge fotografia ${index + 1}`}
              onClick={() => onRemove(src)}
              className='absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-white/95 shadow'
            >
              <X className='size-4' />
            </button>
          </li>
        ))}
        {photos.length < 15 && (
          <li>
            <label className='flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line text-sm text-muted hover:border-brand-600'>
              <ImagePlus className='size-6' aria-hidden />
              Adaugă
              <input
                type='file'
                accept='image/*'
                multiple
                className='sr-only'
                onChange={(event) => event.target.files && onAdd(event.target.files)}
              />
            </label>
          </li>
        )}
      </ul>
    </div>
  )
}

function Preview({ draft }: { draft: Draft }) {
  const area = areas.find((item) => item.slug === draft.district)
  const checks = [
    {
      ok: draft.photos.length >= 5,
      text: `${draft.photos.length} fotografii (recomandăm cel puțin 5)`,
    },
    { ok: draft.description.length >= 150, text: 'Descriere detaliată' },
    { ok: draft.hasDocument, text: 'Act de proprietate încărcat' },
  ]

  return (
    <div className='grid gap-6 sm:grid-cols-[220px_1fr]'>
      {draft.photos[0] ? (
        <img src={draft.photos[0]} alt='' className='aspect-[4/3] w-full rounded-xl object-cover' />
      ) : (
        <div className='flex aspect-[4/3] items-center justify-center rounded-xl bg-canvas text-sm text-muted'>
          Fără fotografii
        </div>
      )}
      <div>
        <p className='text-xs font-semibold text-muted uppercase'>{listingTypeLabel[draft.type]}</p>
        <p className='text-lg font-bold'>{draft.title || 'Fără titlu'}</p>
        <p className='text-sm text-muted'>
          {draft.street}, {area?.name} · {roomsLabel(draft.rooms)} · {draft.area} m² · etajul{' '}
          {draft.floor}
        </p>
        <p className='mt-2 text-xl font-bold'>{formatPrice(draft.price, draft.type)}</p>
        <ul className='mt-4 space-y-1.5 text-sm'>
          {checks.map(({ ok, text }) => (
            <li key={text} className={cn('flex items-center gap-2', !ok && 'text-muted')}>
              {ok ? (
                <Check className='size-4 text-emerald-600' aria-hidden />
              ) : (
                <X className='size-4' aria-hidden />
              )}{' '}
              {text}
            </li>
          ))}
        </ul>
        <p className='mt-4 text-xs text-muted'>
          Prin trimitere confirmi că informațiile sunt corecte și accepți{' '}
          <Link to='/termeni' className='underline'>
            termenii
          </Link>
          .
        </p>
      </div>
    </div>
  )
}
