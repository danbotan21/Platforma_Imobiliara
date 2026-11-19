import {
  ArrowLeft,
  Building,
  Building2,
  Gauge,
  History,
  ListChecks,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { useSession } from '@/app/session'
import { Avatar } from '@/components/ui/misc'
import { moderationQueue } from '@/data/account'
import { cn } from '@/lib/cn'
import { PageLoadingBar } from './RootLayout'

const links: Array<{ to: string; label: string; icon: LucideIcon; end?: boolean }> = [
  { to: '/admin', label: 'Prezentare', icon: Gauge, end: true },
  { to: '/admin/moderare', label: 'Moderare', icon: ListChecks },
  { to: '/admin/anunturi', label: 'Anunțuri', icon: Building2 },
  { to: '/admin/utilizatori', label: 'Utilizatori', icon: Users },
  { to: '/admin/blocuri', label: 'Blocuri', icon: Building },
  { to: '/admin/jurnal', label: 'Jurnal de audit', icon: History },
]

/** Separate layout for moderators: a work tool, not part of the public site. */
export function AdminLayout() {
  const { user } = useSession()
  const waiting = moderationQueue.filter((item) => item.status === 'waiting').length

  return (
    <div className='min-h-dvh lg:grid lg:grid-cols-[240px_1fr]'>
      <PageLoadingBar />
      <aside className='bg-deep text-white lg:sticky lg:top-0 lg:h-dvh'>
        <div className='flex items-center justify-between px-5 py-4 lg:block'>
          <p className='font-bold'>
            Locuința<span className='text-brand-300'>.md</span>
            <span className='ml-2 rounded bg-white/15 px-1.5 py-0.5 text-xs font-semibold'>
              Admin
            </span>
          </p>
          <Link
            to='/'
            className='flex items-center gap-1.5 text-sm text-white/70 hover:text-white lg:mt-3'
          >
            <ArrowLeft className='size-4' /> Înapoi la site
          </Link>
        </div>
        <nav aria-label='Administrare' className='flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col'>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap',
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/70 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <Icon className='size-4' aria-hidden />
              {label}
              {to === '/admin/moderare' && waiting > 0 && (
                <span className='ml-auto rounded-full bg-amber-400 px-2 text-xs font-bold text-amber-950'>
                  {waiting}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        {user && (
          <div className='hidden items-center gap-3 border-t border-white/10 px-5 py-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:flex'>
            <Avatar initials={user.initials} size='sm' className='bg-white/15 text-white' />
            <div className='text-sm'>
              <p className='font-semibold'>{user.name}</p>
              <p className='text-xs text-white/60'>Moderator</p>
            </div>
          </div>
        )}
      </aside>
      <main className='min-w-0 bg-canvas px-4 py-6 sm:px-8 lg:py-10'>
        <Outlet />
      </main>
      <ScrollRestoration />
    </div>
  )
}
