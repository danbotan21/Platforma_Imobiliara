import { Check } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useSession } from '@/app/session'
import { useToast } from '@/app/toast'
import { Logo } from '@/components/layout/Logo'
import { Button, buttonClasses } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { Segmented } from '@/components/ui/Segmented'
import { Avatar } from '@/components/ui/misc'
import { getUser } from '@/data/queries'
import { demoAccounts } from '@/data/users'
import type { AccountType } from '@/types/domain'

function AuthShell({
  title,
  text,
  children,
}: {
  title: string
  text?: string
  children: ReactNode
}) {
  return (
    <div className='bg-linear-to-br from-canvas via-white to-brand-50/60'>
      <title>{`${title} · Locuința.md`}</title>
      <div className='container-page grid items-center gap-12 py-12 lg:min-h-[calc(100dvh-72px)] lg:grid-cols-[1fr_440px]'>
        <div className='hidden lg:block'>
          <p className='flex items-center gap-2 eyebrow'>
            <span className='h-px w-6 bg-brand-600' aria-hidden /> Un singur cont
          </p>
          <p className='mt-3 font-display text-5xl leading-[1.05] font-bold tracking-[-0.045em] text-ink-strong'>
            Caută, verifică și publică <span className='text-brand-700'>din același loc.</span>
          </p>
          <ul className='mt-8 space-y-3 text-lg text-muted'>
            {[
              'Salvezi căutări și primești alerte',
              'Ceri vizionări și vorbești cu proprietarii',
              'Publici anunțuri și răspunzi la recenzii',
            ].map((item) => (
              <li key={item} className='flex items-center gap-3'>
                <span className='flex size-7 items-center justify-center rounded-full bg-brand-50 text-brand-700'>
                  <Check className='size-4' aria-hidden />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className='relative w-full overflow-hidden rounded-[22px] border border-line bg-white p-6 shadow-pop sm:p-8'>
          <span
            className='absolute inset-x-0 top-0 h-1 bg-linear-to-r from-brand-600 via-sky-400 to-accent'
            aria-hidden
          />
          <Logo />
          <h1 className='mt-6 text-3xl font-bold'>{title}</h1>
          {text && <p className='mt-1 text-muted'>{text}</p>}
          <div className='mt-6'>{children}</div>
        </div>
      </div>
    </div>
  )
}

/** Only allow redirects inside the app, never to another site. */
function useNextPath() {
  const [params] = useSearchParams()
  const next = params.get('next') ?? ''
  return next.startsWith('/') && !next.startsWith('//') ? next : '/cont'
}

export function SignInPage() {
  const { user, signIn } = useSession()
  const navigate = useNavigate()
  const next = useNextPath()
  const toast = useToast()

  if (user) return <Navigate to={next} replace />

  const enterAs = (userId: string) => {
    signIn(userId)
    navigate(next, { replace: true })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Backend: verifică emailul și parola. Până atunci intră în contul demo al Anei.
    toast('Autentificarea reală nu există încă. Ai intrat în contul demo.')
    enterAs('u-ana')
  }

  return (
    <AuthShell
      title='Intră în cont'
      text='Ca să salvezi căutări, să ceri vizionări și să publici anunțuri.'
    >
      <form onSubmit={submit} className='space-y-4'>
        <Field label='Email'>
          <Input type='email' autoComplete='email' required />
        </Field>
        <Field label='Parolă'>
          <Input type='password' autoComplete='current-password' required />
        </Field>
        <div className='text-right text-sm'>
          <Link to='/parola-uitata' className='font-medium text-brand-700 hover:underline'>
            Ai uitat parola?
          </Link>
        </div>
        <Button type='submit' block>
          Intră
        </Button>
      </form>

      <div className='mt-6 border-t border-line pt-6'>
        <p className='text-sm font-semibold'>Conturi demo</p>
        <p className='text-xs text-muted'>
          Intră direct, fără parolă, ca să vezi fiecare tip de cont.
        </p>
        <ul className='mt-3 grid gap-2'>
          {demoAccounts.map(({ userId, label }) => {
            const demo = getUser(userId)
            if (!demo) return null
            return (
              <li key={userId}>
                <button
                  type='button'
                  onClick={() => enterAs(userId)}
                  className='flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left hover:border-brand-600 hover:bg-brand-50'
                >
                  <Avatar initials={demo.initials} size='sm' />
                  <span className='min-w-0'>
                    <span className='block text-sm font-semibold'>{demo.name}</span>
                    <span className='block text-xs text-muted'>{label}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <p className='mt-6 text-center text-sm text-muted'>
        Nu ai cont?{' '}
        <Link to='/inregistrare' className='font-semibold text-brand-700 hover:underline'>
          Creează unul
        </Link>
      </p>
    </AuthShell>
  )
}

export function RegisterPage() {
  const [type, setType] = useState<AccountType>('person')
  const { signIn } = useSession()
  const navigate = useNavigate()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    // Backend: creează contul și trimite emailul de confirmare.
    signIn(type === 'agent' ? 'u-irina' : 'u-ana')
    navigate('/confirma-email', { replace: true })
  }

  return (
    <AuthShell title='Creează un cont' text='Un singur cont pentru căutat, închiriat și publicat.'>
      <form onSubmit={submit} className='space-y-4'>
        <Segmented
          label='Tipul contului'
          value={type}
          onChange={setType}
          options={[
            { value: 'person', label: 'Persoană fizică' },
            { value: 'agent', label: 'Agent imobiliar' },
          ]}
          className='w-full'
        />
        <Field label='Nume și prenume'>
          <Input autoComplete='name' required />
        </Field>
        {type === 'agent' && (
          <Field label='Agenția' hint='Contul de agent este verificat de echipa noastră.'>
            <Input autoComplete='organization' required />
          </Field>
        )}
        <Field label='Email'>
          <Input type='email' autoComplete='email' required />
        </Field>
        <Field label='Parolă' hint='Cel puțin 8 caractere.'>
          <Input type='password' autoComplete='new-password' minLength={8} required />
        </Field>
        <p className='text-xs text-muted'>
          Continuând, accepți{' '}
          <Link to='/termeni' className='underline'>
            termenii
          </Link>{' '}
          și{' '}
          <Link to='/confidentialitate' className='underline'>
            politica de confidențialitate
          </Link>
          .
        </p>
        <Button type='submit' block>
          Creează contul
        </Button>
      </form>
      <p className='mt-6 text-center text-sm text-muted'>
        Ai deja cont?{' '}
        <Link to='/autentificare' className='font-semibold text-brand-700 hover:underline'>
          Intră
        </Link>
      </p>
    </AuthShell>
  )
}

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('')
  const [email, setEmail] = useState('')

  return (
    <AuthShell title='Resetează parola' text='Îți trimitem un link pentru o parolă nouă.'>
      {sentTo ? (
        <p className='rounded-xl bg-brand-50 p-4 text-sm' role='status'>
          Dacă există un cont pentru <strong>{sentTo}</strong>, vei primi un email în câteva minute.
          {/* Backend: linkul real vine pe email; în demo îl deschizi de aici. */}
          <Link
            to='/resetare-parola?cod=demo'
            className='mt-2 block font-semibold text-brand-700 hover:underline'
          >
            Deschide linkul din email (demo)
          </Link>
        </p>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            // Backend: trimite emailul de resetare.
            setSentTo(email)
          }}
          className='space-y-4'
        >
          <Field label='Email'>
            <Input
              type='email'
              autoComplete='email'
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Button type='submit' block>
            Trimite linkul
          </Button>
        </form>
      )}
      <p className='mt-6 text-center text-sm'>
        <Link to='/autentificare' className='font-semibold text-brand-700 hover:underline'>
          ← Înapoi la autentificare
        </Link>
      </p>
    </AuthShell>
  )
}

/** Opened from the link in the reset email. The code in the link proves who asked. */
export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [error, setError] = useState('')
  const code = params.get('cod')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (form.get('password') !== form.get('repeat')) {
      setError('Parolele nu coincid.')
      return
    }
    // Backend: verifică codul, salvează parola nouă și închide celelalte sesiuni.
    toast('Parola a fost schimbată. Intră cu parola nouă.')
    navigate('/autentificare', { replace: true })
  }

  if (!code) {
    return (
      <AuthShell title='Linkul nu mai este valid' text='Linkurile de resetare expiră după o oră.'>
        <Link to='/parola-uitata' className={buttonClasses({ block: true })}>
          Cere un link nou
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title='Alege o parolă nouă'
      text='Cel puțin 8 caractere, pe care nu le folosești în altă parte.'
    >
      <form onSubmit={submit} className='space-y-4'>
        <Field label='Parola nouă'>
          <Input
            name='password'
            type='password'
            autoComplete='new-password'
            minLength={8}
            required
          />
        </Field>
        <Field label='Repetă parola' error={error}>
          <Input
            name='repeat'
            type='password'
            autoComplete='new-password'
            minLength={8}
            required
            onChange={() => setError('')}
          />
        </Field>
        <Button type='submit' block>
          Salvează parola
        </Button>
      </form>
    </AuthShell>
  )
}

/** Opened from the link in the welcome email; without a code it asks to check the inbox. */
export function ConfirmEmailPage() {
  const [params] = useSearchParams()
  const { user } = useSession()
  const toast = useToast()

  if (params.get('cod')) {
    // Backend: verifică codul și marchează emailul ca fiind confirmat.
    return (
      <AuthShell title='Email confirmat' text='Mulțumim! Contul tău este gata de folosit.'>
        <Link to={user ? '/cont' : '/autentificare'} className={buttonClasses({ block: true })}>
          {user ? 'Mergi la contul meu' : 'Intră în cont'}
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title='Verifică emailul'
      text={`Ți-am trimis un link de confirmare${user ? ` la ${user.email}` : ''}.`}
    >
      <div className='space-y-3'>
        <Button
          block
          variant='secondary'
          // Backend: retrimite emailul de confirmare (cel mult o dată pe minut).
          onClick={() => toast('Ți-am trimis din nou emailul')}
        >
          Retrimite emailul
        </Button>
        <Link
          to='/confirma-email?cod=demo'
          className={buttonClasses({ variant: 'ghost', block: true })}
        >
          Deschide linkul din email (demo)
        </Link>
      </div>
    </AuthShell>
  )
}
