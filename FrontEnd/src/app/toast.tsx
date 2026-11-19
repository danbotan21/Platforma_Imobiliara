import { CheckCircle2 } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

const ToastContext = createContext<(message: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), 3000)
    return () => window.clearTimeout(timer)
  }, [message])

  const show = useCallback((text: string) => setMessage(text), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live='polite'
        className='pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4'
      >
        {message && (
          <div className='flex items-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-pop'>
            <CheckCircle2 className='size-5 shrink-0 text-brand-300' aria-hidden />
            {message}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
  
/** Shows a short confirmation message at the bottom of the screen. */
export function useToast() {
  return useContext(ToastContext)
}
