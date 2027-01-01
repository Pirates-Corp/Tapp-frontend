'use client'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { useSheet } from '@/features/admin/SheetHost'
import { api } from '@/lib/api'
import { useContacts, useProducts, useRefresh, useShop, useSlots } from '@/lib/hooks'
import type { Contact, Order } from '@/lib/types'
import { OrderForm } from './OrderForm'
import { blankForm, forPerson, fromOrder, toBody, type OrderFormState } from './form'

export function OrderFormSheet({ editing, contact, slotId }: { editing?: Order; contact?: Contact; slotId?: string }) {
  const { open, close } = useSheet()
  const toast = useToast()
  const refresh = useRefresh()
  const shop = useShop()
  const { data: products } = useProducts()
  const { data: slots } = useSlots()
  const { data: contacts } = useContacts()
  const [form, setForm] = useState<OrderFormState>(() => (editing ? fromOrder(editing) : blankForm({ slotId, ...(contact && forPerson(contact, false)) })))

  async function submit() {
    // A product that was deleted since is still known from the order itself.
    const known = [...products!, ...(editing?.items.map((i) => ({ id: i.productId, type: i.type })) ?? [])]
    const body = { ...toBody(form, known, 'tailor', !!editing), ...(editing && { contactId: editing.contactId }) }
    const o = await api<Order>(editing ? `/orders/${editing.id}` : '/orders', { method: editing ? 'PUT' : 'POST', body })
    await refresh()
    if (editing) open({ t: 'order', id: o.id })
    else close()
    toast(editing ? 'Order saved.' : o.overbooked ? `${o.code} added, marked as overbooked.` : `${o.code} added.`)
  }

  return (
    <Sheet title={editing ? `Edit ${editing.code}` : 'New order'} sub={editing ? undefined : 'For a customer at the shop or on the phone'} onClose={close}>
      {products && slots && contacts ? (
        <OrderForm side="tailor" shop={shop} products={products} slots={slots} contacts={contacts} form={form} change={(x) => setForm((f) => ({ ...f, ...x }))} submit={submit} uploadPath="/uploads" editing={editing} />
      ) : (
        <p>Loading…</p>
      )}
    </Sheet>
  )
}
