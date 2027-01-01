import type { Slot } from '@/lib/types'

/** How full a slot is, drawn as a measuring tape. The numbers are always written beside it. */
export function Tape({ slot }: { slot: Slot }) {
  const over = slot.booked > slot.capacity
  return (
    <span aria-hidden className={`tape block h-5 overflow-hidden rounded-[3px] bg-border ${over ? 'tape-over' : ''}`}>
      <i className="block h-full" style={{ width: `${Math.min(100, (slot.booked / slot.capacity) * 100)}%` }} />
    </span>
  )
}
