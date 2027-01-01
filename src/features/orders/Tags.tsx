import { Badge } from '@/components/ui/badge'
import { rs, today } from '@/lib/format'
import type { Order } from '@/lib/types'

export const isLate = (o: Order) => !!o.dueDate && o.dueDate < today() && ['new', 'progress', 'stitching'].includes(o.status)

export function Tags({ order: o }: { order: Order }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {o.status !== 'cancelled' && o.total > 0 && (o.balance > 0 ? <Badge variant={o.status === 'handed' ? 'warn' : 'default'}>{rs(o.balance)} due</Badge> : o.balance < 0 ? <Badge variant="warn">{rs(-o.balance)} to give back</Badge> : <Badge variant="tape">Paid</Badge>)}
      {o.overbooked && <Badge variant="warn">Overbooked</Badge>}
      <Badge>{o.source === 'shop' ? 'Shop visit' : 'Booking link'}</Badge>
      {o.getBy === 'delivery' && <Badge>Delivery</Badge>}
    </span>
  )
}
