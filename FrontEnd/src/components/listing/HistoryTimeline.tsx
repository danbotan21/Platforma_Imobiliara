import { FileText, Hammer, Handshake, KeyRound, Tag, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { eventLabel, formatDate, formatEuro, formatPercent, percentChange } from '@/lib/format'
import type { HistoryEvent, HistoryEventKind } from '@/types/domain'
import { SourceBadge } from './SourceBadge'

const icons: Record<HistoryEventKind, LucideIcon> = {
  'listed-rent': Tag,
  'listed-sale': Tag,
  'rent-contract': KeyRound,
  sale: Handshake,
  renovation: Hammer,
}

const isRent = (event: HistoryEvent) =>
  event.kind === 'listed-rent' || event.kind === 'rent-contract'
const isSale = (event: HistoryEvent) => event.kind === 'listed-sale' || event.kind === 'sale'

/** Every known event of a home, newest first, each with its source. */
export function HistoryTimeline({ history, limit }: { history: HistoryEvent[]; limit?: number }) {
  const sorted = history.toSorted((a, b) => b.date.localeCompare(a.date))
  const shown = limit ? sorted.slice(0, limit) : sorted

  // Change against the previous price of the same kind (rent vs rent, sale vs sale).
  const changeFor = (event: HistoryEvent) => {
    const sameKind = isRent(event) ? isRent : isSale(event) ? isSale : null
    if (!sameKind || event.price === undefined) return undefined
    const previous = sorted.find(
      (other) => other.date < event.date && sameKind(other) && other.price !== undefined,
    )
    return previous?.price ? percentChange(previous.price, event.price) : undefined
  }

  return (
    <ol className='relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[17px] before:w-px before:bg-line'>
      {shown.map((event) => {
        const Icon = icons[event.kind] ?? FileText
        const change = changeFor(event)
        return (
          <li key={event.id} className='relative flex gap-4'>
            <span className='relative flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-white'>
              <Icon className='size-4 text-brand-700' aria-hidden />
            </span>
            <div className='min-w-0 flex-1 pt-1'>
              <div className='flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1'>
                <p className='font-semibold'>
                  {eventLabel[event.kind]}
                  <span className='ml-2 text-sm font-normal text-muted'>
                    {formatDate(event.date)}
                  </span>
                </p>
                {event.price !== undefined && (
                  <p className='font-semibold'>
                    {formatEuro(event.price)}
                    {isRent(event) && <span className='text-sm font-normal text-muted'>/lună</span>}
                    {change !== undefined && (
                      <span
                        className={cn(
                          'ml-2 text-xs',
                          change >= 0 ? 'text-ink/60' : 'text-emerald-700',
                        )}
                      >
                        {formatPercent(change)}
                      </span>
                    )}
                  </p>
                )}
              </div>
              {event.note && <p className='text-sm text-muted'>{event.note}</p>}
              <div className='mt-1.5'>
                <SourceBadge source={event.source} />
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
