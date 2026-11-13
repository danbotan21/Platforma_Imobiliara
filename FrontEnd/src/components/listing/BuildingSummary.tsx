import { AlertTriangle, ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Fact } from '@/components/ui/misc'
import type { Building } from '@/types/domain'

/** Short card about the building, linking to its own page. */
export function BuildingSummary({ building }: { building: Building }) {
  const openIssues = building.issues.filter((issue) => issue.status !== 'resolved')

  return (
    <div className='grid overflow-hidden rounded-2xl border border-line bg-white sm:grid-cols-[220px_1fr]'>
      <img
        src={building.image}
        alt={`Blocul ${building.name}`}
        className='h-48 w-full object-cover sm:h-full'
        loading='lazy'
      />
      <div className='p-5'>
        <h3 className='text-lg font-bold'>{building.name}</h3>
        <p className='text-sm text-muted'>{building.address}</p>
        <dl className='mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3'>
          <Fact label='Construit' value={building.yearBuilt} />
          <Fact label='Etaje' value={building.floors} />
          <Fact label='Ascensoare' value={building.elevators || 'Fără'} />
          <Fact label='Structură' value={building.structure} className='col-span-2 sm:col-span-1' />
          <Fact label='Administrare' value={building.manager} className='col-span-2' />
        </dl>
        {openIssues.length > 0 && (
          <p className='mt-4 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900'>
            <AlertTriangle className='mt-0.5 size-4 shrink-0' aria-hidden />
            {openIssues.length === 1
              ? `Problemă nerezolvată: ${openIssues[0].title}`
              : `${openIssues.length} probleme nerezolvate în bloc`}
          </p>
        )}
        <Link
          to={`/bloc/${building.slug}`}
          className='mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline'
        >
          Pagina blocului <ArrowRight className='size-4' />
        </Link>
      </div>
    </div>
  )
}
