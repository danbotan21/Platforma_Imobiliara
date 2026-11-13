import { formatDate, formatEuro } from '@/lib/format'
import type { HistoryEvent, ListingType } from '@/types/domain'

const rentKinds = new Set(['listed-rent', 'rent-contract'])
const saleKinds = new Set(['listed-sale', 'sale'])

/** Price events of one kind (rent or sale), oldest first. */
export function pricePoints(history: HistoryEvent[], type: ListingType) {
  const kinds = type === 'rent' ? rentKinds : saleKinds
  return history
    .filter((event) => kinds.has(event.kind) && event.price !== undefined)
    .toSorted((a, b) => a.date.localeCompare(b.date)) as Array<HistoryEvent & { price: number }>
}

const W = 640
const H = 220
const PAD = { top: 20, right: 24, bottom: 32, left: 64 }

/** Line chart drawn from the real history events. Plain SVG, no chart library. */
export function PriceHistoryChart({
  history,
  type,
}: {
  history: HistoryEvent[]
  type: ListingType
}) {
  const points = pricePoints(history, type)
  if (points.length < 2) {
    return <p className='text-sm text-muted'>Nu sunt destule prețuri cunoscute pentru un grafic.</p>
  }

  const times = points.map((point) => new Date(`${point.date}-01`).getTime())
  const prices = points.map((point) => point.price)
  const [minT, maxT] = [Math.min(...times), Math.max(...times)]
  const [minP, maxP] = [Math.min(...prices) * 0.9, Math.max(...prices) * 1.05]
  const x = (t: number) => PAD.left + ((t - minT) / (maxT - minT || 1)) * (W - PAD.left - PAD.right)
  const y = (p: number) =>
    PAD.top + (1 - (p - minP) / (maxP - minP || 1)) * (H - PAD.top - PAD.bottom)

  const coords = points.map((point, index) => ({
    ...point,
    cx: x(times[index]),
    cy: y(point.price),
  }))
  const line = coords.map((c, index) => `${index === 0 ? 'M' : 'L'}${c.cx},${c.cy}`).join(' ')
  const area = `${line} L${coords.at(-1)!.cx},${H - PAD.bottom} L${coords[0].cx},${H - PAD.bottom} Z`
  const ticks = [minP, (minP + maxP) / 2, maxP]
  const color = type === 'rent' ? 'var(--color-rent)' : 'var(--color-sale)'

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className='h-auto w-full'
        role='img'
        aria-label='Evoluția prețului'
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke='var(--color-line)'
            />
            <text
              x={PAD.left - 10}
              y={y(tick)}
              textAnchor='end'
              dominantBaseline='middle'
              className='fill-muted text-[11px]'
            >
              {formatEuro(Math.round(tick / 10) * 10)}
            </text>
          </g>
        ))}
        <path d={area} fill={color} opacity={0.08} />
        <path d={line} fill='none' stroke={color} strokeWidth={2.5} strokeLinejoin='round' />
        {coords.map((c) => (
          <g key={c.id}>
            <circle cx={c.cx} cy={c.cy} r={5} fill='white' stroke={color} strokeWidth={2.5}>
              <title>{`${formatDate(c.date)}: ${formatEuro(c.price)}`}</title>
            </circle>
          </g>
        ))}
        <text x={coords[0].cx} y={H - 8} textAnchor='start' className='fill-muted text-[11px]'>
          {coords[0].date.slice(0, 4)}
        </text>
        <text x={coords.at(-1)!.cx} y={H - 8} textAnchor='end' className='fill-muted text-[11px]'>
          {coords.at(-1)!.date.slice(0, 4)}
        </text>
      </svg>
      <figcaption className='sr-only'>
        {points.map((point) => `${formatDate(point.date)}: ${formatEuro(point.price)}`).join('; ')}
      </figcaption>
    </figure>
  )
}
