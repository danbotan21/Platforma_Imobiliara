import {
  BadgeCheck,
  CalendarPlus,
  Clock,
  HandCoins,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useSession } from '@/app/session'
import { useToast } from '@/app/toast'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { Avatar } from '@/components/ui/misc'
import { getUser } from '@/data/queries'
import { formatEuro, formatPercent, formatPrice, percentChange } from '@/lib/format'
import type { ListingView } from '@/types/domain'

type Dialog = 'visit' | 'message' | 'offer' | null

/** Price, contact person and the three ways to get in touch. */
export function ContactPanel({ view }: { view: ListingView }) {
  const { listing, unit } = view
  const contact = getUser(listing.contactId)
  const { user } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const [dialog, setDialog] = useState<Dialog>(null)
  const isOwnListing = user?.id === listing.contactId
  const change = listing.previousPrice
    ? percentChange(listing.previousPrice, listing.price)
    : undefined

  // Contacting someone needs an account; send guests to sign in and bring them back.
  const open = (next: Dialog) => {
    if (!user) navigate(`/autentificare?next=${encodeURIComponent(location.pathname)}`)
    else setDialog(next)
  }

  return (
    <div className='relative overflow-hidden rounded-[22px] border border-line bg-white p-6 shadow-pop'>
      <span
        className='absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-600 via-sky-400 to-accent'
        aria-hidden
      />
      <p className='text-sm font-bold text-muted'>
        {listing.type === 'rent' ? 'Condiții de închiriere' : 'Preț de vânzare'}
      </p>
      <p className='mt-2 font-display text-4xl font-bold tracking-tight text-ink-strong'>
        {formatPrice(listing.price, listing.type)}
      </p>
      <p className='mt-1 text-sm text-muted'>
        {listing.type === 'sale' && `${formatEuro(Math.round(listing.price / unit.area))}/m² · `}
        {change !== undefined && listing.previousPrice && (
          <>
            anterior {formatPrice(listing.previousPrice, listing.type)}{' '}
            <span className={change < 0 ? 'font-semibold text-emerald-700' : ''}>
              ({formatPercent(change)})
            </span>
          </>
        )}
      </p>

      {listing.rent && (
        <dl className='mt-4 space-y-2 border-t border-line pt-4 text-sm'>
          <Row label='Garanție' value={formatEuro(listing.rent.deposit)} />
          <Row
            label='Comision'
            value={listing.rent.commission ? formatEuro(listing.rent.commission) : 'Fără comision'}
          />
          <Row
            label='Utilități estimate'
            value={`${formatEuro(listing.rent.utilitiesEstimate[0])}–${listing.rent.utilitiesEstimate[1]}/lună`}
          />
        </dl>
      )}

      {listing.status === 'active' ? (
        isOwnListing ? (
          <p className='mt-5 rounded-xl bg-brand-50 p-3 text-sm text-brand-800'>
            Acesta este anunțul tău. Cererile apar în contul tău.
          </p>
        ) : (
          <div className='mt-5 space-y-2'>
            <Button block onClick={() => open('visit')}>
              <CalendarPlus /> Programează o vizionare
            </Button>
            <Button block variant='secondary' onClick={() => open('message')}>
              <MessageSquare /> Trimite un mesaj
            </Button>
            {listing.type === 'sale' && (
              <Button block variant='ghost' onClick={() => open('offer')}>
                <HandCoins /> Fă o ofertă de preț
              </Button>
            )}
          </div>
        )
      ) : (
        <p className='mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900'>
          Anunțul nu mai este activ. Istoricul locuinței rămâne disponibil.
        </p>
      )}

      {contact && (
        <div className='mt-5 flex items-center gap-3 border-t border-line pt-5'>
          <Avatar initials={contact.initials} />
          <div className='min-w-0 text-sm'>
            <p className='flex items-center gap-1 font-semibold'>
              <Link to={`/profil/${contact.id}`} className='hover:underline'>
                {contact.name}
              </Link>
              {contact.verified && (
                <BadgeCheck className='size-4 text-brand-600' aria-label='Identitate verificată' />
              )}
            </p>
            <p className='text-muted'>
              {contact.type === 'agent' ? `Agent · ${contact.agency}` : 'Proprietar'}
            </p>
            <p className='flex items-center gap-1 text-xs text-muted'>
              <Clock className='size-3' aria-hidden /> Răspunde {contact.responseTime}
            </p>
          </div>
        </div>
      )}

      <p className='mt-5 flex gap-2 text-xs text-muted'>
        <ShieldAlert className='size-4 shrink-0' aria-hidden />
        Nu trimite bani înainte de vizionare și de verificarea actelor de proprietate.
      </p>

      <VisitDialog open={dialog === 'visit'} onClose={() => setDialog(null)} />
      <MessageDialog
        open={dialog === 'message'}
        onClose={() => setDialog(null)}
        name={contact?.name ?? ''}
      />
      <OfferDialog
        open={dialog === 'offer'}
        onClose={() => setDialog(null)}
        price={listing.price}
      />
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className='flex justify-between gap-4'>
      <dt className='text-muted'>{label}</dt>
      <dd className='font-semibold'>{value}</dd>
    </div>
  )
}

/** Next 7 days, starting tomorrow, as ISO dates. */
function nextDays() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index + 1)
    return {
      value: date.toISOString().slice(0, 10),
      label: date.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' }),
    }
  })
}

function useDemoSubmit(onClose: () => void, message: string) {
  const toast = useToast()
  return (event: FormEvent) => {
    event.preventDefault()
    // Backend: send the request. The demo only confirms it.
    onClose()
    toast(message)
  }
}

function VisitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const submit = useDemoSubmit(onClose, 'Cererea de vizionare a fost trimisă')
  return (
    <Modal
      open={open}
      onClose={onClose}
      title='Programează o vizionare'
      description='Proprietarul confirmă ora sau propune alta.'
    >
      <form onSubmit={submit} className='space-y-4'>
        <div className='grid grid-cols-2 gap-3'>
          <Field label='Ziua'>
            <Select required>
              {nextDays().map((day) => (
                <option key={day.value} value={day.value}>
                  {day.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label='Ora'>
            <Select required defaultValue='18:00'>
              {['09:00', '11:00', '13:00', '15:00', '17:00', '18:00', '19:00'].map((time) => (
                <option key={time}>{time}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label='Mesaj (opțional)'>
          <Textarea placeholder='De exemplu: câte persoane vin, dacă aveți animale…' />
        </Field>
        <Button type='submit' block>
          Trimite cererea
        </Button>
      </form>
    </Modal>
  )
}

function MessageDialog({
  open,
  onClose,
  name,
}: {
  open: boolean
  onClose: () => void
  name: string
}) {
  const submit = useDemoSubmit(onClose, 'Mesajul a fost trimis')
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Mesaj pentru ${name}`}
      description='Conversația continuă în contul tău, la Mesaje.'
    >
      <form onSubmit={submit} className='space-y-4'>
        <Field label='Mesaj'>
          <Textarea required minLength={10} placeholder='Bună ziua! Aș vrea să aflu…' />
        </Field>
        <Button type='submit' block>
          Trimite mesajul
        </Button>
      </form>
    </Modal>
  )
}

function OfferDialog({
  open,
  onClose,
  price,
}: {
  open: boolean
  onClose: () => void
  price: number
}) {
  const submit = useDemoSubmit(onClose, 'Oferta a fost trimisă vânzătorului')
  return (
    <Modal
      open={open}
      onClose={onClose}
      title='Fă o ofertă de preț'
      description={`Prețul cerut este ${formatEuro(price)}. Oferta nu te obligă la cumpărare.`}
    >
      <form onSubmit={submit} className='space-y-4'>
        <Field label='Suma oferită (€)'>
          <Input
            type='number'
            required
            min={Math.round(price * 0.5)}
            max={price}
            defaultValue={Math.round(price * 0.95)}
            inputMode='numeric'
          />
        </Field>
        <Field label='Detalii (opțional)'>
          <Textarea placeholder='De exemplu: plata integrală, credit ipotecar aprobat…' />
        </Field>
        <Button type='submit' block>
          Trimite oferta
        </Button>
      </form>
    </Modal>
  )
}
