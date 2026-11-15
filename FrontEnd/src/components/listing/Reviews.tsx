import { BadgeCheck, MessageSquareReply, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { Stars } from '@/components/ui/Stars'
import { cn } from '@/lib/cn'
import { formatRating, plural, relationLabel } from '@/lib/format'
import type { Review } from '@/types/domain'

const categoryLabels: Record<keyof Review['ratings'], string> = {
  condition: 'Starea locuinței',
  noise: 'Liniște',
  heating: 'Încălzire',
  landlord: 'Proprietar',
  building: 'Bloc',
  area: 'Zonă',
}

/** Average rating plus the average of every category. */
export function ReviewSummary({ reviews }: { reviews: Review[] }) {
  if (reviews.length === 0) return null
  const average = (pick: (review: Review) => number | undefined) => {
    const values = reviews.map(pick).filter((value): value is number => value !== undefined)
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : undefined
  }
  const overall = average((review) => review.rating)!
  const categories = (Object.keys(categoryLabels) as Array<keyof Review['ratings']>)
    .map((key) => ({ key, value: average((review) => review.ratings[key]) }))
    .filter(
      (item): item is { key: keyof Review['ratings']; value: number } => item.value !== undefined,
    )

  return (
    <div className='grid gap-6 rounded-2xl bg-canvas p-5 sm:grid-cols-[auto_1fr] sm:items-center'>
      <div className='text-center sm:pr-6'>
        <p className='text-4xl font-bold'>{formatRating(overall)}</p>
        <Stars value={overall} size='md' />
        <p className='mt-1 text-sm text-muted'>{plural(reviews.length, 'recenzie', 'recenzii')}</p>
      </div>
      <dl className='grid gap-x-6 gap-y-2 sm:grid-cols-2'>
        {categories.map(({ key, value }) => (
          <div key={key} className='flex items-center gap-3 text-sm'>
            <dt className='w-32 shrink-0'>{categoryLabels[key]}</dt>
            <dd className='flex flex-1 items-center gap-2'>
              <span className='h-1.5 flex-1 overflow-hidden rounded-full bg-line'>
                <span
                  className='block h-full rounded-full bg-brand-600'
                  style={{ width: `${(value / 5) * 100}%` }}
                />
              </span>
              <span className='w-7 text-right font-semibold'>{formatRating(value)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function ReviewCard({ review }: { review: Review }) {
  const [helpful, setHelpful] = useState(false)

  return (
    <article className='border-b border-line py-5 last:border-0'>
      <header className='flex flex-wrap items-center justify-between gap-2'>
        <div>
          <p className='flex items-center gap-1.5 font-semibold'>
            {review.author}
            {review.verified && (
              <BadgeCheck className='size-4 text-brand-600' aria-label='Relație verificată' />
            )}
          </p>
          <p className='text-xs text-muted'>
            {relationLabel[review.relation]} · {review.period}
          </p>
        </div>
        <Stars value={review.rating} />
      </header>
      <p className='mt-3 text-sm leading-relaxed'>{review.text}</p>
      <dl className='mt-3 grid gap-2 text-sm sm:grid-cols-2'>
        <div className='rounded-lg bg-emerald-50 px-3 py-2'>
          <dt className='text-xs font-semibold text-emerald-800'>Avantaje</dt>
          <dd>{review.pros}</dd>
        </div>
        <div className='rounded-lg bg-amber-50 px-3 py-2'>
          <dt className='text-xs font-semibold text-amber-800'>Dezavantaje</dt>
          <dd>{review.cons}</dd>
        </div>
      </dl>
      {review.reply && (
        <div className='mt-3 border-l-2 border-brand-200 pl-3 text-sm'>
          <p className='flex items-center gap-1.5 text-xs font-semibold text-brand-800'>
            <MessageSquareReply className='size-3.5' aria-hidden /> Răspunsul proprietarului
          </p>
          <p className='mt-0.5 text-muted'>{review.reply}</p>
        </div>
      )}
      <button
        type='button'
        onClick={() => setHelpful((value) => !value)}
        aria-pressed={helpful}
        className={cn(
          'mt-3 flex items-center gap-1.5 text-xs font-semibold',
          helpful ? 'text-brand-700' : 'text-muted hover:text-ink',
        )}
      >
        <ThumbsUp className='size-3.5' /> Utilă ({review.helpful + (helpful ? 1 : 0)})
      </button>
    </article>
  )
}
