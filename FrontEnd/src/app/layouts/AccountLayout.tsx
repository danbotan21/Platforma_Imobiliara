import {
  Bell,
  CalendarDays,
  Eye,
  FileCheck2,
  Flag,
  Building2,
  HandCoins,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  Star,
  StarHalf,
  type LucideIcon,
} from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { useSession } from '@/app/session'
import { conversations, notifications } from '@/data/account'
import { cn } from '@/lib/cn'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  badge?: number
}

/**
 * One account for everybody. Everyone can search, save and review;
 * the "Anunțurile mele" group appears only for users who publish.
 */
export function AccountLayout() {
  const { user, isPublisher } = useSession()
  if (!user) return null

  const unread = conversations.filter((conversation) =>
    conversation.unreadFor.includes(user.id),
  ).length

  const unreadNotifications = notifications.filter(
    (item) => item.userId === user.id && !item.read,
  ).length

  const groups: Array<{ title: string; items: NavItem[] }> = [
    {
      title: 'Căutarea mea',
      items: [
        { to: '/cont', label: 'Prezentare', icon: LayoutDashboard, end: true },
        { to: '/cont/notificari', label: 'Notificări', icon: Bell, badge: unreadNotifications },
        { to: '/cont/cautari', label: 'Căutări salvate', icon: Search },
        { to: '/cont/vazute', label: 'Văzute recent', icon: Eye },
        { to: '/cont/vizionari', label: 'Vizionări', icon: CalendarDays },
        { to: '/cont/oferte', label: 'Ofertele mele', icon: HandCoins },
        { to: '/cont/mesaje', label: 'Mesaje', icon: MessageSquare, badge: unread },
        { to: '/cont/recenzii', label: 'Recenziile mele', icon: Star },
        { to: '/cont/raportari', label: 'Raportări', icon: Flag },
      ],
    },
  ]
  if (isPublisher) {
    groups.push({
      title: user.type === 'agent' ? `Portofoliu · ${user.agency}` : 'Anunțurile mele',
      items: [
        { to: '/cont/anunturi', label: 'Anunțuri', icon: Building2 },
        { to: '/cont/cereri', label: 'Cereri primite', icon: Inbox },
        { to: '/cont/recenzii-primite', label: 'Recenzii primite', icon: StarHalf },
        { to: '/cont/documente', label: 'Documente', icon: FileCheck2 },
      ],
    })
  }
  const settings: NavItem = { to: '/cont/setari', label: 'Profil și setări', icon: Settings }
  const allItems = [...groups.flatMap((group) => group.items), settings]

  return (
    <div className='min-h-[calc(100dvh-72px)] bg-canvas'>
      <div className='container-page py-6 lg:py-10'>
        {/* Mobile: one scrollable row of tabs. */}
        <nav aria-label='Contul meu' className='-mx-4 mb-6 overflow-x-auto px-4 lg:hidden'>
          <ul className='flex gap-2'>
            {allItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap',
                      isActive ? 'bg-deep text-white' : 'border border-line bg-white',
                    )
                  }
                >
                  {item.label}
                  {Boolean(item.badge) && (
                    <span className='rounded-full bg-brand-600 px-1.5 text-xs text-white'>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className='lg:grid lg:grid-cols-[250px_1fr] lg:gap-10'>
          <aside className='hidden lg:block'>
            <div className='sticky top-24 rounded-[22px] border border-line bg-white p-4 shadow-xs'>
              <div className='mb-5 flex items-center gap-3 border-b border-line px-1 pb-4'>
                <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-deep text-sm font-bold text-white'>
                  {user.initials}
                </span>
                <div className='min-w-0'>
                  <p className='truncate font-bold text-ink-strong'>{user.name}</p>
                  <p className='text-xs text-muted'>
                    {user.type === 'agent' ? `Agent · ${user.agency}` : 'Cont personal'}
                  </p>
                </div>
              </div>
              <nav aria-label='Contul meu' className='space-y-6'>
                {groups.map((group) => (
                  <div key={group.title}>
                    <h2 className='mb-2 px-3 text-[11px] font-bold tracking-wider text-muted uppercase'>
                      {group.title}
                    </h2>
                    <ul className='space-y-0.5'>
                      {group.items.map((item) => (
                        <SidebarLink key={item.to} item={item} />
                      ))}
                    </ul>
                  </div>
                ))}
                <ul className='border-t border-line pt-4'>
                  <SidebarLink item={settings} />
                </ul>
              </nav>
            </div>
          </aside>

          <div className='min-w-0'>
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}

function SidebarLink({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <li>
      <NavLink
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          cn(
            'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
            isActive ? 'bg-brand-50 font-bold text-brand-800' : 'text-ink/80 hover:bg-canvas',
          )
        }
      >
        <Icon className='size-[18px]' aria-hidden />
        {item.label}
        {Boolean(item.badge) && (
          <span className='ml-auto rounded-full bg-brand-600 px-2 text-xs font-bold text-white'>
            {item.badge}
          </span>
        )}
      </NavLink>
    </li>
  )
}

/** Title block at the top of every account page. */
export function AccountHeader({
  title,
  text,
  action,
}: {
  title: string
  text?: string
  action?: React.ReactNode
}) {
  return (
    <div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
      <div>
        <title>{`${title} · Locuința.md`}</title>
        <p className='mb-2 flex items-center gap-2 eyebrow'>
          <span className='h-px w-6 bg-brand-600' aria-hidden /> Spațiul meu
        </p>
        <h1 className='text-3xl font-bold sm:text-4xl'>{title}</h1>
        {text && <p className='mt-2 text-muted'>{text}</p>}
      </div>
      {action}
    </div>
  )
}
