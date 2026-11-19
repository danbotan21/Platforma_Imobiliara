import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router'
import { CompareTray } from '@/components/layout/CompareTray'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'

/** Task pages (account, forms, address check) are tools, so they get no site footer. */
const pagesWithoutFooter = [
  '/cont',
  '/verifica',
  '/publica',
  '/recenzie',
  '/autentificare',
  '/inregistrare',
  '/parola-uitata',
  '/resetare-parola',
  '/confirma-email',
]

const isUnder = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`)

/** Public pages: header, footer and the floating compare bar. */
export function RootLayout() {
  const { pathname } = useLocation()
  const hideCompareTray = pathname === '/comparatie' || isUnder(pathname, '/cont')
  const showFooter = !pagesWithoutFooter.some((base) => isUnder(pathname, base))

  return (
    <div className='flex min-h-dvh flex-col'>
      <a
        href='#continut'
        className='sr-only z-50 rounded-lg bg-brand-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2'
      >
        Sari la conținut
      </a>
      <PageLoadingBar />
      <Header />
      <main id='continut' className='flex-1'>
        <Outlet />
      </main>
      {showFooter && <Footer />}
      {!hideCompareTray && <CompareTray />}
      <ScrollRestoration />
    </div>
  )
}

/** Thin bar at the top while the next page's code is loading. */
export function PageLoadingBar() {
  const navigation = useNavigation()
  if (navigation.state === 'idle') return null
  return <div className='fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-brand-500' aria-hidden />
}
