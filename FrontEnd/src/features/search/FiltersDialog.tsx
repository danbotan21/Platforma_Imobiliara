import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Checkbox, Field, Input, Select } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { areas } from '@/data/areas'
import type { ListingType } from '@/types/domain'
import { amenityOptions, type Filters } from './filters'

interface FiltersDialogProps {
  open: boolean
  onClose: () => void
  filters: Filters
  type: ListingType
  /** How many results the draft filters would give, shown on the apply button. */
  countFor: (draft: Filters) => number
  onApply: (draft: Filters) => void
}

export function FiltersDialog(props: FiltersDialogProps) {
  // Mounting the form only while open resets the draft to the current filters every time.
  return (
    <Modal open={props.open} onClose={props.onClose} title='Toate filtrele' size='lg'>
      {props.open && <FiltersForm {...props} />}
    </Modal>
  )
}

const toNumber = (value: string) => (value === '' ? null : Number(value))

function FiltersForm({ filters, type, countFor, onApply }: FiltersDialogProps) {
  const [draft, setDraft] = useState(filters)
  const set = (changes: Partial<Filters>) => setDraft((current) => ({ ...current, ...changes }))
  const count = countFor(draft)

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onApply(draft)
      }}
      className='space-y-6'
    >
      <fieldset className='grid grid-cols-2 gap-3'>
        <legend className='mb-3 font-semibold'>Unde și cât de mare</legend>
        <Field label='Sector'>
          <Select
            value={draft.zona}
            onChange={(event) => set({ zona: event.target.value as Filters['zona'] })}
          >
            <option value=''>Toate sectoarele</option>
            {areas.map((area) => (
              <option key={area.slug} value={area.slug}>
                {area.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label='Camere'>
          <Select
            value={draft.camere}
            onChange={(event) => set({ camere: event.target.value as Filters['camere'] })}
          >
            <option value=''>Oricâte</option>
            <option value='1'>1 cameră</option>
            <option value='2'>2 camere</option>
            <option value='3'>3+ camere</option>
          </Select>
        </Field>
      </fieldset>

      <fieldset>
        <legend className='mb-3 font-semibold'>
          Preț {type === 'rent' ? 'pe lună' : 'total'} (€)
        </legend>
        <div className='grid grid-cols-2 gap-3'>
          <Field label='Minim'>
            <Input
              type='number'
              min={0}
              inputMode='numeric'
              value={draft.pretMin ?? ''}
              onChange={(event) => set({ pretMin: toNumber(event.target.value) })}
            />
          </Field>
          <Field label='Maxim'>
            <Input
              type='number'
              min={0}
              inputMode='numeric'
              value={draft.pretMax ?? ''}
              onChange={(event) => set({ pretMax: toNumber(event.target.value) })}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className='grid gap-3 sm:grid-cols-3'>
        <legend className='mb-3 font-semibold'>Locuința și blocul</legend>
        <Field label='Suprafață minimă (m²)'>
          <Input
            type='number'
            min={0}
            inputMode='numeric'
            value={draft.suprafataMin ?? ''}
            onChange={(event) => set({ suprafataMin: toNumber(event.target.value) })}
          />
        </Field>
        <Field label='Etaj'>
          <Select
            value={draft.etaj}
            onChange={(event) => set({ etaj: event.target.value as Filters['etaj'] })}
          >
            <option value=''>Oricare</option>
            <option value='nu-parter'>Fără parter</option>
            <option value='nu-ultimul'>Fără ultimul etaj</option>
          </Select>
        </Field>
        <Field label='Bloc construit după'>
          <Select
            value={draft.anMin ?? ''}
            onChange={(event) => set({ anMin: toNumber(event.target.value) })}
          >
            <option value=''>Oricând</option>
            <option value='2000'>2000</option>
            <option value='2015'>2015</option>
            <option value='2020'>2020</option>
          </Select>
        </Field>
      </fieldset>

      <fieldset>
        <legend className='mb-3 font-semibold'>Dotări</legend>
        <div className='grid gap-3 sm:grid-cols-2'>
          {amenityOptions.map((amenity) => (
            <Checkbox
              key={amenity}
              label={amenity}
              checked={draft.dotari.includes(amenity)}
              onChange={(event) =>
                set({
                  dotari: event.target.checked
                    ? [...draft.dotari, amenity]
                    : draft.dotari.filter((item) => item !== amenity),
                })
              }
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className='mb-3 font-semibold'>Încredere</legend>
        <Checkbox
          label='Doar anunțuri cu documente verificate'
          checked={draft.verificat}
          onChange={(event) => set({ verificat: event.target.checked })}
        />
      </fieldset>

      <div className='-mx-5 -mb-5 flex items-center justify-between gap-3 border-t border-line px-5 py-4 sm:-mx-6 sm:-mb-6 sm:px-6'>
        <Button
          variant='ghost'
          onClick={() =>
            set({
              zona: '',
              camere: '',
              pretMin: null,
              pretMax: null,
              suprafataMin: null,
              anMin: null,
              etaj: '',
              dotari: [],
              verificat: false,
            })
          }
        >
          Resetează
        </Button>
        <Button type='submit' disabled={count === 0}>
          {count === 0 ? 'Niciun rezultat' : `Arată ${count} ${count === 1 ? 'anunț' : 'anunțuri'}`}
        </Button>
      </div>
    </form>
  )
}
