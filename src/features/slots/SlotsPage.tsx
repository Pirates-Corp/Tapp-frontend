'use client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ErrorText } from '@/components/ui/fields'
import { useToast } from '@/components/ui/sonner'
import { Tape } from '@/components/ui/Tape'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { errorText } from '@/lib/api'
import { left, monthText, roomText, span, today } from '@/lib/format'
import { useShop, useSlots } from '@/lib/hooks'
import type { Slot } from '@/lib/types'
import { BookingMode } from './BookingMode'
import { saveSlot } from './SlotForm'

export function SlotsPage() {
  const { open } = useSheet()
  const { data: slots, error } = useSlots()
  const coming = slots?.filter((s) => s.to >= today()) ?? []
  const months = [...new Set(coming.map((s) => s.from.slice(0, 7)))]
  return (
    <div className="grid gap-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Slots</h1>
        <Button type="button" onClick={() => open({ t: 'newSlots' })}>
          Create slots
        </Button>
      </div>
      <BookingMode />
      {error && !slots && <p className="error">{errorText(error)}</p>}
      {slots && !coming.length && <p className="note">No slots yet. Create a whole month of them in one step.</p>}
      {months.map((m) => (
        <section key={m}>
          <h2 className="mb-2">{monthText(`${m}-01`)}</h2>
          <ul>
            {coming
              .filter((s) => s.from.startsWith(m))
              .map((s) => (
                <SlotRow key={s.id} slot={s} />
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function SlotRow({ slot: s }: { slot: Slot }) {
  const { open } = useSheet()
  const shop = useShop()
  const toast = useToast()
  const { save, error, busy } = useSave()
  const canAdd = left(s) > 0 || shop.allowOverbooking
  return (
    <li className="row-line grid gap-2.5 md:grid-cols-[1fr_auto] md:items-center md:gap-6">
      <div className="grid gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <h3>{span(s)}</h3>
          {!s.open && <Badge>Closed</Badge>}
          {s.booked > s.capacity && <Badge variant="warn">{s.booked - s.capacity} over</Badge>}
        </div>
        <Tape slot={s} />
        <p className="text-muted-foreground">
          {s.booked} of {s.capacity} booked. {roomText(s, shop.allowOverbooking)}.
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        {shop.bookingMode === 'slots' && (
          <Button type="button" variant="outline" disabled={!canAdd} onClick={() => open({ t: 'orderForm', slotId: s.id })}>
            Add order
          </Button>
        )}
        <Button type="button" variant="outline" disabled={busy} onClick={() => save(() => saveSlot(s, { open: !s.open }), () => toast(s.open ? 'Slot closed for customers.' : 'Slot is open again.'))}>
          {s.open ? 'Close' : 'Open'}
        </Button>
        <Button type="button" variant="link" onClick={() => open({ t: 'slot', slot: s })}>
          Edit
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
    </li>
  )
}
