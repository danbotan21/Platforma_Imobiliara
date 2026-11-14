import { CircleCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Checkbox, Field, Input, Select, Textarea } from '@/components/ui/Field'
import { StarInput } from '@/components/ui/Stars'
import { Card } from '@/components/ui/misc'
import { getBuilding, getUnit } from '@/data/queries'
import { relationLabel, unitAddress } from '@/lib/format'
import type { Review, ReviewerRelation } from '@/types/domain'

type Ratings = Review['ratings']

const categories: Array<{ key: keyof Ratings; label: string; onlyTenant?: boolean }> = [
  { key: 'condition', label: 'Starea locuinței' },
  { key: 'noise', label: 'Izolarea fonică' },
  { key: 'heating', label: 'Încălzirea' },
  { key: 'landlord', label: 'Proprietarul', onlyTenant: true },
  { key: 'building', label: 'Blocul și scara' },
  { key: 'area', label: 'Zona' },
]

const emptyRatings: Ratings = {
  condition: 0,
  noise: 0,
  heating: 0,
  landlord: 0,
  building: 0,
  area: 0,
}

export function WriteReviewPage() {
  const [params] = useSearchParams()
  const unit = getUnit(params.get('locuinta') ?? '')
  const building = unit && getBuilding(unit.buildingId)
  const [relation, setRelation] = useState<ReviewerRelation>('tenant')
  const [ratings, setRatings] = useState(emptyRatings)
  const [sent, setSent] = useState(false)

  const visible = categories.filter((category) => !category.onlyTenant || relation === 'tenant')
  const missing = visible.some(({ key }) => !ratings[key])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (missing) return
    // Backend: salvează recenzia și documentul care dovedește că ai locuit acolo.
    setSent(true)
  }

  if (sent) {
    return (
      <div className='container-page max-w-xl py-16 text-center'>
        <title>Recenzie trimisă · Locuința.md</title>
        <CircleCheck className='mx-auto size-12 text-brand-600' aria-hidden />
        <h1 className='mt-4 text-2xl font-bold'>Mulțumim pentru recenzie</h1>
        <p className='mt-2 text-muted'>
          Apare pe site după ce o verifică un moderator, de obicei în aceeași zi.
        </p>
        <ButtonLink to={unit ? `/locuinta/${unit.id}` : '/cont/recenzii'} className='mt-6'>
          {unit ? 'Înapoi la locuință' : 'Recenziile mele'}
        </ButtonLink>
      </div>
    )
  }

  return (
    <div className='container-page max-w-2xl py-8'>
      <title>Scrie o recenzie · Locuința.md</title>
      <h1 className='text-2xl font-bold'>Scrie o recenzie</h1>
      <p className='mt-1 text-muted'>
        Ajuți pe cineva să nu aibă surprize. Recenziile sunt publicate doar cu prenumele și
        inițiala.
      </p>

      <form onSubmit={submit} className='mt-6 space-y-6'>
        <Card className='space-y-4 p-5'>
          {unit && building ? (
            <p className='font-semibold'>{unitAddress(building.address, unit.apartment)}</p>
          ) : (
            <Field label='Adresa locuinței' hint='Strada, numărul blocului și apartamentul.'>
              <Input required placeholder='str. Lev Tolstoi 24/1, ap. 47' />
            </Field>
          )}
          <div className='grid gap-4 sm:grid-cols-2'>
            <Field label='Legătura ta cu locuința'>
              <Select
                value={relation}
                onChange={(event) => setRelation(event.target.value as ReviewerRelation)}
              >
                {(Object.keys(relationLabel) as ReviewerRelation[]).map((key) => (
                  <option key={key} value={key}>
                    {relationLabel[key]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label='Perioada' hint='De exemplu: 2022–2024'>
              <Input required />
            </Field>
          </div>
        </Card>

        <Card className='p-5'>
          <fieldset>
            <legend className='font-semibold'>Note</legend>
            <div className='mt-3 grid gap-x-8 gap-y-3 sm:grid-cols-2'>
              {visible.map(({ key, label }) => (
                <StarInput
                  key={key}
                  label={label}
                  value={ratings[key] ?? 0}
                  onChange={(value) => setRatings({ ...ratings, [key]: value })}
                />
              ))}
            </div>
          </fieldset>
        </Card>

        <Card className='space-y-4 p-5'>
          <Field label='Ce ți-a plăcut'>
            <Textarea required rows={3} />
          </Field>
          <Field label='Ce nu ți-a plăcut'>
            <Textarea required rows={3} />
          </Field>
          <Field
            label='Recenzia'
            hint='Cel puțin 80 de caractere. Fără date personale despre alți oameni.'
          >
            <Textarea required minLength={80} rows={5} />
          </Field>
          <Field
            label='Dovadă (opțional)'
            hint='Contract sau factură. O vede doar moderatorul; recenzia primește insigna „Verificat”.'
          >
            <Input type='file' accept='.pdf,image/*' className='pt-2' />
          </Field>
          <Checkbox
            label='Confirm că am locuit sau am avut o legătură reală cu această locuință'
            required
          />
        </Card>

        {missing && (
          <p className='text-sm text-muted'>
            Dă o notă pentru fiecare categorie ca să poți trimite.
          </p>
        )}
        <Button type='submit' size='lg' disabled={missing}>
          Trimite recenzia
        </Button>
      </form>
    </div>
  )
}
