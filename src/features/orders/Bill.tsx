import { PAY_NAMES, dateText, dayText, rs } from '@/lib/format'
import type { Bill } from '@/lib/types'

/** Until the tailor starts the order, agrees a total or takes money, prices are only starting prices. */
export const settled = (o: Bill) => o.agreedTotal !== null || o.payments.length > 0 || o.status !== 'new'

/** The first payment is an advance, unless it paid for everything. */
export const payLabel = (o: Bill, n: number) => (n === 0 && o.payments[0]!.amount < o.total ? 'Advance paid' : 'Paid')

export function Money({ order: o }: { order: Bill }) {
  const fixed = settled(o)
  const line = 'flex justify-between gap-3.5'
  const many = o.items.length > 1 || o.agreedTotal !== null
  return (
    <>
      <dl className="grid gap-1.5">
        {many &&
          o.items.map((i) => (
            <div key={i.id} className={line}>
              <dt>
                {i.name}
                {i.quantity > 1 && ` × ${i.quantity}`}
              </dt>
              <dd className="font-semibold">{rs(i.unitPrice * i.quantity)}</dd>
            </div>
          ))}
        <div className={line}>
          <dt>{o.agreedTotal !== null ? 'Agreed total' : fixed ? 'Total' : 'Starting price'}</dt>
          <dd className="font-semibold">{rs(o.total)}</dd>
        </div>
        {o.payments.map((p, n) => (
          <div key={p.id} className={line}>
            <dt>
              {payLabel(o, n)}, {PAY_NAMES[p.method]}, {dateText(p.at)}
            </dt>
            <dd className="font-semibold">{rs(p.amount)}</dd>
          </div>
        ))}
        {fixed && (
          <div className={`${line} border-t border-border pt-2 text-xl font-bold`}>
            <dt>{o.balance > 0 ? 'Balance due' : o.balance < 0 ? 'To give back' : 'Fully paid'}</dt>
            <dd>{rs(Math.abs(o.balance))}</dd>
          </div>
        )}
      </dl>
      {!fixed && <p className="text-sm text-muted-foreground">The tailor confirms the final price.</p>}
    </>
  )
}

export function BillCard({ order: o, shop, customer }: { order: Bill; shop: { name: string; address: string; phone: string }; customer: { name: string; phone?: string } }) {
  return (
    <div className="grid gap-4 rounded-xl border border-border bg-card px-4 py-[18px]">
      <div>
        <h3>{shop.name}</h3>
        <p className="text-sm text-muted-foreground">{[shop.address, shop.phone].filter(Boolean).join(', ')}</p>
      </div>
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <span className="text-sm text-muted-foreground">Bill to</span>
          <br />
          <b>{customer.name}</b>
          {customer.phone && (
            <>
              <br />
              {customer.phone}
            </>
          )}
        </div>
        <div>
          <span className="text-sm text-muted-foreground">Order {o.code}</span>
          <br />
          <b>{dateText(o.createdAt)}</b>
          {o.dueDate && (
            <>
              <br />
              Ready by {dayText(o.dueDate)}
            </>
          )}
        </div>
      </div>
      {o.items.length === 1 && o.agreedTotal === null && (
        <p>
          <b>{o.items[0]!.name}</b>
          <br />
          <span className="text-muted-foreground">{o.items[0]!.quantity > 1 ? `${o.items[0]!.quantity} pieces at ${rs(o.items[0]!.unitPrice)}` : '1 piece'}</span>
        </p>
      )}
      <Money order={o} />
    </div>
  )
}
