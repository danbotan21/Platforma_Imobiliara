import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { getListingsForUser, getUser } from '@/data/queries'
import { useLocalStorage } from '@/lib/useLocalStorage'
import type { User } from '@/types/domain'

/**
 * Demo session. Signing in only stores a demo user id in localStorage;
 * real authentication belongs to the backend.
 */
interface Session {
  user: User | null
  /** True when the user has at least one listing, or is an agent. Unlocks the "my listings" area. */
  isPublisher: boolean
  signIn: (userId: string) => void
  signOut: () => void
}

const SessionContext = createContext<Session | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useLocalStorage<string | null>('locuinta:session', null)

  const session = useMemo<Session>(() => {
    const user = (userId && getUser(userId)) || null
    return {
      user,
      isPublisher: Boolean(
        user && (user.type === 'agent' || getListingsForUser(user.id).length > 0),
      ),
      signIn: setUserId,
      signOut: () => setUserId(null),
    }
  }, [userId, setUserId])

  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession must be used inside SessionProvider')
  return session
}
