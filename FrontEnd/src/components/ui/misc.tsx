import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

export function Avatar({
  initials,
  size = 'md',
  className,
}: {
  initials: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const sizes = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-14 text-lg' }
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-800',
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  )
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('rounded-[18px] border border-line bg-white shadow-xs', className)}>
      {children}
    </div>
  )
}

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  text: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, text, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center',
        className,
      )}
    >
      <span className='mb-4 flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand-700'>
        <Icon className='size-6' aria-hidden />
      </span>
      <h2 className='text-lg font-bold'>{title}</h2>
      <p className='mt-1 max-w-md text-sm text-muted'>{text}</p>
      {action && <div className='mt-5'>{action}</div>}
    </div>
  )
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav aria-label='Unde te afli'>
      <ol className='flex flex-wrap items-center gap-1 text-sm text-muted'>
        {items.map((item, index) => (
          <li key={item.label} className='flex items-center gap-1'>
            {index > 0 && <ChevronRight className='size-3.5' aria-hidden />}
            {item.to ? (
              <Link to={item.to} className='hover:text-ink hover:underline'>
                {item.label}
              </Link>
            ) : (
              <span aria-current='page' className='font-medium text-ink'>
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** A label/value pair, used in fact grids. */
export function Fact({
  label,
  value,
  className,
}: {
  label: string
  value: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <dt className='text-xs text-muted'>{label}</dt>
      <dd className='mt-0.5 font-semibold'>{value}</dd>
    </div>
  )
}

export function SectionTitle({
  eyebrow,
  title,
  text,
  action,
  size = 'md',
}: {
  /** Small uppercase label above the title. */
  eyebrow?: string
  title: string
  text?: string
  action?: ReactNode
  size?: 'md' | 'lg'
}) {
  return (
    <div className='mb-6 flex flex-wrap items-end justify-between gap-3'>
      <div className='max-w-2xl'>
        {eyebrow && (
          <p className='mb-2 flex items-center gap-2 eyebrow'>
            <span className='h-px w-6 bg-brand-600' aria-hidden /> {eyebrow}
          </p>
        )}
        <h2 className={size === 'lg' ? 'text-3xl font-bold sm:text-4xl' : 'text-2xl font-bold'}>
          {title}
        </h2>
        {text && <p className='mt-2 text-muted'>{text}</p>}
      </div>
      {action}
    </div>
  )
}
