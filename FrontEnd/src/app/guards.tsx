import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { ForbiddenPage } from '@/features/info/StatusPages'
import { useSession } from './session'

/**
 * Route guards. They only shape the interface: real access control
 * must also be enforced by the backend on every request.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user } = useSession()
  const location = useLocation()
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/autentificare?next=${next}`} replace />
  }
  return children
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user } = useSession()
  if (!user) return <RequireAuth>{children}</RequireAuth>
  if (!user.isAdmin) return <ForbiddenPage />
  return children
}
