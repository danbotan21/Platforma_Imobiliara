import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { SectionTitle } from './misc'

/** Building blocks of the detail pages (listing, home, building, area). */

const pillTones = {
  brand: 'border-brand-200 bg-brand-50 text-brand-800',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  neutral: 'border-line bg-white text-ink-strong',
}

export function Pill({ tone, children }: { tone: keyof typeof pillTones; children: ReactNode }) {
  return (
    <span
      className={cn(
        'flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold [&_svg]:size-3.5',
        pillTones[tone],
      )}
    >
      {children}
    </span>
  )
}

/** A small tile with an icon, an uppercase label and a short value. Use inside a <ul>. */
export function StatTile({
  icon,
  label,
  children,
}: {
  icon: ReactNode
  label: string
  children: ReactNode
}) {
  return (
    <li className='flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-xs'>
      <span className='text-brand-700 [&_svg]:size-4' aria-hidden>
        {icon}
      </span>
      <span className='min-w-0'>
        <span className='block text-[11px] font-bold tracking-wider text-muted uppercase'>
          {label}
        </span>
        <span className='block truncate text-sm font-bold text-ink-strong'>{children}</span>
      </span>
    </li>
  )
}

/** A bordered fact: label, big value and an optional hint. Use inside a <dl>. */
export function FactBox({
  label,
  value,
  hint,
}: {
  label: string
  value: ReactNode
  hint?: string
}) {
  return (
    <div className='rounded-2xl border border-line bg-white px-4 py-3.5'>
      <dt className='text-sm text-muted'>{label}</dt>
      <dd className='mt-1 text-lg font-bold text-ink-strong'>{value}</dd>
      {hint && <dd className='text-xs text-muted'>{hint}</dd>}
    </div>
  )
}

export function CheckGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div className='rounded-2xl border border-line bg-canvas p-5'>
      <h3 className='font-bold'>{title}</h3>
      <ul className='mt-3 space-y-2 text-sm text-ink/80'>
        {items.map((item) => (
          <li key={item} className='flex items-start gap-2'>
            <Check className='mt-0.5 size-4 shrink-0 text-brand-600' aria-hidden /> {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The white card at the top of a detail page. */
export function SummaryCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      aria-label='Pe scurt'
      className={cn('rounded-[22px] border border-line bg-white p-6 shadow-card sm:p-8', className)}
    >
      {children}
    </section>
  )
}

/** A page section as a white card with an eyebrow and a title. */
export function Panel({
  id,
  eyebrow,
  title,
  text,
  action,
  className,
  children,
}: {
  id?: string
  eyebrow: string
  title: string
  text?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className={cn(
        'scroll-mt-36 rounded-[22px] border border-line bg-white p-6 shadow-card sm:p-8',
        className,
      )}
    >
      <SectionTitle eyebrow={eyebrow} title={title} text={text} action={action} />
      {children}
    </section>
  )
}
