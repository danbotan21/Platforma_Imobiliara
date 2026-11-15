import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '@/lib/useLocalStorage'

export const MAX_COMPARE = 3
const MAX_RECENT = 12

/** Favorites, the compare list and recently viewed listings, kept in the browser so they work without an account. */
interface Saved {
  favorites: string[]
  compare: string[]
  isFavorite: (listingId: string) => boolean
  isCompared: (listingId: string) => boolean
  /** Returns true when the listing is now a favorite. */
  toggleFavorite: (listingId: string) => boolean
  /** Returns false when the compare list is already full. */
  toggleCompare: (listingId: string) => boolean
  clearCompare: () => void
  /** Newest first. */
  recent: string[]
  addRecent: (listingId: string) => void
  clearRecent: () => void
}

const SavedContext = createContext<Saved | null>(null)

export function SavedProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useLocalStorage<string[]>('locuinta:favorites', [])
  const [compare, setCompare] = useLocalStorage<string[]>('locuinta:compare', [])
  const [recent, setRecent] = useLocalStorage<string[]>('locuinta:recent', [])

  const saved = useMemo<Saved>(
    () => ({
      favorites,
      compare,
      isFavorite: (id) => favorites.includes(id),
      isCompared: (id) => compare.includes(id),
      toggleFavorite: (id) => {
        const next = favorites.includes(id)
          ? favorites.filter((item) => item !== id)
          : [...favorites, id]
        setFavorites(next)
        return next.includes(id)
      },
      toggleCompare: (id) => {
        if (compare.includes(id)) {
          setCompare(compare.filter((item) => item !== id))
          return true
        }
        if (compare.length >= MAX_COMPARE) return false
        setCompare([...compare, id])
        return true
      },
      clearCompare: () => setCompare([]),
      recent,
      addRecent: (id) => {
        if (recent[0] === id) return
        setRecent([id, ...recent.filter((item) => item !== id)].slice(0, MAX_RECENT))
      },
      clearRecent: () => setRecent([]),
    }),
    [favorites, compare, recent, setFavorites, setCompare, setRecent],
  )

  return <SavedContext.Provider value={saved}>{children}</SavedContext.Provider>
}

export function useSaved(): Saved {
  const saved = useContext(SavedContext)
  if (!saved) throw new Error('useSaved must be used inside SavedProvider')
  return saved
}
