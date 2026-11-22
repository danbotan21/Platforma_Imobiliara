import { useState } from 'react'

/**
 * Two photos of the same room, before and after a renovation. Dragging the
 * slider (or using the arrow keys) reveals more of one or the other.
 */
export function BeforeAfter({ before, after }: { before: string; after: string }) {
  const [position, setPosition] = useState(50)

  return (
    <div className='relative aspect-[16/10] overflow-hidden rounded-2xl bg-canvas-2 select-none'>
      <img src={after} alt='După renovare' className='absolute inset-0 size-full object-cover' />
      <img
        src={before}
        alt='Înainte de renovare'
        className='absolute inset-0 size-full object-cover'
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />
      <span
        className='pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-pop'
        style={{ left: `${position}%` }}
        aria-hidden
      />
      <span className='absolute top-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-bold text-white'>
        Înainte
      </span>
      <span className='absolute top-3 right-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs font-bold text-white'>
        După
      </span>
      <input
        type='range'
        min={0}
        max={100}
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
        aria-label='Compară înainte și după renovare'
        className='absolute inset-0 size-full cursor-ew-resize opacity-0'
      />
    </div>
  )
}
