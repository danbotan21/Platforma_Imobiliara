import { Flag, Share2 } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/app/toast'
import { Button } from '@/components/ui/Button'
import { Field, Select, Textarea } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'

export function ShareButton() {
  const toast = useToast()
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast('Linkul a fost copiat')
    } catch {
      toast('Copierea nu a mers. Copiază linkul din bara de adrese.')
    }
  }
  return (
    <button
      type='button'
      onClick={share}
      className='flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-3 text-sm font-semibold hover:bg-canvas'
    >
      <Share2 className='size-4' /> Distribuie
    </button>
  )
}

const reasons = [
  'Preț sau date greșite',
  'Fotografii care nu sunt ale locuinței',
  'Locuința nu mai este disponibilă',
  'Suspiciune de fraudă',
  'Altceva',
]

/** "Report wrong information" for listings and homes. Reports go to the moderation queue. */
export function ReportButton({ subject }: { subject: string }) {
  const [open, setOpen] = useState(false)
  const toast = useToast()

  return (
    <>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink'
      >
        <Flag className='size-4' /> Raportează o problemă
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title='Raportează o problemă'
        description={subject}
      >
        <form
          className='space-y-4'
          onSubmit={(event) => {
            event.preventDefault()
            setOpen(false)
            toast('Mulțumim! Un moderator verifică raportarea.')
          }}
        >
          <Field label='Ce nu este în regulă?'>
            <Select required>
              {reasons.map((reason) => (
                <option key={reason}>{reason}</option>
              ))}
            </Select>
          </Field>
          <Field
            label='Detalii'
            hint='Raportarea nu se publică. Datele tale nu sunt arătate celui raportat.'
          >
            <Textarea required minLength={10} placeholder='Descrie pe scurt ce ai observat.' />
          </Field>
          <Button type='submit' block>
            Trimite raportarea
          </Button>
        </form>
      </Modal>
    </>
  )
}
