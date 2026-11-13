import { BadgeCheck, Calculator, FileCheck2, Megaphone, UserRound } from 'lucide-react'
import { Badge, type BadgeTone } from '@/components/ui/Badge'
import { sourceDescription, sourceLabel } from '@/lib/format'
import type { DataSource } from '@/types/domain'

const style: Record<DataSource, { tone: BadgeTone; icon: typeof BadgeCheck }> = {
  document: { tone: 'success', icon: FileCheck2 },
  tenant: { tone: 'brand', icon: BadgeCheck },
  owner: { tone: 'neutral', icon: UserRound },
  community: { tone: 'warning', icon: Megaphone },
  estimate: { tone: 'neutral', icon: Calculator },
}

/** Shows where a piece of information comes from. This is the core trust signal of the platform. */
export function SourceBadge({ source }: { source: DataSource }) {
  const { tone, icon: Icon } = style[source]
  return (
    <span title={sourceDescription[source]}>
      <Badge tone={tone}>
        <Icon aria-hidden /> {sourceLabel[source]}
      </Badge>
    </span>
  )
}

/** Legend explaining every source label. */
export function SourceLegend() {
  return (
    <dl className='grid gap-3 sm:grid-cols-2'>
      {(Object.keys(sourceLabel) as DataSource[]).map((source) => (
        <div key={source} className='flex flex-col items-start gap-1'>
          <dt>
            <SourceBadge source={source} />
          </dt>
          <dd className='text-sm text-muted'>{sourceDescription[source]}</dd>
        </div>
      ))}
    </dl>
  )
}
