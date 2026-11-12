import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeTone =
  'neutral' | 'brand' | 'rent' | 'sale' | 'success' | 'warning' | 'danger' | 'dark'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-ink/[0.06] text-ink',
  brand: 'bg-brand-50 text-brand-700',
  rent: 'bg-rent-soft text-rent',
  sale: 'bg-sale-soft text-sale',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-800',
  danger: 'bg-red-50 text-red-700',
  dark: 'bg-ink/80 text-white backdrop-blur',
}

export function Badge({
  tone = 'neutral',
  className,
  children,
}: {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
