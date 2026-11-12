import { cn } from '@/lib/cn'

interface SegmentedProps<T extends string> {
  label: string
  value: T
  options: Array<{ value: T; label: string; count?: number }>
  onChange: (value: T) => void
  className?: string
}

/** A row of mutually exclusive options (tabs, filters, view switches). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role='radiogroup'
      aria-label={label}
      className={cn('inline-flex rounded-xl bg-ink/[0.05] p-1', className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type='button'
          role='radio'
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition-colors',
            option.value === value ? 'bg-white text-ink shadow-sm' : 'text-muted hover:text-ink',
          )}
        >
          {option.label}
          {option.count !== undefined && (
            <span className='rounded-md bg-ink/[0.07] px-1.5 text-xs'>{option.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
