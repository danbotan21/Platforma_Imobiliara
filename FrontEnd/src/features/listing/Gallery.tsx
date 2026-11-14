import { Images } from 'lucide-react'
import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { cn } from '@/lib/cn'

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState(false)
  const [main, ...rest] = images

  return (
    <>
      <div className='grid h-64 gap-2.5 overflow-hidden rounded-[22px] sm:h-[26rem] sm:grid-cols-[2fr_1fr_1fr] sm:grid-rows-2'>
        <button
          type='button'
          onClick={() => setOpen(true)}
          aria-label='Deschide galeria'
          className='relative sm:row-span-2'
        >
          <img src={main} alt={title} className='size-full object-cover' />
        </button>
        {rest.slice(0, 3).map((src, index) => (
          <button
            key={src + index}
            type='button'
            onClick={() => setOpen(true)}
            aria-label={`Fotografia ${index + 2}`}
            className={cn(
              'hidden overflow-hidden sm:block',
              index === 1 && 'sm:col-start-2 sm:row-start-2',
              index === 2 && 'sm:col-start-3 sm:row-span-2 sm:row-start-1',
            )}
          >
            <img src={src} alt='' className='size-full object-cover' />
          </button>
        ))}
      </div>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='mt-3 flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold hover:bg-canvas'
      >
        <Images className='size-4' /> Toate fotografiile ({images.length})
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title='Fotografii'
        description={title}
        size='xl'
      >
        <div className='grid gap-3'>
          {images.map((src, index) => (
            <img
              key={src + index}
              src={src}
              alt={`Fotografia ${index + 1} din ${images.length}`}
              className='w-full rounded-xl'
              loading='lazy'
            />
          ))}
        </div>
      </Modal>
    </>
  )
}
