'use client'
import Link from 'next/link'
import { Garment } from '@/components/Garment'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { useToast } from '@/components/ui/sonner'
import { OrderRow } from '@/features/orders/OrderCard'
import { BookingMode } from '@/features/slots/BookingMode'
import { STATUSES, count, rs } from '@/lib/format'
import { useBoard, useProducts, useShop, useSummary } from '@/lib/hooks'
import { useSheet } from './SheetHost'

export function HomePage() {
  const { open } = useSheet()
  const { data: summary } = useSummary()
  const { data: board } = useBoard()
  // The board comes sorted by ready date. Orders without one go last.
  const active = board?.orders.filter((o) => ['new', 'progress', 'stitching'].includes(o.status))
  const due = active && [...active.filter((o) => o.dueDate), ...active.filter((o) => !o.dueDate)].slice(0, 5)
  return (
    <div className="grid gap-9">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1>Today</h1>
          <Button type="button" onClick={() => open({ t: 'orderForm' })}>
            New order
          </Button>
        </div>
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {STATUSES.filter(([s]) => s !== 'handed').map(([s, name]) => (
            <li key={s}>
              <Link href={`/admin/orders?status=${s}`} className="grid rounded-[10px] bg-muted px-3.5 py-3">
                <b className="text-[30px] leading-tight">{summary ? (summary.counts[s] ?? 0) : '–'}</b>
                {name}
              </Link>
            </li>
          ))}
          <li className="col-span-2 sm:col-span-1">
            <Link href="/admin/orders?status=owing" className="grid rounded-[10px] bg-tape px-3.5 py-3 text-[#2a0c1b]">
              <b className="text-[30px] leading-tight">{summary ? rs(summary.owing.amount) : '–'}</b>
              To collect{summary ? `, ${count(summary.owing.orders, 'order')}` : ''}
            </Link>
          </li>
        </ul>
      </div>
      <div className="grid items-start gap-9 lg:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="mb-2">Due next</h2>
          {due?.length === 0 && <p className="note">No orders to stitch. Share your booking link to get some.</p>}
          <ul>{due?.map((o) => <OrderRow key={o.id} order={o} />)}</ul>
        </section>
        <div className="grid gap-9">
          <BookingLink />
          <section className="grid gap-3.5">
            <h2>Taking bookings</h2>
            <BookingMode />
          </section>
        </div>
      </div>
      <Products />
    </div>
  )
}

function BookingLink() {
  const shop = useShop()
  const toast = useToast()
  const { open } = useSheet()
  const link = `${location.origin}/s/${shop.slug}`
  return (
    <section className="grid gap-3">
      <h2>Your booking link</h2>
      <p className="note break-all">{link}</p>
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(link).then(() => toast('Link copied.'), () => toast('Copying is blocked here. Select the link and copy it.'))}>
          Copy link
        </Button>
        <a className={buttonVariants({ variant: 'outline' })} href={`/s/${shop.slug}`} target="_blank" rel="noopener">
          See it as a customer
        </a>
        <Button type="button" variant="link" onClick={() => open({ t: 'shop' })}>
          Edit shop details
        </Button>
      </div>
    </section>
  )
}

function Products() {
  const { open } = useSheet()
  const { data: products } = useProducts()
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Products and services</h2>
        <Button type="button" variant="outline" onClick={() => open({ t: 'product' })}>
          Add product
        </Button>
      </div>
      {products?.length === 0 && <p className="note">Add what you stitch. Customers choose from this list when they book.</p>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-3.5 gap-y-5">
        {products?.map((p) => (
          <li key={p.id}>
            <button type="button" className="grid w-full content-start justify-items-stretch gap-1 text-left" onClick={() => open({ t: 'product', product: p })}>
              <Garment product={p} />
              <h3 className="break-words">{p.name}</h3>
              <span>From {rs(p.startingPrice)}</span>
              {!p.visible && (
                <span>
                  <Badge variant="warn">Hidden</Badge>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
