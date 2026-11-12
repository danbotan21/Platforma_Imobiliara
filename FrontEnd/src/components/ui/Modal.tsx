import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  size?: 'md' | 'lg' | 'xl'
  children: ReactNode
}

const widths = { md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-5xl' }

/**
 * Built on the native <dialog> element: the browser handles Escape,
 * focus trapping and the backdrop, so there is no extra library.
 */
export function Modal({ open, onClose, title, description, size = 'md', children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    // Clicking the backdrop closes the dialog; Escape is already handled by <dialog> itself.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && onClose()}
      aria-labelledby='modal-title'
      className={cn(
        'm-auto w-[calc(100%-2rem)] rounded-2xl bg-white p-0 text-ink shadow-pop',
        'max-h-[calc(100dvh-2rem)]',
        widths[size],
      )}
    >
      {open && (
        <div className='p-5 sm:p-6'>
          <div className='mb-5 flex items-start justify-between gap-4'>
            <div>
              <h2 id='modal-title' className='text-xl font-bold'>
                {title}
              </h2>
              {description && <p className='mt-1 text-sm text-muted'>{description}</p>}
            </div>
            <button
              type='button'
              onClick={onClose}
              aria-label='Închide'
              className='-mt-1 -mr-1 rounded-lg p-2 text-muted hover:bg-ink/5'
            >
              <X className='size-5' />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
