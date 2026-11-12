import { Star } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatRating } from '@/lib/format'

/** Read-only rating out of 5. */
export function Stars({ value, size = 'sm' }: { value: number; size?: 'sm' | 'md' }) {
  return (
    <span className='inline-flex' role='img' aria-label={`${formatRating(value)} din 5`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <Star
          key={step}
          aria-hidden
          className={cn(
            size === 'sm' ? 'size-3.5' : 'size-5',
            value >= step - 0.25 ? 'fill-amber-400 text-amber-400' : 'fill-line text-line',
          )}
        />
      ))}
    </span>
  )
}

/** Clickable 1–5 rating, used in the review form. */
export function StarInput({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (value: number) => void
}) {
  return (
    <div className='flex items-center justify-between gap-4'>
      <span className='text-sm font-medium'>{label}</span>
      <fieldset className='flex'>
        <legend className='sr-only'>{label}</legend>
        {[1, 2, 3, 4, 5].map((step) => (
          <label
            key={step}
            className='cursor-pointer rounded p-0.5 has-focus-visible:ring-2 has-focus-visible:ring-brand-600'
          >
            <input
              type='radio'
              name={label}
              value={step}
              checked={value === step}
              onChange={() => onChange(step)}
              className='sr-only'
            />
            <span className='sr-only'>{`${step} din 5`}</span>
            <Star
              className={cn(
                'size-6',
                value >= step ? 'fill-amber-400 text-amber-400' : 'fill-line text-line',
              )}
              aria-hidden
            />
          </label>
        ))}
      </fieldset>
    </div>
  )
}
