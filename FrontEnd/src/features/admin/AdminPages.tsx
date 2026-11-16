import { ExternalLink, Flag, ListChecks, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useToast } from '@/app/toast'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Segmented } from '@/components/ui/Segmented'
import { Avatar, Card, EmptyState } from '@/components/ui/misc'
import { auditLog, moderationQueue } from '@/data/account'
import { buildings } from '@/data/buildings'
import { listings } from '@/data/listings'
import {
  getActiveListings,
  getArea,
  getListingById,
  getListingsForUser,
  getReviewsByUser,
  getUser,
} from '@/data/queries'
import { users } from '@/data/users'
import { formatDate, formatPrice, formatTime } from '@/lib/format'
import type {
  Building,
  ListingStatus,
  ListingView,
  ModerationKind,
  ModerationStatus,
  User,
} from '@/types/domain'

// Backend: moderarea și lista de utilizatori lucrează pe datele demo, doar local.

function AdminHeader({ title, text }: { title: string; text?: string }) {
  return (
    <div className='mb-6'>
      <title>{`${title} · Admin · Locuința.md`}</title>
      <p className='mb-2 flex items-center gap-2 eyebrow'>
        <span className='h-px w-6 bg-brand-600' aria-hidden /> Administrare
      </p>
      <h1 className='text-3xl font-bold sm:text-4xl'>{title}</h1>
      {text && <p className='mt-2 text-muted'>{text}</p>}
    </div>
  )
}

const kindLabel: Record<ModerationKind, string> = {
  listing: 'Anunț',
  review: 'Recenzie',
  report: 'Raportare',
  document: 'Document',
}

export function AdminOverviewPage() {
  const waiting = moderationQueue.filter((item) => item.status === 'waiting')
  const stats = [
    { icon: ListChecks, label: 'De moderat', value: waiting.length, to: '/admin/moderare' },
    {
      icon: Flag,
      label: 'Raportări deschise',
      value: waiting.filter((item) => item.kind === 'report').length,
      to: '/admin/moderare',
    },
    { icon: Users, label: 'Utilizatori', value: users.length, to: '/admin/utilizatori' },
    {
      icon: ExternalLink,
      label: 'Anunțuri active',
      value: getActiveListings().length,
      to: '/chirie',
    },
  ]

  return (
    <>
      <AdminHeader title='Prezentare' />
      <ul className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
        {stats.map(({ icon: Icon, label, value, to }) => (
          <li key={label}>
            <Link
              to={to}
              className='block rounded-2xl border border-line bg-white p-4 hover:border-brand-600'
            >
              <Icon className='size-5 text-brand-700' aria-hidden />
              <p className='mt-3 text-2xl font-bold'>{value}</p>
              <p className='text-sm text-muted'>{label}</p>
            </Link>
          </li>
        ))}
      </ul>
      <h2 className='mt-8 mb-3 font-bold'>Prioritare</h2>
      <ul className='space-y-2'>
        {waiting
          .filter((item) => item.priority === 'high')
          .map((item) => (
            <li key={item.id}>
              <Link
                to='/admin/moderare'
                className='flex items-center gap-3 rounded-xl border border-line bg-white p-4 text-sm hover:bg-canvas'
              >
                <Badge tone='danger'>{kindLabel[item.kind]}</Badge>
                <span className='font-semibold'>{item.title}</span>
              </Link>
            </li>
          ))}
      </ul>
    </>
  )
}

const statusTone: Record<ModerationStatus, BadgeTone> = {
  waiting: 'warning',
  approved: 'success',
  rejected: 'neutral',
}
const statusLabel: Record<ModerationStatus, string> = {
  waiting: 'În așteptare',
  approved: 'Aprobat',
  rejected: 'Respins',
}

export function ModerationPage() {
  const [items, setItems] = useState(moderationQueue)
  const [filter, setFilter] = useState<ModerationStatus>('waiting')
  const shown = items.filter((item) => item.status === filter)
  const decide = (id: string, status: ModerationStatus) =>
    setItems(items.map((item) => (item.id === id ? { ...item, status } : item)))

  return (
    <>
      <AdminHeader
        title='Moderare'
        text='Anunțuri, recenzii, documente și raportări trimise de utilizatori.'
      />
      <Segmented
        label='Stare'
        value={filter}
        onChange={setFilter}
        options={(['waiting', 'approved', 'rejected'] as const).map((value) => ({
          value,
          label: `${statusLabel[value]} (${items.filter((item) => item.status === value).length})`,
        }))}
        className='mb-5'
      />
      {shown.length === 0 ? (
        <EmptyState icon={ListChecks} title='Nimic aici' text='Lista e goală.' />
      ) : (
        <ul className='space-y-3'>
          {shown.map((item) => (
            <li key={item.id}>
              <Card className='p-4'>
                <div className='flex flex-wrap items-center gap-2'>
                  <Badge tone={item.priority === 'high' ? 'danger' : 'neutral'}>
                    {kindLabel[item.kind]}
                  </Badge>
                  <p className='font-semibold'>{item.title}</p>
                  <Badge tone={statusTone[item.status]} className='ml-auto'>
                    {statusLabel[item.status]}
                  </Badge>
                </div>
                <p className='mt-2 text-sm text-muted'>{item.details}</p>
                <div className='mt-3 flex flex-wrap items-center gap-3 text-sm'>
                  <span className='text-muted'>
                    {item.submittedBy} · {formatDate(item.submittedAt)}
                  </span>
                  <Link to={item.link} className='font-semibold text-brand-700 hover:underline'>
                    Deschide
                  </Link>
                  {item.status === 'waiting' && (
                    <span className='ml-auto flex gap-2'>
                      <Button size='sm' onClick={() => decide(item.id, 'approved')}>
                        Aprobă
                      </Button>
                      <Button
                        variant='secondary'
                        size='sm'
                        onClick={() => decide(item.id, 'rejected')}
                      >
                        Respinge
                      </Button>
                    </span>
                  )}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export function UsersPage() {
  const toast = useToast()
  const [suspended, setSuspended] = useState<Record<string, boolean>>({})
  const [target, setTarget] = useState<User | null>(null)

  const suspend = (event: FormEvent) => {
    event.preventDefault()
    if (!target) return
    // Backend: suspendă contul, ascunde anunțurile lui și scrie în jurnalul de audit.
    setSuspended({ ...suspended, [target.id]: true })
    toast(`Contul lui ${target.name} a fost suspendat`)
    setTarget(null)
  }

  return (
    <>
      <AdminHeader title='Utilizatori' text='Conturile de pe platformă și starea lor.' />
      <div className='overflow-x-auto rounded-[18px] border border-line bg-white shadow-xs'>
        <table className='w-full min-w-[760px] text-sm'>
          <thead className='text-left text-xs text-muted uppercase'>
            <tr>
              <th className='p-4 font-semibold'>Nume</th>
              <th className='p-4 font-semibold'>Tip</th>
              <th className='p-4 font-semibold'>Anunțuri</th>
              <th className='p-4 font-semibold'>Recenzii</th>
              <th className='p-4 font-semibold'>Membru din</th>
              <th className='p-4 font-semibold'>Stare</th>
              <th className='p-4 font-semibold'>
                <span className='sr-only'>Acțiuni</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className='border-t border-line'>
                <td className='p-4'>
                  <span className='flex items-center gap-3'>
                    <Avatar initials={user.initials} size='sm' />
                    <span>
                      <span className='block font-semibold'>{user.name}</span>
                      <span className='block text-xs text-muted'>{user.email}</span>
                    </span>
                  </span>
                </td>
                <td className='p-4'>
                  {user.isAdmin ? (
                    <Badge tone='dark'>Admin</Badge>
                  ) : user.type === 'agent' ? (
                    <Badge tone='brand'>Agent · {user.agency}</Badge>
                  ) : (
                    'Persoană'
                  )}
                </td>
                <td className='p-4'>{getListingsForUser(user.id).length}</td>
                <td className='p-4'>{getReviewsByUser(user).length}</td>
                <td className='p-4'>{formatDate(user.memberSince)}</td>
                <td className='p-4'>
                  {suspended[user.id] ? (
                    <Badge tone='danger'>Suspendat</Badge>
                  ) : (
                    <Badge tone='success'>Activ</Badge>
                  )}
                </td>
                <td className='p-4 text-right'>
                  {!user.isAdmin &&
                    (suspended[user.id] ? (
                      <Button
                        variant='secondary'
                        size='sm'
                        onClick={() => {
                          // Backend: reactivează contul.
                          setSuspended({ ...suspended, [user.id]: false })
                          toast(`Contul lui ${user.name} este din nou activ`)
                        }}
                      >
                        Reactivează
                      </Button>
                    ) : (
                      <Button variant='ghost' size='sm' onClick={() => setTarget(user)}>
                        Suspendă
                      </Button>
                    ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        open={target !== null}
        onClose={() => setTarget(null)}
        title={`Suspendă contul lui ${target?.name ?? ''}`}
        description='Persoana nu mai poate intra în cont, iar anunțurile ei sunt ascunse până la reactivare.'
      >
        <form onSubmit={suspend} className='space-y-4'>
          <Field label='Motivul' hint='Îl primește pe email și rămâne în jurnalul de audit.'>
            <Textarea required minLength={10} rows={3} />
          </Field>
          <Button type='submit' variant='danger' block>
            Suspendă contul
          </Button>
        </form>
      </Modal>
    </>
  )
}

const listingStatusLabel: Record<ListingStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Activ', tone: 'success' },
  pending: { label: 'În verificare', tone: 'warning' },
  draft: { label: 'Ciornă', tone: 'neutral' },
  closed: { label: 'Închis', tone: 'dark' },
}

export function ListingsAdminPage() {
  const toast = useToast()
  const all = listings
    .map((listing) => getListingById(listing.id))
    .filter((view): view is ListingView => Boolean(view))
  const [statuses, setStatuses] = useState<Record<string, ListingStatus>>(() =>
    Object.fromEntries(all.map(({ listing }) => [listing.id, listing.status])),
  )
  const [filter, setFilter] = useState<ListingStatus | 'all'>('all')
  const shown = all.filter(({ listing }) => filter === 'all' || statuses[listing.id] === filter)

  const setStatus = (id: string, status: ListingStatus) => {
    // Backend: schimbă starea anunțului și anunță proprietarul.
    setStatuses({ ...statuses, [id]: status })
    toast(status === 'closed' ? 'Anunțul a fost suspendat' : 'Anunțul este activ')
  }

  return (
    <>
      <AdminHeader title='Anunțuri' text='Toate anunțurile, cu starea lor și cine le-a publicat.' />
      <Segmented
        label='Starea anunțurilor'
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: `Toate (${all.length})` },
          ...(['active', 'pending', 'closed'] as const).map((value) => ({
            value,
            label: `${listingStatusLabel[value].label} (${all.filter(({ listing }) => statuses[listing.id] === value).length})`,
          })),
        ]}
        className='mb-5'
      />
      <div className='overflow-x-auto rounded-[18px] border border-line bg-white shadow-xs'>
        <table className='w-full min-w-[760px] text-sm'>
          <thead className='text-left text-xs text-muted uppercase'>
            <tr>
              <th className='p-4 font-semibold'>Anunț</th>
              <th className='p-4 font-semibold'>Publicat de</th>
              <th className='p-4 font-semibold'>Stare</th>
              <th className='p-4 font-semibold'>Vizualizări</th>
              <th className='p-4 font-semibold'>Acte</th>
              <th className='p-4 font-semibold'>
                <span className='sr-only'>Acțiuni</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map(({ listing, building }) => {
              const status = statuses[listing.id]
              return (
                <tr key={listing.id} className='border-t border-line'>
                  <td className='p-4'>
                    <Link to={`/anunt/${listing.slug}`} className='font-bold hover:underline'>
                      {building.address}
                    </Link>
                    <span className='block text-xs text-muted'>
                      {listing.id} · {formatPrice(listing.price, listing.type)}
                    </span>
                  </td>
                  <td className='p-4'>{getUser(listing.contactId)?.name}</td>
                  <td className='p-4'>
                    <Badge tone={listingStatusLabel[status].tone}>
                      {listingStatusLabel[status].label}
                    </Badge>
                  </td>
                  <td className='p-4'>{listing.views}</td>
                  <td className='p-4'>{listing.verified ? 'Verificate' : 'Neverificate'}</td>
                  <td className='p-4 text-right'>
                    {status === 'closed' ? (
                      <Button
                        variant='secondary'
                        size='sm'
                        onClick={() => setStatus(listing.id, 'active')}
                      >
                        Reactivează
                      </Button>
                    ) : status === 'pending' ? (
                      <ButtonLink to='/admin/moderare' variant='secondary' size='sm'>
                        Moderează
                      </ButtonLink>
                    ) : (
                      <Button
                        variant='ghost'
                        size='sm'
                        onClick={() => setStatus(listing.id, 'closed')}
                      >
                        Suspendă
                      </Button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </>
  )
}

/* ---------- Audit log ---------- */

export function AuditPage() {
  return (
    <>
      <AdminHeader
        title='Jurnal de audit'
        text='Fiecare decizie a moderatorilor, cu cine a luat-o și când. Intrările nu se pot șterge.'
      />
      <ol className='relative space-y-3 border-l border-line pl-6'>
        {auditLog.map((entry) => (
          <li key={entry.id} className='relative'>
            <span
              className='absolute top-5 -left-[29px] size-2.5 rounded-full bg-brand-600 ring-4 ring-canvas'
              aria-hidden
            />
            <Card className='flex flex-wrap items-center gap-x-4 gap-y-1 p-4'>
              <p className='min-w-0 flex-1'>
                <span className='font-semibold'>{getUser(entry.actorId)?.name}</span>{' '}
                <span className='text-muted'>{entry.action.toLowerCase()}:</span>{' '}
                {entry.link ? (
                  <Link to={entry.link} className='font-semibold hover:underline'>
                    {entry.target}
                  </Link>
                ) : (
                  <span className='font-semibold'>{entry.target}</span>
                )}
              </p>
              <time dateTime={entry.at} className='text-xs text-muted'>
                {formatDate(entry.at)}, {formatTime(entry.at)}
              </time>
            </Card>
          </li>
        ))}
      </ol>
    </>
  )
}

/* ---------- Buildings ---------- */

type BuildingEdit = Pick<Building, 'manager' | 'heating' | 'parking' | 'elevators'>

export function BuildingsAdminPage() {
  const toast = useToast()
  const [edits, setEdits] = useState<Record<string, BuildingEdit>>({})
  const [editing, setEditing] = useState<Building | null>(null)
  const current = (building: Building): BuildingEdit => edits[building.id] ?? building

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editing) return
    const form = new FormData(event.currentTarget)
    // Backend: salvează datele blocului și scrie modificarea în jurnalul de audit.
    setEdits({
      ...edits,
      [editing.id]: {
        manager: String(form.get('manager')),
        heating: String(form.get('heating')),
        parking: String(form.get('parking')),
        elevators: Number(form.get('elevators')),
      },
    })
    toast('Datele blocului au fost salvate')
    setEditing(null)
  }

  return (
    <>
      <AdminHeader
        title='Blocuri'
        text='Datele de bază ale clădirilor, folosite de toate anunțurile și locuințele din ele.'
      />
      <div className='overflow-x-auto rounded-[18px] border border-line bg-white shadow-xs'>
        <table className='w-full min-w-[760px] text-sm'>
          <thead className='text-left text-xs text-muted uppercase'>
            <tr>
              <th className='p-4 font-semibold'>Bloc</th>
              <th className='p-4 font-semibold'>Zonă</th>
              <th className='p-4 font-semibold'>An · etaje</th>
              <th className='p-4 font-semibold'>Administrator</th>
              <th className='p-4 font-semibold'>Probleme deschise</th>
              <th className='p-4 font-semibold'>
                <span className='sr-only'>Acțiuni</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {buildings.map((building) => {
              const open = building.issues.filter((issue) => issue.status !== 'resolved').length
              return (
                <tr key={building.id} className='border-t border-line'>
                  <td className='p-4'>
                    <Link to={`/bloc/${building.slug}`} className='font-bold hover:underline'>
                      {building.name}
                    </Link>
                    <span className='block text-xs text-muted'>{building.address}</span>
                  </td>
                  <td className='p-4'>{getArea(building.district)?.name}</td>
                  <td className='p-4'>
                    {building.yearBuilt} · {building.floors}
                  </td>
                  <td className='p-4'>{current(building).manager}</td>
                  <td className='p-4'>
                    {open > 0 ? (
                      <Badge tone='warning'>{open}</Badge>
                    ) : (
                      <span className='text-muted'>—</span>
                    )}
                  </td>
                  <td className='p-4 text-right'>
                    <Button variant='secondary' size='sm' onClick={() => setEditing(building)}>
                      Editează
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing?.name ?? ''}
        description={editing?.address}
      >
        {editing && (
          <form key={editing.id} onSubmit={save} className='space-y-4'>
            <Field label='Administrator'>
              <Input name='manager' required defaultValue={current(editing).manager} />
            </Field>
            <Field label='Încălzire'>
              <Input name='heating' required defaultValue={current(editing).heating} />
            </Field>
            <Field label='Parcare'>
              <Input name='parking' required defaultValue={current(editing).parking} />
            </Field>
            <Field label='Ascensoare'>
              <Input
                name='elevators'
                type='number'
                min={0}
                max={10}
                required
                defaultValue={current(editing).elevators}
              />
            </Field>
            <Button type='submit' block>
              Salvează
            </Button>
          </form>
        )}
      </Modal>
    </>
  )
}
