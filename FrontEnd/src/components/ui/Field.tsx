import { Check } from 'lucide-react'
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { cn } from '@/lib/cn'

export const inputClasses =
  'h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink placeholder:text-muted/70 ' +
  'focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20 focus:outline-none disabled:bg-canvas'

interface FieldProps {
  label: string
  hint?: string
  error?: string
  className?: string
  children: ReactNode
}

/** Label + control + hint/error. Wrapping in <label> links them without ids. */
export function Field({ label, hint, error, className, children }: FieldProps) {
  return (
    <label className={cn('block', className)}>
      <span className='mb-1.5 block text-sm font-medium'>{label}</span>
      {children}
      {error ? (
        <span className='mt-1.5 block text-xs text-red-600'>{error}</span>
      ) : (
        hint && <span className='mt-1.5 block text-xs text-muted'>{hint}</span>
      )}
    </label>
  )
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputClasses, className)} {...props} />
}

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(inputClasses, 'pr-8', className)} {...props} />
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(inputClasses, 'h-auto min-h-28 py-2.5', className)} {...props} />
}

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode
}

export function Checkbox({ label, className, ...props }: CheckboxProps) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2.5 text-sm', className)}>
      <span className='relative flex size-5 shrink-0 items-center justify-center'>
        <input
          type='checkbox'
          className='peer size-5 appearance-none rounded-md border border-line bg-white checked:border-brand-600 checked:bg-brand-600'
          {...props}
        />
        <Check
          className='pointer-events-none absolute size-3.5 text-white opacity-0 peer-checked:opacity-100'
          strokeWidth={3}
        />
      </span>
      {label}
    </label>
  )
}

/** On/off switch built on a checkbox, so it works with forms and keyboards. */
export function Toggle({ label, className, ...props }: CheckboxProps) {
  return (
    <label
      className={cn('flex cursor-pointer items-center justify-between gap-4 text-sm', className)}
    >
      {label}
      <input
        type='checkbox'
        className='relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-line transition-colors before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow before:transition-transform checked:bg-brand-600 checked:before:translate-x-5'
        {...props}
      />
    </label>
  )
}
