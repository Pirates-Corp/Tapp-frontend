'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { Area, ErrorText } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { STATUS_NAMES, itemsText } from '@/lib/format'
import type { Order, Status } from '@/lib/types'
import { setStatus } from './useMove'

export function StartSheet({ order: o, status }: { order: Order; status: Status }) {
  const { open, close } = useSheet()
  const { save, error, busy } = useSave()
  const [note, setNote] = useState('')
  return (
    <Sheet title={`Start ${o.code}`} sub={`${o.customer.name}, ${itemsText(o.items)}`} onClose={close}>
      <Area label="Note for the customer (optional)" placeholder="Fabric washed and marked today." maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} />
      <p className="text-muted-foreground">The note shows on the tracking page. Next, you can send the tracking link by {o.updatesBy === 'email' ? 'email' : 'WhatsApp'}.</p>
      <ErrorText>{error}</ErrorText>
      <Button type="button" disabled={busy} onClick={() => save(() => setStatus(o.id, status, { note }), (order) => open({ t: 'message', order, template: status === 'done' ? 'ready' : 'track' }))}>
        Move to {STATUS_NAMES[status].toLowerCase()}
      </Button>
    </Sheet>
  )
}
