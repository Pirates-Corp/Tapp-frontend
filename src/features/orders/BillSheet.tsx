'use client'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/Sheet'
import { useSheet } from '@/features/admin/SheetHost'
import { useShop } from '@/lib/hooks'
import type { Order } from '@/lib/types'
import { BillCard } from './Bill'

export function BillSheet({ order: o }: { order: Order }) {
  const { open, close } = useSheet()
  const shop = useShop()
  return (
    <Sheet title="Bill" sub={o.code} onClose={close}>
      <BillCard order={o} shop={shop} customer={o.customer} />
      {!o.erased && (
        <Button type="button" onClick={() => open({ t: 'message', order: o, template: 'bill' })}>
          Send to customer
        </Button>
      )}
      <Button type="button" variant="outline" onClick={() => open({ t: 'order', id: o.id })}>
        Back to order
      </Button>
      <p className="text-sm text-muted-foreground">This is a simple bill without GST.</p>
    </Sheet>
  )
}
