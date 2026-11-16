import {
  BarChart3,
  Check,
  Eye,
  FileCheck2,
  FileUp,
  Heart,
  MessageSquare,
  Pencil,
  Plus,
  Power,
  Star,
  X,
} from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { AccountHeader } from '@/app/layouts/AccountLayout'
import { useToast } from '@/app/toast'
import { ReviewCard } from '@/components/listing/Reviews'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Segmented } from '@/components/ui/Segmented'
import { Card, EmptyState } from '@/components/ui/misc'
import {
  conversations,
  documents as allDocuments,
  offers as allOffers,
  visits as allVisits,
} from '@/data/account'
import {
  getDailyStats,
  getListingById,
  getListingsForUser,
  getUnitReviews,
  getUser,
} from '@/data/queries'
import { ForbiddenPage, NotFoundPage } from '@/features/info/StatusPages'
import { cn } from '@/lib/cn'
import {
  formatDate,
  formatEuro,
  formatPercent,
  formatShortDate,
  percentChange,
  plural,
} from '@/lib/format'
import type {
  DocumentKind,
  DocumentStatus,
  ListingStatus,
  ListingView,
  OfferStatus,
  VerificationDocument,
  VisitStatus,
} from '@/types/domain'
import { isMine, ListingLine, listingStatus, offerStatus, useCurrentUser, VisitRow } from './shared'

// Backend: listele vin din datele demo și se schimbă doar local, până la reîncărcare.

const requestCount = (listingId: string) =>
  allVisits.filter((visit) => visit.listingId === listingId && visit.status === 'requested')
    .length +
  allOffers.filter((offer) => offer.listingId === listingId && offer.status === 'pending').length

/* ---------- My listings ---------- */

type ListingTab = 'active' | 'pending' | 'closed'

const tabOf = (status: ListingStatus): ListingTab =>
  status === 'active' ? 'active' : status === 'closed' ? 'closed' : 'pending'

export function MyListingsPage() {
  const user = useCurrentUser()
  const toast = useToast()
  const listings = getListingsForUser(user.id)
  const [statuses, setStatuses] = useState<Record<string, ListingStatus>>(() =>
    Object.fromEntries(listings.map(({ listing }) => [listing.id, listing.status])),
  )
  const [tab, setTab] = useState<ListingTab>('active')
  const shown = listings.filter(({ listing }) => tabOf(statuses[listing.id]) === tab)
  const count = (value: ListingTab) =>
    listings.filter(({ listing }) => tabOf(statuses[listing.id]) === value).length

  const setStatus = (id: string, status: ListingStatus) => {
    // Backend: schimbă starea anunțului.
    setStatuses({ ...statuses, [id]: status })
    toast(status === 'closed' ? 'Anunțul a fost închis' : 'Anunțul este din nou activ')
  }

  return (
    <>
      <AccountHeader
        title={user.type === 'agent' ? 'Portofoliu' : 'Anunțurile mele'}
        text='Starea fiecărui anunț, cât interes are și ce poți îmbunătăți.'
        action={
          <ButtonLink to='/publica'>
            <Plus /> Anunț nou
          </ButtonLink>
        }
      />

      {listings.length === 0 ? (
        <EmptyState
          icon={Plus}
          title='Nu ai publicat niciun anunț'
          text='Publicarea e gratuită și durează cam 5 minute.'
          action={<ButtonLink to='/publica'>Publică</ButtonLink>}
        />
      ) : (
        <>
          <Segmented
            label='Starea anunțurilor'
            value={tab}
            onChange={setTab}
            options={[
              { value: 'active', label: `Active (${count('active')})` },
              { value: 'pending', label: `În verificare (${count('pending')})` },
              { value: 'closed', label: `Închise (${count('closed')})` },
            ]}
            className='mb-5'
          />
          {shown.length === 0 ? (
            <p className='rounded-[18px] border border-dashed border-line-strong p-8 text-center text-muted'>
              Niciun anunț în această listă.
            </p>
          ) : (
            <ul className='space-y-4'>
              {shown.map((view) => (
                <MyListingRow
                  key={view.listing.id}
                  view={view}
                  status={statuses[view.listing.id]}
                  onStatus={(status) => setStatus(view.listing.id, status)}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </>
  )
}

function MyListingRow({
  view,
  status,
  onStatus,
}: {
  view: ListingView
  status: ListingStatus
  onStatus: (status: ListingStatus) => void
}) {
  const { listing, building } = view
  const saves = getDailyStats(listing).reduce((sum, day) => sum + day.saves, 0)

  return (
    <li>
      <Card className='grid gap-4 p-4 sm:grid-cols-[150px_minmax(0,1fr)] sm:p-5'>
        <img
          src={listing.images[0]}
          alt=''
          className='aspect-[4/3] w-full rounded-2xl object-cover'
        />
        <div className='min-w-0'>
          <div className='flex flex-wrap items-start justify-between gap-2'>
            <div className='min-w-0'>
              <Link
                to={`/anunt/${listing.slug}`}
                className='font-bold text-ink-strong hover:text-brand-700'
              >
                {building.address}
              </Link>
              <p className='truncate text-sm text-muted'>{listing.title}</p>
            </div>
            <Badge tone={listingStatus[status].tone}>{listingStatus[status].label}</Badge>
          </div>

          <ul className='mt-3 flex flex-wrap gap-2 text-sm'>
            <Metric icon={<Eye />} value={listing.views} label='vizualizări' />
            <Metric icon={<Heart />} value={saves} label='salvări în 14 zile' />
            <Metric icon={<MessageSquare />} value={requestCount(listing.id)} label='cereri noi' />
          </ul>

          <div className='mt-4 flex flex-wrap gap-2'>
            <ButtonLink to={`/cont/anunturi/${listing.id}/statistici`} variant='dark' size='sm'>
              <BarChart3 /> Statistici
            </ButtonLink>
            <ButtonLink to={`/cont/anunturi/${listing.id}/editare`} variant='secondary' size='sm'>
              <Pencil /> Editează
            </ButtonLink>
            {status === 'active' && (
              <Button variant='ghost' size='sm' onClick={() => onStatus('closed')}>
                <Power /> Închide anunțul
              </Button>
            )}
            {status === 'closed' && (
              <Button variant='ghost' size='sm' onClick={() => onStatus('active')}>
                <Power /> Reactivează
              </Button>
            )}
          </div>
        </div>
      </Card>
    </li>
  )
}

function Metric({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <li className='flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1 text-muted [&_svg]:size-4 [&_svg]:text-brand-700'>
      {icon} <b className='text-ink-strong'>{value}</b> {label}
    </li>
  )
}

/* ---------- Listing statistics ---------- */

export function ListingStatsPage() {
  const user = useCurrentUser()
  const { id = '' } = useParams()
  const view = getListingById(id)
  if (!view) return <NotFoundPage />
  if (view.listing.contactId !== user.id) return <ForbiddenPage />

  const { listing, unit, building, area } = view
  const days = getDailyStats(listing)
  const total = (key: 'views' | 'saves' | 'contacts') =>
    days.reduce((sum, day) => sum + day[key], 0)
  const views = total('views')
  const contacts = total('contacts')
  const maxViews = Math.max(...days.map((day) => day.views), 1)
  const contactRate = views ? (contacts / views) * 100 : 0

  const median = listing.type === 'rent' ? area.medianRent : area.medianSalePerSqm * unit.area
  const vsMedian = percentChange(median, listing.price)

  const checks = [
    { ok: listing.images.length >= 5, text: 'Cel puțin 5 fotografii' },
    { ok: listing.description.length >= 150, text: 'Descriere detaliată' },
    { ok: listing.verified, text: 'Act de proprietate verificat' },
    { ok: Math.abs(vsMedian) <= 15, text: 'Preț apropiat de media zonei' },
  ]

  return (
    <>
      <AccountHeader
        title='Statisticile anunțului'
        text={`${building.address} · ultimele ${days.length} zile`}
        action={
          <ButtonLink to={`/anunt/${listing.slug}`} variant='secondary'>
            Vezi anunțul
          </ButtonLink>
        }
      />

      <ul className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        <Kpi label='Vizualizări' value={views} />
        <Kpi label='Salvări la favorite' value={total('saves')} />
        <Kpi label='Contactări' value={contacts} />
        <Kpi
          label='Rată de contact'
          value={`${contactRate.toLocaleString('ro-RO', { maximumFractionDigits: 1 })}%`}
        />
      </ul>

      <Card className='mt-6 p-5 sm:p-6'>
        <h2 className='font-bold'>Vizualizări pe zile</h2>
        <ol className='mt-8 flex h-48 items-end gap-1.5'>
          {days.map((day) => (
            <li
              key={day.date}
              className='group relative flex h-full flex-1 flex-col justify-end'
              aria-label={`${formatShortDate(day.date)}: ${plural(day.views, 'vizualizare', 'vizualizări')}`}
            >
              <span
                className='pointer-events-none absolute left-1/2 hidden -translate-x-1/2 -translate-y-full rounded-md bg-deep px-2 py-1 text-xs whitespace-nowrap text-white group-hover:block'
                style={{ bottom: `${(day.views / maxViews) * 100}%` }}
                aria-hidden
              >
                {day.views}
              </span>
              <span
                className='block rounded-t-md bg-brand-600/80 transition-colors group-hover:bg-brand-700'
                style={{ height: `${(day.views / maxViews) * 100}%` }}
              />
            </li>
          ))}
        </ol>
        <div className='mt-2 flex justify-between text-xs text-muted'>
          <span>{formatShortDate(days[0].date)}</span>
          <span>Azi</span>
        </div>
      </Card>

      <div className='mt-6 grid gap-6 lg:grid-cols-2'>
        <Card className='p-5 sm:p-6'>
          <h2 className='font-bold'>Prețul față de zonă</h2>
          <p className='mt-3 text-sm text-muted'>
            Media pentru o locuință asemănătoare în {area.name}:{' '}
            <b className='text-ink-strong'>{formatEuro(Math.round(median))}</b>
            {listing.type === 'rent' && '/lună'}
          </p>
          <p
            className={cn(
              'mt-2 font-display text-3xl font-bold',
              Math.abs(vsMedian) <= 15 ? 'text-emerald-700' : 'text-amber-700',
            )}
          >
            {formatPercent(vsMedian)}
          </p>
          <p className='text-sm text-muted'>
            {vsMedian > 15
              ? 'Peste media zonei. Anunțurile mult mai scumpe primesc mai puține cereri.'
              : vsMedian < -15
                ? 'Sub media zonei. Verifică dacă prețul e corect.'
                : 'Aproape de media zonei.'}
          </p>
        </Card>

        <Card className='p-5 sm:p-6'>
          <h2 className='font-bold'>Cum îl faci mai bun</h2>
          <ul className='mt-3 space-y-2.5 text-sm'>
            {checks.map(({ ok, text }) => (
              <li key={text} className={cn('flex items-center gap-2', !ok && 'text-muted')}>
                {ok ? (
                  <Check className='size-4 text-emerald-600' aria-hidden />
                ) : (
                  <X className='size-4 text-amber-600' aria-hidden />
                )}
                {text}
                <span className='sr-only'>{ok ? '(îndeplinit)' : '(lipsește)'}</span>
              </li>
            ))}
          </ul>
          <ButtonLink
            to={`/cont/anunturi/${listing.id}/editare`}
            variant='secondary'
            size='sm'
            className='mt-5'
          >
            <Pencil /> Editează anunțul
          </ButtonLink>
        </Card>
      </div>
    </>
  )
}

function Kpi({ label, value }: { label: string; value: number | string }) {
  return (
    <li className='rounded-[18px] border border-line bg-white p-4 shadow-xs'>
      <p className='text-sm text-muted'>{label}</p>
      <p className='mt-1 font-display text-3xl font-bold text-ink-strong'>{value}</p>
    </li>
  )
}

/* ---------- Requests ---------- */

export function RequestsPage() {
  const user = useCurrentUser()
  const [visits, setVisits] = useState(() =>
    allVisits.filter((visit) => isMine(visit.listingId, user.id)),
  )
  const [offers, setOffers] = useState(() =>
    allOffers.filter((offer) => isMine(offer.listingId, user.id)),
  )
  const setVisit = (id: string, status: VisitStatus) =>
    setVisits(visits.map((visit) => (visit.id === id ? { ...visit, status } : visit)))
  const setOffer = (id: string, status: OfferStatus) =>
    setOffers(offers.map((offer) => (offer.id === id ? { ...offer, status } : offer)))
  const unreadMessages = conversations.filter(
    (conversation) =>
      isMine(conversation.listingId, user.id) && conversation.unreadFor.includes(user.id),
  ).length

  return (
    <>
      <AccountHeader
        title='Cereri primite'
        text='Vizionări și oferte la anunțurile tale.'
        action={
          unreadMessages > 0 && (
            <ButtonLink to='/cont/mesaje' variant='secondary'>
              <MessageSquare /> {plural(unreadMessages, 'mesaj necitit', 'mesaje necitite')}
            </ButtonLink>
          )
        }
      />
      <section>
        <h2 className='mb-3 text-lg font-bold'>Vizionări</h2>
        {visits.length === 0 ? (
          <p className='rounded-[18px] bg-white p-4 text-sm text-muted'>
            Nicio cerere de vizionare.
          </p>
        ) : (
          <ul className='space-y-3'>
            {visits.map((visit) => (
              <VisitRow
                key={visit.id}
                visit={visit}
                person={getUser(visit.visitorId)}
                actions={
                  visit.status === 'requested' && (
                    <span className='flex gap-2'>
                      <Button size='sm' onClick={() => setVisit(visit.id, 'confirmed')}>
                        Confirmă
                      </Button>
                      <Button
                        variant='secondary'
                        size='sm'
                        onClick={() => setVisit(visit.id, 'cancelled')}
                      >
                        Refuză
                      </Button>
                    </span>
                  )
                }
              />
            ))}
          </ul>
        )}
      </section>

      <section className='mt-10'>
        <h2 className='mb-3 text-lg font-bold'>Oferte de preț</h2>
        {offers.length === 0 ? (
          <p className='rounded-[18px] bg-white p-4 text-sm text-muted'>Nicio ofertă.</p>
        ) : (
          <ul className='space-y-3'>
            {offers.map((offer) => {
              const listing = getListingById(offer.listingId)?.listing
              return (
                <li key={offer.id}>
                  <Card className='flex flex-wrap items-center gap-4 p-4'>
                    <div className='min-w-0 flex-1 space-y-1'>
                      <ListingLine listingId={offer.listingId} />
                      <p className='text-sm'>
                        <strong>{formatEuro(offer.amount)}</strong> de la{' '}
                        {getUser(offer.buyerId)?.name}, {formatDate(offer.createdAt)}
                        {listing && (
                          <span className='text-muted'>
                            {' '}
                            ({formatPercent(percentChange(listing.price, offer.amount))} față de
                            prețul cerut)
                          </span>
                        )}
                      </p>
                    </div>
                    <Badge tone={offerStatus[offer.status].tone}>
                      {offerStatus[offer.status].label}
                    </Badge>
                    {offer.status === 'pending' && (
                      <span className='flex gap-2'>
                        <Button size='sm' onClick={() => setOffer(offer.id, 'accepted')}>
                          Acceptă
                        </Button>
                        <Button
                          variant='secondary'
                          size='sm'
                          onClick={() => setOffer(offer.id, 'declined')}
                        >
                          Refuză
                        </Button>
                      </span>
                    )}
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}

/* ---------- Verification documents ---------- */

const documentKind: Record<DocumentKind, string> = {
  ownership: 'Act de proprietate',
  identity: 'Act de identitate',
  'power-of-attorney': 'Procură de la proprietar',
}

const documentStatus: Record<DocumentStatus, { label: string; tone: BadgeTone }> = {
  verified: { label: 'Verificat', tone: 'success' },
  pending: { label: 'În verificare', tone: 'warning' },
  rejected: { label: 'Respins', tone: 'danger' },
}

export function DocumentsPage() {
  const user = useCurrentUser()
  const toast = useToast()
  const listings = getListingsForUser(user.id)
  const [items, setItems] = useState(() => allDocuments.filter((doc) => doc.userId === user.id))
  const [uploading, setUploading] = useState(false)

  const upload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const file = form.get('file')
    // Backend: încarcă fișierul; îl vede doar moderatorul.
    const doc: VerificationDocument = {
      id: crypto.randomUUID(),
      userId: user.id,
      listingId: String(form.get('listing')),
      kind: form.get('kind') as DocumentKind,
      fileName: file instanceof File ? file.name : 'document',
      uploadedAt: new Date().toISOString().slice(0, 10),
      status: 'pending',
    }
    setItems([doc, ...items])
    setUploading(false)
    toast('Documentul a fost trimis. De obicei îl verificăm în aceeași zi.')
  }

  return (
    <>
      <AccountHeader
        title='Documente'
        text='Le vede doar moderatorul și nu se publică. Un document verificat aduce insigna „Acte verificate” pe anunț.'
        action={
          listings.length > 0 && (
            <Button onClick={() => setUploading(true)}>
              <FileUp /> Încarcă un document
            </Button>
          )
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={FileCheck2}
          title='Nu ai încărcat niciun document'
          text='Actul de proprietate sau procura proprietarului cresc încrederea în anunțurile tale.'
        />
      ) : (
        <ul className='space-y-3'>
          {items.map((doc) => (
            <li key={doc.id}>
              <Card className='flex flex-wrap items-center gap-4 p-4'>
                <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700'>
                  <FileCheck2 className='size-5' aria-hidden />
                </span>
                <div className='min-w-0 flex-1'>
                  <p className='truncate font-bold'>{doc.fileName}</p>
                  <p className='text-sm text-muted'>
                    {documentKind[doc.kind]} ·{' '}
                    {getListingById(doc.listingId)?.building.address ?? doc.listingId} ·{' '}
                    {formatDate(doc.uploadedAt)}
                  </p>
                  {doc.note && <p className='mt-1 text-sm text-red-700'>{doc.note}</p>}
                </div>
                <Badge tone={documentStatus[doc.status].tone}>
                  {documentStatus[doc.status].label}
                </Badge>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal open={uploading} onClose={() => setUploading(false)} title='Încarcă un document'>
        <form onSubmit={upload} className='space-y-4'>
          <Field label='Pentru anunțul'>
            <Select name='listing' required>
              {listings.map(({ listing, building }) => (
                <option key={listing.id} value={listing.id}>
                  {building.address} · {listing.id}
                </option>
              ))}
            </Select>
          </Field>
          <Field label='Tipul documentului'>
            <Select name='kind' required>
              {(Object.keys(documentKind) as DocumentKind[]).map((kind) => (
                <option key={kind} value={kind}>
                  {documentKind[kind]}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label='Fișier'
            hint='PDF sau fotografie clară. Datele personale se ascund automat.'
          >
            <Input name='file' type='file' accept='.pdf,image/*' required className='pt-2' />
          </Field>
          <Button type='submit' block>
            Trimite spre verificare
          </Button>
        </form>
      </Modal>
    </>
  )
}

/* ---------- Reviews about my homes ---------- */

export function ReceivedReviewsPage() {
  const user = useCurrentUser()
  const toast = useToast()
  const mine = getListingsForUser(user.id)
  const items = mine.flatMap((view) =>
    getUnitReviews(view.unit.id).map((review) => ({ review, view })),
  )
  const [replies, setReplies] = useState<Record<string, string>>({})
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const send = (event: FormEvent, id: string) => {
    event.preventDefault()
    // Backend: publică răspunsul sub recenzie (trece întâi prin moderare).
    setReplies({ ...replies, [id]: drafts[id]?.trim() ?? '' })
    toast('Răspunsul a fost publicat')
  }

  return (
    <>
      <AccountHeader
        title='Recenzii primite'
        text='Ce spun chiriașii și vecinii despre locuințele tale. Un răspuns calm și concret contează mult.'
      />
      {items.length === 0 ? (
        <EmptyState
          icon={Star}
          title='Nicio recenzie încă'
          text='Recenziile despre apartamentele tale vor apărea aici.'
        />
      ) : (
        <ul className='space-y-4'>
          {items.map(({ review, view }) => {
            const reply = review.reply ?? replies[review.id]
            return (
              <li key={review.id}>
                <Card className='px-5 pt-4'>
                  <Link
                    to={`/locuinta/${view.unit.id}`}
                    className='text-xs font-bold tracking-wide text-brand-700 uppercase hover:underline'
                  >
                    {view.building.address}, ap. {view.unit.apartment}
                  </Link>
                  <ReviewCard review={{ ...review, reply }} />
                  {!reply && (
                    <form
                      onSubmit={(event) => send(event, review.id)}
                      className='space-y-3 border-t border-line py-4'
                    >
                      <Field label='Răspunde public'>
                        <Textarea
                          required
                          minLength={10}
                          rows={3}
                          value={drafts[review.id] ?? ''}
                          onChange={(event) =>
                            setDrafts({ ...drafts, [review.id]: event.target.value })
                          }
                          placeholder='Mulțumește, explică ce s-a schimbat sau ce urmează să repari.'
                        />
                      </Field>
                      <Button type='submit' size='sm'>
                        Publică răspunsul
                      </Button>
                    </form>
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
