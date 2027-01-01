'use client'
import { Button, buttonVariants } from '@/components/ui/button'
import { useState } from 'react'
import { Garment } from '@/components/Garment'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { Area, ErrorText, Field, Select } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { PAY_NAMES, rs, timeText } from '@/lib/format'
import { useOrder } from '@/lib/hooks'
import type { Order, PayMethod } from '@/lib/types'
import { Money } from './Bill'
import { DueText, StatusSelect } from './OrderCard'
import { MeasureList } from './OrderForm'
import { Tags } from './Tags'

export function OrderSheet({ id }: { id: string }) {
  const { open, close } = useSheet()
  const { data: o, error } = useOrder(id)
  if (!o)
    return (
      <Sheet title={error ? 'Order not found' : 'Loading…'} onClose={close}>
        {null}
      </Sheet>
    )
  return (
    <Sheet title={o.customer.name} sub={`${o.code}, booked ${timeText(o.createdAt)}`} onClose={close}>
      {o.erased && <p className="note">This customer&apos;s details were deleted. The bill is kept.</p>}
      <div className="grid gap-2">
        <p>
          <DueText order={o} />
        </p>
        <Tags order={o} />
      </div>
      <label className="grid gap-1 text-[15px] font-medium">
        Status
        <StatusSelect order={o} label="Status" />
      </label>
      <div className="flex flex-wrap gap-2.5">
        {!o.erased && (
          <>
            <Button type="button" onClick={() => open({ t: 'message', order: o, template: o.status === 'new' ? 'ask' : o.status === 'done' ? 'ready' : 'track' })}>
              Message customer
            </Button>
            <Button type="button" variant="outline" onClick={() => open({ t: 'orderForm', editing: o })}>
              Edit order
            </Button>
            <a className={buttonVariants({ variant: 'outline' })} href={`/t/${o.trackingToken}`} target="_blank" rel="noopener">
              See tracking page
            </a>
          </>
        )}
      </div>
      <Payments order={o} />
      <Items order={o} />
      {o.request && (
        <div>
          <h3>Customer asked for</h3>
          <p className="break-words whitespace-pre-wrap">{o.request}</p>
        </div>
      )}
      {!o.erased && (
        <>
          <Notes order={o} />
          <div>
            <h3>{o.getBy === 'delivery' ? 'Deliver to' : 'Pickup at the shop'}</h3>
            {o.getBy === 'delivery' && <p className="whitespace-pre-wrap">{o.deliveryAddress}</p>}
          </div>
          <p>
            <a className={buttonVariants({ variant: 'link' })} href={`tel:${o.customer.phone.replace(/[^\d+]/g, '')}`}>
              {o.customer.phone}
            </a>
            {o.customer.email && (
              <>
                <br />
                {o.customer.email}
              </>
            )}
          </p>
          {o.contactId && (
            <Button type="button" variant="outline" className="justify-self-start" onClick={() => open({ t: 'contact', id: o.contactId! })}>
              See customer
            </Button>
          )}
        </>
      )}
    </Sheet>
  )
}

const METHODS = Object.entries(PAY_NAMES) as [PayMethod, string][]

function Payments({ order: o }: { order: Order }) {
  const { open } = useSheet()
  const { save, error, busy } = useSave()
  const toast = useToast()
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PayMethod>('cash')
  const last = o.payments.at(-1)
  const live = o.status !== 'cancelled'
  return (
    <section className="grid gap-3.5">
      <h3>Payment</h3>
      {live ? <Money order={o} /> : <p>{o.paid ? `${rs(o.paid)} was paid before this order was cancelled.` : 'Nothing was paid.'}</p>}
      {o.balance > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount received" type="number" min="0" step="any" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Select label="Paid by" value={method} options={METHODS} onChange={setMethod} />
        </div>
      )}
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap gap-2.5">
        {o.balance > 0 && (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() =>
              save(
                () => api<Order>(`/orders/${o.id}/payments`, { method: 'POST', body: { amount: Number(amount), method } }),
                (n) => {
                  setAmount('')
                  toast(n.balance > 0 ? `Payment added. ${rs(n.balance)} still due.` : 'Payment added. Fully paid.')
                },
              )
            }
          >
            Record payment
          </Button>
        )}
        {live && (
          <Button type="button" variant="outline" onClick={() => open({ t: 'bill', order: o })}>
            See bill
          </Button>
        )}
        {last && (
          <Button
            type="button"
            variant="link"
            disabled={busy}
            onClick={() => confirm(`Remove the last payment of ${rs(last.amount)}?`) && save(() => api(`/orders/${o.id}/payments/${last.id}`, { method: 'DELETE' }), () => toast(`${rs(last.amount)} payment removed.`))}
          >
            Remove last payment
          </Button>
        )}
      </div>
    </section>
  )
}

function Items({ order: o }: { order: Order }) {
  const { save, error, busy } = useSave()
  const toast = useToast()
  const measured = o.items.some((i) => Object.keys(i.measurements).length)
  return (
    <section className="grid gap-3.5">
      <h3>{o.items.length > 1 ? 'Items' : 'Item'}</h3>
      {o.items.map((i) => {
        const values = Object.entries(i.measurements)
        return (
          <div key={i.id} className="grid gap-3 border-t border-border pt-3.5">
            <div className="flex items-center gap-3">
              <Garment product={i} small />
              <div>
                <b>
                  {i.name}
                  {i.quantity > 1 && ` × ${i.quantity}`}
                </b>
                <p className="text-muted-foreground">{rs(i.unitPrice * i.quantity)}</p>
              </div>
            </div>
            {values.length > 0 && <MeasureList values={values} unit={i.unit} />}
            {i.measureMode === 'shop' && <p>To be measured at the shop.</p>}
            {i.measureMode === 'sample' && <p>Copy the sample garment the customer brings.</p>}
            {i.photos.map((p, n) => (
              <a key={p.key} href={p.url} target="_blank" rel="noopener" className="justify-self-start">
                <img src={p.url} alt={`Reference photo ${n + 1} for ${i.name}`} className="max-h-[260px] max-w-full rounded-[10px]" />
              </a>
            ))}
          </div>
        )
      })}
      <ErrorText>{error}</ErrorText>
      {measured && o.source === 'link' && o.contactId && (
        <Button type="button" variant="outline" className="justify-self-start" disabled={busy} onClick={() => save(() => api(`/orders/${o.id}/save-measurements`, { method: 'POST' }), () => toast('Measurements saved to the customer.'))}>
          Save measurements to the customer
        </Button>
      )}
    </section>
  )
}

function Notes({ order: o }: { order: Order }) {
  const { save, error, busy } = useSave()
  const toast = useToast()
  const [text, setText] = useState('')
  return (
    <section className="grid gap-3.5">
      <h3>Notes on the tracking page</h3>
      {o.notes.map((n) => (
        <div key={n.id} className="note flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="break-words whitespace-pre-wrap">{n.text}</p>
            <p className="text-sm text-muted-foreground">{timeText(n.at)}</p>
          </div>
          <Button type="button" variant="link" disabled={busy} onClick={() => save(() => api(`/orders/${o.id}/notes/${n.id}`, { method: 'DELETE' }), () => toast('Note removed.'))}>
            Remove
          </Button>
        </div>
      ))}
      <Area label="Add a note for the customer" maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} />
      <ErrorText>{error}</ErrorText>
      <Button
        type="button"
        variant="outline" className="justify-self-start"
        disabled={busy || !text.trim()}
        onClick={() =>
          save(
            () => api(`/orders/${o.id}/notes`, { method: 'POST', body: { text } }),
            () => {
              setText('')
              toast('Note added to the tracking page.')
            },
          )
        }
      >
        Add note
      </Button>
    </section>
  )
}
