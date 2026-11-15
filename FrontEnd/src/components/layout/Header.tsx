import { Columns2, Heart, LogOut, Menu, Plus, Shield, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useSaved } from '@/app/saved'
import { useSession } from '@/app/session'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import { Logo } from './Logo'

const mainLinks = [
  { to: '/chirie', label: 'Închiriază' },
  { to: '/cumpara', label: 'Cumpără' },
  { to: '/verifica', label: 'Verifică o locuință' },
  { to: '/recenzii', label: 'Recenzii' },
]

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'border-b-2 py-2 text-sm font-semibold transition-colors',
    isActive
      ? 'border-brand-600 text-ink-strong'
      : 'border-transparent text-ink/75 hover:text-ink-strong',
  )

const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-semibold',
    isActive ? 'bg-brand-50 text-brand-700' : 'hover:bg-ink/5',
  )

const pillClass =
  'relative flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink shadow-xs hover:border-brand-600'

export function Header() {
  const { favorites, compare } = useSaved()
  const { pathname } = useLocation()
  // The menu remembers the page it was opened on, so it closes by itself after navigation.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const mobileOpen = openOn === pathname

  return (
    <header className='sticky top-0 z-40 border-b border-line bg-white/92 backdrop-blur'>
      <div className='container-page flex h-[72px] items-center gap-10'>
        <Logo />

        <nav aria-label='Navigare principală' className='hidden h-full items-center gap-7 md:flex'>
          {mainLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className='ml-auto flex items-center gap-2'>
          <Link
            to='/comparatie'
            className={cn(pillClass, 'hidden sm:flex')}
            aria-label={`Comparație, ${compare.length} anunțuri`}
          >
            <Columns2 className='size-4 text-brand-700' /> Compară
            {compare.length > 0 && (
              <span className='flex size-5 items-center justify-center rounded-full bg-brand-600 text-[11px] font-bold text-white'>
                {compare.length}
              </span>
            )}
          </Link>
          <Link
            to='/favorite'
            className={cn(pillClass, 'w-10 justify-center px-0')}
            aria-label={`Favorite, ${favorites.length} salvate`}
          >
            <Heart className='size-[18px]' />
            {favorites.length > 0 && (
              <span className='absolute -top-1.5 -right-1.5 flex size-[18px] items-center justify-center rounded-full bg-brand-600 text-[10px] font-bold text-white ring-2 ring-white'>
                {favorites.length}
              </span>
            )}
          </Link>
          <div className='hidden md:block'>
            <UserMenu />
          </div>
          <ButtonLink to='/publica' className='hidden sm:inline-flex'>
            <Plus /> Publică un anunț
          </ButtonLink>
          <button
            type='button'
            className='rounded-lg p-2 hover:bg-ink/5 md:hidden'
            aria-label={mobileOpen ? 'Închide meniul' : 'Deschide meniul'}
            aria-expanded={mobileOpen}
            onClick={() => setOpenOn(mobileOpen ? null : pathname)}
          >
            {mobileOpen ? <X className='size-6' /> : <Menu className='size-6' />}
          </button>
        </div>
      </div>

      {mobileOpen && <MobileMenu />}
    </header>
  )
}

function UserMenu() {
  const { user, isPublisher, signOut } = useSession()
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !ref.current?.contains(event.target as Node)
      ) {
        setOpenOn(null)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  if (!user) {
    return (
      <ButtonLink to='/autentificare' variant='ghost' size='sm'>
        <UserRound /> Intră în cont
      </ButtonLink>
    )
  }

  return (
    <div ref={ref} className='relative'>
      <button
        type='button'
        aria-expanded={open}
        aria-haspopup='menu'
        onClick={() => setOpen(!open)}
        className='flex h-10 items-center gap-2 rounded-xl pr-2 pl-1 text-sm font-semibold text-ink-strong hover:bg-ink/5'
      >
        <span className='flex size-8 items-center justify-center rounded-lg bg-deep text-xs font-bold text-white'>
          {user.initials}
        </span>
        Spațiul meu
      </button>
      {open && (
        <div
          role='menu'
          className='absolute right-0 mt-2 w-60 rounded-xl border border-line bg-white p-1.5 shadow-pop'
        >
          <div className='mb-1 border-b border-line px-3 py-2'>
            <p className='text-sm font-semibold'>{user.name}</p>
            <p className='text-xs text-muted'>{user.email}</p>
          </div>
          <MenuLink to='/cont'>Contul meu</MenuLink>
          <MenuLink to='/cont/mesaje'>Mesaje</MenuLink>
          <MenuLink to='/cont/vizionari'>Vizionări</MenuLink>
          {isPublisher && <MenuLink to='/cont/anunturi'>Anunțurile mele</MenuLink>}
          {user.isAdmin && (
            <MenuLink to='/admin'>
              <Shield className='size-4' /> Administrare
            </MenuLink>
          )}
          <button
            type='button'
            role='menuitem'
            onClick={signOut}
            className='flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-muted hover:bg-ink/5 hover:text-ink'
          >
            <LogOut className='size-4' /> Ieși din cont
          </button>
        </div>
      )}
    </div>
  )
}

function MenuLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      role='menuitem'
      to={to}
      className='flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-ink/5'
    >
      {children}
    </Link>
  )
}

function MobileMenu() {
  const { user, isPublisher, signOut } = useSession()

  return (
    <nav
      aria-label='Meniu'
      className='container-page flex flex-col gap-1 border-t border-line bg-white py-4 md:hidden'
    >
      {mainLinks.map((link) => (
        <NavLink key={link.to} to={link.to} className={mobileLinkClass}>
          {link.label}
        </NavLink>
      ))}
      <NavLink to='/comparatie' className={mobileLinkClass}>
        Comparație
      </NavLink>
      <hr className='my-2 border-line' />
      {user ? (
        <>
          <NavLink to='/cont' end className={mobileLinkClass}>
            Contul meu
          </NavLink>
          <NavLink to='/cont/mesaje' className={mobileLinkClass}>
            Mesaje
          </NavLink>
          {isPublisher && (
            <NavLink to='/cont/anunturi' className={mobileLinkClass}>
              Anunțurile mele
            </NavLink>
          )}
          {user.isAdmin && (
            <NavLink to='/admin' className={mobileLinkClass}>
              Administrare
            </NavLink>
          )}
          <button
            type='button'
            onClick={signOut}
            className='px-3 py-2 text-left text-sm font-semibold text-muted'
          >
            Ieși din cont
          </button>
        </>
      ) : (
        <NavLink to='/autentificare' className={mobileLinkClass}>
          Intră în cont
        </NavLink>
      )}
      <ButtonLink to='/publica' className='mt-2'>
        <Plus /> Publică anunț
      </ButtonLink>
    </nav>
  )
}
