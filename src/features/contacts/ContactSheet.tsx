'use client'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import useSWR from 'swr'
import { Sheet } from '@/components/ui/Sheet'
import { useSheet } from '@/features/admin/SheetHost'
import { MeasureList } from '@/features/orders/OrderForm'
import { api } from '@/lib/api'
import { STATUS_NAMES, dateText, dayText, digits, itemsText, rs } from '@/lib/format'
import { useContacts } from '@/lib/hooks'
import type { Order } from '@/lib/types'

export function ContactSheet({ id }: { id: string }) {
  const { open, close } = useSheet()
  const { data: contacts } = useContacts()
  const { data: history } = useSWR(`/orders?contactId=${id}`, api<{ orders: Order[] }>)
  const c = contacts?.find((x) => x.id === id)
  if (!c)
    return (
      <Sheet title={contacts ? 'Customer not found' : 'Loading…'} onClose={close}>
        {null}
      </Sheet>
    )
  const key = (p: string) => digits(p).slice(-10)
  const family = contacts!.filter((x) => x.id !== c.id && key(x.phone) === key(c.phone))
  const measures = Object.entries(c.measurements)
  return (
    <Sheet title={c.name} sub={[c.phone, c.email].filter(Boolean).join(', ')} onClose={close}>
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" onClick={() => open({ t: 'orderForm', contact: c })}>
          New order
        </Button>
        <Button type="button" variant="outline" onClick={() => open({ t: 'messageContact', contact: c })}>
          Message
        </Button>
        <Button type="button" variant="outline" onClick={() => open({ t: 'contactForm', contact: c })}>
          Edit
        </Button>
      </div>
      <p>
        <Badge variant={c.broadcastConsent ? 'tape' : 'default'}>{c.broadcastConsent ? 'Gets group messages' : 'Has not agreed to group messages'}</Badge>
      </p>
      {c.address && (
        <div>
          <h3>Delivery address</h3>
          <p className="whitespace-pre-wrap">{c.address}</p>
        </div>
      )}
      <div>
        <h3>Notes</h3>
        <p className="break-words whitespace-pre-wrap">{c.notes || <span className="text-muted-foreground">None yet.</span>}</p>
      </div>
      <div className="grid gap-2">
        <h3>Measurements</h3>
        {measures.length ? (
          <>
            {c.measuredAt && <p className="text-sm text-muted-foreground">Saved {dateText(c.measuredAt)}</p>}
            <MeasureList values={measures} unit={c.unit} />
          </>
        ) : (
          <p className="text-muted-foreground">None yet.</p>
        )}
      </div>
      <div>
        <h3>Others on this phone number</h3>
        {family.map((x) => (
          <button key={x.id} type="button" className="row-line w-full text-left font-semibold" onClick={() => open({ t: 'contact', id: x.id })}>
            {x.name}
          </button>
        ))}
        {!family.length && <p className="text-muted-foreground">No one else yet.</p>}
        <Button type="button" variant="outline" className="mt-2" onClick={() => open({ t: 'contactForm', like: c })}>
          Add a person
        </Button>
      </div>
      <div>
        <h3>Orders</h3>
        {history?.orders.map((o) => (
          <button key={o.id} type="button" className="row-line grid w-full text-left" onClick={() => open({ t: 'order', id: o.id })}>
            <b>{itemsText(o.items)}</b>
            <span className="text-muted-foreground">
              {o.code}, {STATUS_NAMES[o.status].toLowerCase()}
              {o.dueDate && `, due ${dayText(o.dueDate)}`}
              {o.balance > 0 && `, ${rs(o.balance)} to pay`}
            </span>
          </button>
        ))}
        {history && !history.orders.length && <p className="text-muted-foreground">None yet.</p>}
      </div>
    </Sheet>
  )
}
