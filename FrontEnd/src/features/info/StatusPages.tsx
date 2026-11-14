import { Compass, Lock, TriangleAlert, type LucideIcon } from 'lucide-react'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ButtonLink } from '@/components/ui/Button'

function StatusPage({
  icon: Icon,
  code,
  title,
  text,
}: {
  icon: LucideIcon
  code: string
  title: string
  text: string
}) {
  return (
    <div className='container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center'>
      <title>{`${title} · Locuința.md`}</title>
      <span className='flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand-700'>
        <Icon className='size-7' aria-hidden />
      </span>
      <p className='mt-5 text-sm font-semibold text-muted'>{code}</p>
      <h1 className='mt-1 text-3xl font-bold'>{title}</h1>
      <p className='mt-2 max-w-md text-muted'>{text}</p>
      <div className='mt-6 flex flex-wrap justify-center gap-3'>
        <ButtonLink to='/'>Pagina principală</ButtonLink>
        <ButtonLink to='/chirie' variant='secondary'>
          Vezi anunțurile
        </ButtonLink>
      </div>
    </div>
  )
}

export function NotFoundPage() {
  return (
    <StatusPage
      icon={Compass}
      code='404'
      title='Pagina nu există'
      text='Poate anunțul a fost șters sau linkul are o greșeală. Încearcă să cauți din nou.'
    />
  )
}

export function ForbiddenPage() {
  return (
    <StatusPage
      icon={Lock}
      code='403'
      title='Nu ai acces aici'
      text='Această zonă este disponibilă doar moderatorilor platformei.'
    />
  )
}

/** Shown by the router when a page throws while rendering or loading. */
export function ErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  if (import.meta.env.DEV) console.error(error)
  return (
    <StatusPage
      icon={TriangleAlert}
      code='Eroare'
      title='Ceva nu a funcționat'
      text='Reîncarcă pagina. Dacă problema continuă, revino puțin mai târziu.'
    />
  )
}
