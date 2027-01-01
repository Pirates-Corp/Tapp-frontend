'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { ErrorText, Field, Select } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { PAY_NAMES, itemsText, rs } from '@/lib/format'
import type { Order, PayMethod } from '@/lib/types'
import { setStatus } from './useMove'

/** Asks for the balance before an order is handed over. */
export function PaySheet({ order: o }: { order: Order }) {
  const { close } = useSheet()
  const { save, error, busy } = useSave()
  const toast = useToast()
  const [amount, setAmount] = useState(String(o.balance))
  const [method, setMethod] = useState<PayMethod>('cash')
  const handOver = (payment: object | null) =>
    save(
      () => setStatus(o.id, 'handed', { payment }),
      (n) => {
        close()
        toast(`${o.code} handed over. ${n.balance > 0 ? `${rs(n.balance)} still due.` : 'Fully paid.'}`)
      },
    )
  return (
    <Sheet title={`${rs(o.balance)} still due`} sub={`${o.customer.name}, ${itemsText(o.items)}`} onClose={close}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Amount received" type="number" min="0" step="any" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Select label="Paid by" value={method} options={Object.entries(PAY_NAMES) as [PayMethod, string][]} onChange={setMethod} />
      </div>
      <ErrorText>{error}</ErrorText>
      <Button type="button" disabled={busy} onClick={() => handOver({ amount: Number(amount), method })}>
        Record payment and hand over
      </Button>
      <Button type="button" variant="outline" disabled={busy} onClick={() => handOver(null)}>
        Hand over, collect later
      </Button>
    </Sheet>
  )
}
