import {
  Bell,
  CalendarDays,
  CheckCheck,
  Heart,
  Inbox,
  MessageSquare,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { AccountHeader } from '@/app/layouts/AccountLayout'
import { useSaved } from '@/app/saved'
import { useSession } from '@/app/session'
import { useToast } from '@/app/toast'
import { ReviewCard } from '@/components/listing/Reviews'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field, Input, Toggle } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Segmented } from '@/components/ui/Segmented'
import { Avatar, Card, EmptyState } from '@/components/ui/misc'
import {
  conversations as allConversations,
  documents,
  moderationQueue,
  notifications,
  offers as allOffers,
  savedSearches,
  visits as allVisits,
} from '@/data/account'
import { getListingById, getListingsForUser, getReviewsByUser, getUser } from '@/data/queries'
import { cn } from '@/lib/cn'
import { formatDate, formatShortDate, formatTime, listingTypeLabel, plural } from '@/lib/format'
import type { Conversation, Notification } from '@/types/domain'
import { isMine, ListingLine, useCurrentUser, VisitRow } from './shared'

// Backend: toate listele de aici vin din datele demo și se schimbă doar local, până la reîncărcare.

/* ---------- Overview ---------- */

export function OverviewPage() {
  const user = useCurrentUser()
  const { isPublisher } = useSession()
  const { favorites } = useSaved()
  const recent = notifications.filter((item) => item.userId === user.id).slice(0, 4)
  const upcoming = allVisits
    .filter(
      (visit) =>
        visit.visitorId === user.id &&
        (visit.status === 'confirmed' || visit.status === 'requested'),
    )
    .toSorted((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const unread = allConversations.filter((conversation) =>
    conversation.unreadFor.includes(user.id),
  ).length

  const stats = [
    { icon: Heart, label: 'Favorite', value: favorites.length, to: '/favorite' },
    {
      icon: Search,
      label: 'Căutări salvate',
      value: savedSearches.filter((item) => item.userId === user.id).length,
      to: '/cont/cautari',
    },
    {
      icon: CalendarDays,
      label: 'Vizionări programate',
      value: upcoming.length,
      to: '/cont/vizionari',
    },
    { icon: MessageSquare, label: 'Mesaje necitite', value: unread, to: '/cont/mesaje' },
  ]

  return (
    <>
      <AccountHeader
        title={`Bună, ${user.name.split(' ')[0]}`}
        text='Ce s-a schimbat de la ultima vizită.'
      />
      <ul className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        {stats.map(({ icon: Icon, label, value, to }) => (
          <li key={label}>
            <Link
              to={to}
              className='block rounded-[18px] border border-line bg-white p-4 shadow-xs transition hover:border-brand-600'
            >
              <span className='flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700'>
                <Icon className='size-[18px]' aria-hidden />
              </span>
              <p className='mt-3 font-display text-3xl font-bold text-ink-strong'>{value}</p>
              <p className='text-sm text-muted'>{label}</p>
            </Link>
          </li>
        ))}
      </ul>

      {isPublisher && <PublisherSummary userId={user.id} />}
      {user.isAdmin && <AdminSummary />}

      <div className='mt-6 grid gap-6 lg:grid-cols-2'>
        <Card className='p-5 sm:p-6'>
          <h2 className='font-bold'>Următoarea vizionare</h2>
          {upcoming[0] ? (
            <ul className='mt-4'>
              <VisitRow visit={upcoming[0]} />
            </ul>
          ) : (
            <p className='mt-3 text-sm text-muted'>
              Nu ai nicio vizionare programată. O poți cere de pe pagina oricărui anunț.
            </p>
          )}
        </Card>

        <Card className='p-5 sm:p-6'>
          <div className='flex items-center justify-between gap-3'>
            <h2 className='font-bold'>Notificări recente</h2>
            <Link
              to='/cont/notificari'
              className='text-sm font-bold text-brand-700 hover:underline'
            >
              Toate
            </Link>
          </div>
          {recent.length > 0 ? (
            <NotificationList items={recent} className='mt-3' />
          ) : (
            <p className='mt-3 text-sm text-muted'>Nicio notificare nouă.</p>
          )}
        </Card>
      </div>
    </>
  )
}

function PublisherSummary({ userId }: { userId: string }) {
  const listings = getListingsForUser(userId)
  const active = listings.filter(({ listing }) => listing.status === 'active').length
  const newRequests =
    allVisits.filter((visit) => isMine(visit.listingId, userId) && visit.status === 'requested')
      .length +
    allOffers.filter((offer) => isMine(offer.listingId, userId) && offer.status === 'pending')
      .length
  const openDocuments = documents.filter(
    (doc) => doc.userId === userId && doc.status !== 'verified',
  ).length

  const figures = [
    {
      label: 'Vizualizări în total',
      value: listings.reduce((sum, view) => sum + view.listing.views, 0),
      to: '/cont/anunturi',
    },
    { label: 'Cereri noi', value: newRequests, to: '/cont/cereri' },
    { label: 'Documente de rezolvat', value: openDocuments, to: '/cont/documente' },
  ]

  return (
    <section className='mt-6 rounded-[22px] bg-deep p-6 text-white sm:p-7'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='eyebrow text-brand-200'>Anunțurile tale</p>
          <h2 className='mt-1 text-2xl font-bold text-white'>
            {plural(active, 'anunț activ', 'anunțuri active')}
          </h2>
        </div>
        <div className='flex flex-wrap gap-2'>
          <ButtonLink to='/cont/anunturi' size='sm'>
            Anunțurile mele
          </ButtonLink>
          <ButtonLink to='/publica' size='sm' variant='secondary'>
            <Plus /> Anunț nou
          </ButtonLink>
        </div>
      </div>
      <ul className='mt-5 grid gap-3 sm:grid-cols-3'>
        {figures.map(({ label, value, to }) => (
          <li key={label}>
            <Link
              to={to}
              className='block rounded-2xl border border-white/10 bg-white/5 p-4 hover:bg-white/10'
            >
              <span className='block text-sm text-white/70'>{label}</span>
              <span className='font-display text-2xl font-bold'>{value}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function AdminSummary() {
  const waiting = moderationQueue.filter((item) => item.status === 'waiting').length
  return (
    <Card className='mt-6 flex flex-wrap items-center justify-between gap-4 p-5'>
      <p>
        <b>{plural(waiting, 'element așteaptă', 'elemente așteaptă')}</b> moderarea.
      </p>
      <ButtonLink to='/admin/moderare' variant='dark' size='sm'>
        Deschide moderarea
      </ButtonLink>
    </Card>
  )
}

/* ---------- Notifications ---------- */

function NotificationList({
  items,
  onOpen,
  className,
}: {
  items: Notification[]
  onOpen?: (id: string) => void
  className?: string
}) {
  return (
    <ul className={cn('divide-y divide-line', className)}>
      {items.map((item) => (
        <li key={item.id}>
          <Link
            to={item.link}
            onClick={() => onOpen?.(item.id)}
            className='flex items-start gap-3 rounded-xl px-2 py-3 hover:bg-canvas'
          >
            <Bell
              className={cn('mt-0.5 size-4 shrink-0', item.read ? 'text-muted' : 'text-brand-700')}
              aria-hidden
            />
            <span className='min-w-0 flex-1'>
              <span className={cn('block text-sm', !item.read && 'font-bold text-ink-strong')}>
                {item.text}
              </span>
              <span className='text-xs text-muted'>{formatDate(item.createdAt)}</span>
            </span>
            {!item.read && (
              <span className='mt-1.5 size-2 shrink-0 rounded-full bg-brand-600'>
                <span className='sr-only'>Necitită</span>
              </span>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function NotificationsPage() {
  const user = useCurrentUser()
  const [items, setItems] = useState(() => notifications.filter((item) => item.userId === user.id))
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const unread = items.filter((item) => !item.read).length
  const shown = filter === 'unread' ? items.filter((item) => !item.read) : items
  // Backend: marchează notificările ca citite.
  const markRead = (id?: string) =>
    setItems(
      items.map((item) => (id === undefined || item.id === id ? { ...item, read: true } : item)),
    )

  return (
    <>
      <AccountHeader
        title='Notificări'
        text='Anunțuri noi pentru căutările tale, răspunsuri, vizionări și schimbări de preț.'
        action={
          unread > 0 && (
            <Button variant='secondary' onClick={() => markRead()}>
              <CheckCheck /> Marchează toate ca citite
            </Button>
          )
        }
      />
      <Segmented
        label='Ce notificări'
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: `Toate (${items.length})` },
          { value: 'unread', label: `Necitite (${unread})` },
        ]}
        className='mb-5'
      />
      {shown.length > 0 ? (
        <Card className='p-3 sm:p-4'>
          <NotificationList items={shown} onOpen={markRead} />
        </Card>
      ) : (
        <EmptyState icon={Bell} title='Nicio notificare aici' text='Ești la zi cu toate.' />
      )}
    </>
  )
}

/* ---------- Saved searches ---------- */

export function SavedSearchesPage() {
  const user = useCurrentUser()
  const [items, setItems] = useState(() => savedSearches.filter((item) => item.userId === user.id))
  const toast = useToast()

  return (
    <>
      <AccountHeader
        title='Căutări salvate'
        text='Primești un email când apar anunțuri noi care se potrivesc.'
      />
      {items.length === 0 ? (
        <EmptyState
          icon={Search}
          title='Nu ai căutări salvate'
          text='Pe pagina de rezultate, apasă „Salvează căutarea”.'
          action={<ButtonLink to='/chirie'>Caută</ButtonLink>}
        />
      ) : (
        <ul className='space-y-3'>
          {items.map((item) => (
            <li key={item.id}>
              <Card className='flex flex-wrap items-center gap-4 p-4'>
                <div className='min-w-0 flex-1'>
                  <Link to={`/cont/cautari/${item.id}`} className='font-semibold hover:underline'>
                    {item.name}
                  </Link>
                  <p className='text-sm text-muted'>
                    {listingTypeLabel[item.type]} · salvată pe {formatDate(item.createdAt)}
                    {item.newResults > 0 && (
                      <span className='font-semibold text-brand-700'>
                        {' '}
                        · {plural(item.newResults, 'rezultat nou', 'rezultate noi')}
                      </span>
                    )}
                  </p>
                </div>
                <Toggle
                  label='Alerte pe email'
                  checked={item.alerts}
                  onChange={(event) =>
                    setItems(
                      items.map((other) =>
                        other.id === item.id ? { ...other, alerts: event.target.checked } : other,
                      ),
                    )
                  }
                />
                <Button
                  variant='ghost'
                  size='sm'
                  aria-label={`Șterge căutarea „${item.name}”`}
                  onClick={() => {
                    setItems(items.filter((other) => other.id !== item.id))
                    toast('Căutarea a fost ștearsă')
                  }}
                >
                  <Trash2 />
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

/* ---------- Visits (as a visitor) ---------- */

export function VisitsPage() {
  const user = useCurrentUser()
  const [items, setItems] = useState(() => allVisits.filter((visit) => visit.visitorId === user.id))
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming')
  const shown = items.filter(
    (visit) =>
      (tab === 'upcoming') === (visit.status === 'requested' || visit.status === 'confirmed'),
  )

  return (
    <>
      <AccountHeader
        title='Vizionări'
        text='Vizionările pe care le-ai cerut.'
        action={
          <Segmented
            label='Perioada'
            value={tab}
            onChange={setTab}
            options={[
              { value: 'upcoming', label: 'Programate' },
              { value: 'past', label: 'Trecute' },
            ]}
          />
        }
      />
      {shown.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title='Nicio vizionare aici'
          text='Poți cere o vizionare de pe pagina oricărui anunț.'
        />
      ) : (
        <ul className='space-y-3'>
          {shown.map((visit) => (
            <VisitRow
              key={visit.id}
              visit={visit}
              actions={
                tab === 'upcoming' && (
                  <Button
                    variant='secondary'
                    size='sm'
                    onClick={() =>
                      setItems(
                        items.map((other) =>
                          other.id === visit.id ? { ...other, status: 'cancelled' } : other,
                        ),
                      )
                    }
                  >
                    Anulează
                  </Button>
                )
              }
            />
          ))}
        </ul>
      )}
    </>
  )
}

/* ---------- Messages ---------- */

export function MessagesPage() {
  const user = useCurrentUser()
  const [threads, setThreads] = useState(() =>
    allConversations.filter((conversation) => conversation.participantIds.includes(user.id)),
  )
  const [activeId, setActiveId] = useState<string | null>(null)
  const [text, setText] = useState('')
  const active = threads.find((thread) => thread.id === activeId)
  const otherOf = (thread: Conversation) =>
    getUser(thread.participantIds.find((id) => id !== user.id) ?? '')

  const open = (id: string) => {
    setActiveId(id)
    setThreads(
      threads.map((thread) =>
        thread.id === id
          ? { ...thread, unreadFor: thread.unreadFor.filter((uid) => uid !== user.id) }
          : thread,
      ),
    )
  }

  const send = (event: FormEvent) => {
    event.preventDefault()
    if (!active || !text.trim()) return
    // Backend: trimite mesajul.
    const message = {
      id: crypto.randomUUID(),
      senderId: user.id,
      text: text.trim(),
      sentAt: new Date().toISOString().slice(0, 16),
    }
    setThreads(
      threads.map((thread) =>
        thread.id === active.id ? { ...thread, messages: [...thread.messages, message] } : thread,
      ),
    )
    setText('')
  }

  if (threads.length === 0) {
    return (
      <>
        <AccountHeader title='Mesaje' />
        <EmptyState
          icon={Inbox}
          title='Nu ai mesaje'
          text='Conversațiile cu proprietarii și chiriașii apar aici.'
        />
      </>
    )
  }

  return (
    <>
      <AccountHeader title='Mesaje' />
      <div className='grid h-[34rem] overflow-hidden rounded-2xl border border-line bg-white md:grid-cols-[280px_1fr]'>
        <ul
          className={cn(
            'divide-y divide-line overflow-y-auto border-line md:border-r',
            active && 'hidden md:block',
          )}
        >
          {threads.map((thread) => {
            const other = otherOf(thread)
            const last = thread.messages.at(-1)
            const unread = thread.unreadFor.includes(user.id)
            return (
              <li key={thread.id}>
                <button
                  type='button'
                  onClick={() => open(thread.id)}
                  className={cn(
                    'flex w-full gap-3 p-4 text-left hover:bg-canvas',
                    thread.id === activeId && 'bg-brand-50',
                  )}
                >
                  <Avatar initials={other?.initials ?? '?'} size='sm' />
                  <span className='min-w-0 flex-1'>
                    <span
                      className={cn(
                        'block truncate text-sm',
                        unread ? 'font-bold' : 'font-semibold',
                      )}
                    >
                      {other?.name}
                    </span>
                    <span className='block truncate text-xs text-muted'>
                      {getListingById(thread.listingId)?.listing.title}
                    </span>
                    <span
                      className={cn('block truncate text-sm', unread ? 'text-ink' : 'text-muted')}
                    >
                      {last?.text}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>

        {active ? (
          <div className='flex min-h-0 flex-col'>
            <div className='flex items-center gap-3 border-b border-line p-3'>
              <Button
                variant='ghost'
                size='sm'
                className='md:hidden'
                onClick={() => setActiveId(null)}
              >
                ←<span className='sr-only'>Înapoi la conversații</span>
              </Button>
              <ListingLine listingId={active.listingId} />
            </div>
            <ol className='flex-1 space-y-3 overflow-y-auto p-4' aria-live='polite'>
              {active.messages.map((message) => {
                const own = message.senderId === user.id
                return (
                  <li key={message.id} className={cn('flex', own && 'justify-end')}>
                    <div
                      className={cn(
                        'max-w-[80%] rounded-2xl px-4 py-2 text-sm',
                        own ? 'bg-brand-700 text-white' : 'bg-canvas',
                      )}
                    >
                      <p>{message.text}</p>
                      <p
                        className={cn(
                          'mt-1 text-right text-[11px]',
                          own ? 'text-white/70' : 'text-muted',
                        )}
                      >
                        {formatShortDate(message.sentAt)}, {formatTime(message.sentAt)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>
            <form onSubmit={send} className='flex gap-2 border-t border-line p-3'>
              <label className='sr-only' htmlFor='message'>
                Mesaj
              </label>
              <Input
                id='message'
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder='Scrie un mesaj…'
                autoComplete='off'
              />
              <Button type='submit' aria-label='Trimite' disabled={!text.trim()}>
                <Send />
              </Button>
            </form>
          </div>
        ) : (
          <p className='hidden items-center justify-center text-sm text-muted md:flex'>
            Alege o conversație.
          </p>
        )}
      </div>
    </>
  )
}

/* ---------- My reviews ---------- */

export function MyReviewsPage() {
  const user = useCurrentUser()
  const mine = getReviewsByUser(user)

  return (
    <>
      <AccountHeader
        title='Recenziile mele'
        action={
          <ButtonLink to='/recenzie/noua' size='sm'>
            <Plus /> Scrie o recenzie
          </ButtonLink>
        }
      />
      {mine.length > 0 ? (
        mine.map((review) => <ReviewCard key={review.id} review={review} />)
      ) : (
        <EmptyState
          icon={Star}
          title='Nu ai scris încă nicio recenzie'
          text='Ai locuit undeva în Chișinău? Spune-le altora cum a fost.'
        />
      )}
    </>
  )
}

/* ---------- Settings ---------- */

export function SettingsPage() {
  const user = useCurrentUser()
  const { signOut } = useSession()
  const navigate = useNavigate()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const save = (event: FormEvent) => {
    event.preventDefault()
    // Backend: salvează profilul și preferințele.
    toast('Modificările au fost salvate')
  }

  return (
    <>
      <AccountHeader title='Setări' />
      <form onSubmit={save} className='space-y-6'>
        <Card className='space-y-4 p-5'>
          <h2 className='font-bold'>Profil</h2>
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field label='Nume'>
              <Input defaultValue={user.name} autoComplete='name' required />
            </Field>
            <Field label='Telefon'>
              <Input type='tel' defaultValue={user.phone} autoComplete='tel' />
            </Field>
            <Field label='Email'>
              <Input type='email' defaultValue={user.email} autoComplete='email' required />
            </Field>
            {user.type === 'agent' && (
              <Field label='Agenția'>
                <Input defaultValue={user.agency} />
              </Field>
            )}
          </div>
        </Card>

        <Card className='space-y-4 p-5'>
          <h2 className='font-bold'>Notificări pe email</h2>
          <Toggle label='Anunțuri noi pentru căutările salvate' defaultChecked />
          <Toggle label='Scăderi de preț la favorite' defaultChecked />
          <Toggle label='Mesaje și cereri de vizionare' defaultChecked />
          <Toggle label='Noutăți despre Locuința.md' />
        </Card>

        <Button type='submit'>Salvează</Button>
      </form>

      <form
        className='mt-6'
        onSubmit={(event) => {
          event.preventDefault()
          // Backend: schimbă parola după verificarea celei actuale.
          event.currentTarget.reset()
          toast('Parola a fost schimbată')
        }}
      >
        <Card className='space-y-4 p-5'>
          <h2 className='font-bold'>Securitate</h2>
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field label='Parola actuală'>
              <Input type='password' autoComplete='current-password' required />
            </Field>
            <Field label='Parola nouă' hint='Cel puțin 8 caractere.'>
              <Input type='password' autoComplete='new-password' minLength={8} required />
            </Field>
          </div>
          <Button type='submit' variant='secondary'>
            Schimbă parola
          </Button>
        </Card>
      </form>

      <Card className='mt-10 border-red-200 p-5'>
        <h2 className='font-bold text-red-700'>Șterge contul</h2>
        <p className='mt-1 text-sm text-muted'>
          Anunțurile tale se închid, iar recenziile rămân anonime.
        </p>
        <Button variant='danger' size='sm' className='mt-4' onClick={() => setConfirmDelete(true)}>
          Șterge contul
        </Button>
      </Card>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title='Ștergi contul?'
        description='Acțiunea nu poate fi anulată.'
      >
        <div className='flex justify-end gap-3'>
          <Button variant='secondary' onClick={() => setConfirmDelete(false)}>
            Renunță
          </Button>
          <Button
            variant='danger'
            onClick={() => {
              // Backend: șterge contul.
              signOut()
              navigate('/', { replace: true })
              toast('Contul a fost șters (demo)')
            }}
          >
            Da, șterge
          </Button>
        </div>
      </Modal>
    </>
  )
}
