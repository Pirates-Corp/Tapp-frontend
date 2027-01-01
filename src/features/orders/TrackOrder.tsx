'use client'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { useState } from 'react'
import useSWR from 'swr'
import { Garment } from '@/components/Garment'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { Area, ErrorText, Segments } from '@/components/ui/fields'
import { api, errorText } from '@/lib/api'
import { STATUSES, dayText, itemsText, timeText } from '@/lib/format'
import type { GetBy, Tracking } from '@/lib/types'
import { BillCard, Money } from './Bill'
import { ShopPlace } from './OrderForm'

export function TrackOrder({ token, first }: { token: string; first: Tracking }) {
  const { data, mutate } = useSWR(`/public/track/${token}`, api<Tracking>, { fallbackData: first, refreshInterval: 30000, revalidateOnMount: false })
  const o = data ?? first
  const [sheet, setSheet] = useState<'bill' | 'delivery' | null>(null)
  const at = STATUSES.findIndex(([s]) => s === o.status)
  const live = o.status !== 'cancelled'
  const delivery = o.getBy === 'delivery'

  return (
    <div className="grid gap-6">
      <h1>Your order</h1>
      <div className="flex items-start gap-3">
        <Garment product={o.items[0]!} small />
        <div>
          <h2>{itemsText(o.items)}</h2>
          <p className="text-muted-foreground">
            {o.code}, {o.dueDate ? `ready by ${dayText(o.dueDate)}` : 'ready date to be confirmed'}
          </p>
        </div>
      </div>

      {live ? (
        <ol>
          {STATUSES.map(([s, name], i) => {
            const on = i <= at
            const time = on && o.history.findLast((h) => h.status === s)
            return (
              <li key={s} aria-current={i === at ? 'step' : undefined} className={`grid min-h-[78px] grid-cols-[34px_1fr] gap-4 first:[&>i]:rounded-t last:[&>i]:rounded-b ${on ? 'step-on' : 'text-muted-foreground'}`}>
                <i className="bg-muted" />
                <div>
                  <h3>{s === 'new' ? 'Booking received' : s === 'handed' ? (delivery ? 'Delivered' : 'Picked up') : name}</h3>
                  {time && <p className="text-sm text-muted-foreground">{timeText(time.at)}</p>}
                  {i === at && i < 4 && <Badge variant="tape">Now</Badge>}
                </div>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="error">This order was cancelled.</p>
      )}

      {o.notes.length > 0 && (
        <section className="grid gap-3.5">
          <h2>Notes from the tailor</h2>
          {o.notes.map((n) => (
            <div key={n.id} className="note">
              <p className="break-words whitespace-pre-wrap">{n.text}</p>
              <p className="text-sm text-muted-foreground">{timeText(n.at)}</p>
            </div>
          ))}
        </section>
      )}

      {live && (
        <section className="grid gap-3.5">
          <h2>Payment</h2>
          <Money order={o} />
          <Button type="button" variant="outline" className="justify-self-start" onClick={() => setSheet('bill')}>
            See bill
          </Button>
        </section>
      )}

      <section className="grid gap-3.5">
        <h2>{delivery ? 'Delivery' : 'Pickup'}</h2>
        {delivery ? <p className="whitespace-pre-wrap">{o.deliveryAddress}</p> : <ShopPlace shop={o.shop} />}
        {live && o.status !== 'handed' && (
          <Button type="button" variant="outline" className="justify-self-start" onClick={() => setSheet('delivery')}>
            Change pickup or delivery
          </Button>
        )}
      </section>
      {o.shop.phone && (
        <p>
          Questions? Call {o.shop.name}:{' '}
          <a className={buttonVariants({ variant: 'link' })} href={`tel:${o.shop.phone.replace(/[^\d+]/g, '')}`}>
            {o.shop.phone}
          </a>
        </p>
      )}

      {sheet === 'bill' && (
        <Sheet title="Bill" sub={o.code} onClose={() => setSheet(null)}>
          <BillCard order={o} shop={o.shop} customer={{ name: o.customerName }} />
        </Sheet>
      )}
      {sheet === 'delivery' && (
        <DeliverySheet
          order={o}
          onClose={() => setSheet(null)}
          save={async (body) => {
            await mutate(await api<Tracking>(`/public/track/${token}/delivery`, { method: 'PUT', body }), { revalidate: false })
          }}
        />
      )}
    </div>
  )
}

function DeliverySheet({ order, save, onClose }: { order: Tracking; save: (x: { getBy: GetBy; deliveryAddress: string }) => Promise<void>; onClose: () => void }) {
  const [getBy, setGetBy] = useState(order.getBy)
  const [deliveryAddress, setAddress] = useState(order.deliveryAddress)
  const [error, setError] = useState('')
  const toast = useToast()
  return (
    <Sheet title="Pickup or delivery" onClose={onClose}>
      <form
        className="grid gap-[18px]"
        onSubmit={async (e) => {
          e.preventDefault()
          try {
            await save({ getBy, deliveryAddress })
            toast('Saved. The tailor can see the change.')
            onClose()
          } catch (err) {
            setError(errorText(err))
          }
        }}
      >
        <Segments label="Getting it back" options={[['pickup', 'Pick up at shop'], ['delivery', 'Deliver']]} value={getBy} onChange={setGetBy} />
        {getBy === 'delivery' ? <Area label="Delivery address" autoComplete="street-address" value={deliveryAddress} onChange={(e) => setAddress(e.target.value)} /> : <ShopPlace shop={order.shop} />}
        <ErrorText>{error}</ErrorText>
        <Button>Save</Button>
      </form>
    </Sheet>
  )
}
