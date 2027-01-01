'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { ErrorText, Field } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { span } from '@/lib/format'
import type { Slot } from '@/lib/types'

export const saveSlot = (s: Slot, x: Partial<Slot>) => {
  const { from, to, capacity, open } = { ...s, ...x }
  return api<Slot>(`/slots/${s.id}`, { method: 'PUT', body: { from, to, capacity, open } })
}

export function SlotForm({ slot }: { slot: Slot }) {
  const { close } = useSheet()
  const toast = useToast()
  const { save, error, busy } = useSave()
  const [from, setFrom] = useState(slot.from)
  const [to, setTo] = useState(slot.to)
  const [capacity, setCapacity] = useState(String(slot.capacity))
  const finish = (text: string) => () => {
    close()
    toast(text)
  }
  return (
    <Sheet title="Edit slot" sub={`${slot.booked} of ${slot.capacity} booked`} onClose={close}>
      <form
        className="grid gap-[18px]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save(() => saveSlot(slot, { from, to, capacity: Number(capacity) }), finish('Slot saved.'))
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <Field label="First day" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Field label="Last day" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <Field label="Pieces you can take" type="number" min="1" inputMode="numeric" value={capacity} onChange={(e) => setCapacity(e.target.value)} />
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>
          Save slot
        </Button>
      </form>
      <Button type="button" variant="link" disabled={busy} onClick={() => confirm(`Delete the slot ${span(slot)}?`) && save(() => api(`/slots/${slot.id}`, { method: 'DELETE' }), finish('Slot deleted.'))}>
        Delete slot
      </Button>
    </Sheet>
  )
}
