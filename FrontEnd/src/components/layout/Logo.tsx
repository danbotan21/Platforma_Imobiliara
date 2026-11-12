import { Link } from 'react-router'
import { cn } from '@/lib/cn'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to='/' className='flex items-center gap-2' aria-label='Locuința.md, pagina principală'>
      <span className='flex size-9 items-center justify-center rounded-xl bg-deep shadow-xs'>
        <svg viewBox='0 0 32 32' className='size-6' aria-hidden>
          <path
            d='M8 15.5 16 9l8 6.5V24a1 1 0 0 1-1 1h-4.5v-5.5h-5V25H9a1 1 0 0 1-1-1z'
            fill='#fff'
          />
        </svg>
      </span>
      <span
        className={cn(
          'font-display text-lg font-bold tracking-[-0.03em]',
          light ? 'text-white' : 'text-ink-strong',
        )}
      >
        Locuința<span className='text-xs text-brand-600'>.md</span>
      </span>
    </Link>
  )
}
