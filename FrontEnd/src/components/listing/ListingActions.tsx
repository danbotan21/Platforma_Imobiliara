import { Columns2, Heart } from 'lucide-react'
import { MAX_COMPARE, useSaved } from '@/app/saved'
import { useToast } from '@/app/toast'
import { cn } from '@/lib/cn'

export function FavoriteButton({
  listingId,
  variant = 'overlay',
}: {
  listingId: string
  variant?: 'overlay' | 'inline'
}) {
  const { isFavorite, toggleFavorite } = useSaved()
  const toast = useToast()
  const saved = isFavorite(listingId)

  const onClick = () =>
    toast(toggleFavorite(listingId) ? 'Salvat la favorite' : 'Scos din favorite')

  if (variant === 'inline') {
    return (
      <button
        type='button'
        onClick={onClick}
        aria-pressed={saved}
        className='flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold hover:bg-canvas'
      >
        <Heart className={cn('size-4', saved && 'fill-red-500 text-red-500')} />{' '}
        {saved ? 'Salvat' : 'Salvează'}
      </button>
    )
  }

  return (
    <button
      type='button'
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? 'Scoate din favorite' : 'Salvează la favorite'}
      className='flex size-10 items-center justify-center rounded-full bg-white/95 shadow-card backdrop-blur transition-transform hover:scale-105'
    >
      <Heart className={cn('size-5', saved ? 'fill-red-500 text-red-500' : 'text-ink')} />
    </button>
  )
}

export function CompareButton({
  listingId,
  variant = 'compact',
}: {
  listingId: string
  variant?: 'compact' | 'inline'
}) {
  const { isCompared, toggleCompare } = useSaved()
  const toast = useToast()
  const active = isCompared(listingId)

  const onClick = () => {
    if (!toggleCompare(listingId)) toast(`Poți compara cel mult ${MAX_COMPARE} anunțuri`)
  }

  return (
    <button
      type='button'
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex items-center gap-1.5 rounded-lg font-semibold transition-colors',
        'border bg-white shadow-xs',
        variant === 'inline' ? 'h-10 rounded-xl px-3 text-sm' : 'h-9 px-3 text-sm',
        active
          ? 'border-brand-600 bg-brand-50 text-brand-800'
          : 'border-line-strong/70 text-ink-strong hover:border-brand-600',
      )}
    >
      <Columns2 className='size-4' /> {active ? 'În comparație' : 'Compară'}
    </button>
  )
}
