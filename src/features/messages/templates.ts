import { payLabel, settled } from '@/features/orders/Bill'
import { PAY_NAMES, dateText, dayText, itemsText, left, rs, span } from '@/lib/format'
import type { Order, Shop, Slot } from '@/lib/types'

export type OrderTemplate = 'track' | 'ask' | 'ready' | 'bill' | 'delay'
export const ORDER_TEMPLATES: [OrderTemplate, string][] = [
  ['track', 'Tracking link'],
  ['ask', 'Ask a question'],
  ['ready', 'Ready'],
  ['bill', 'Bill'],
  ['delay', 'Running late'],
]

const bill = (o: Order, shop: Shop) =>
  [
    shop.name,
    `Bill for order ${o.code}`,
    `Customer: ${o.customer.name}`,
    '',
    ...o.items.map((i) => `${i.name}${i.quantity > 1 ? ` × ${i.quantity}` : ''}: ${rs(i.unitPrice * i.quantity)}`),
    `${o.agreedTotal !== null ? 'Agreed total' : settled(o) ? 'Total' : 'Starting price'}: ${rs(o.total)}`,
    ...o.payments.map((p, n) => `${payLabel(o, n)} (${PAY_NAMES[p.method]}, ${dateText(p.at)}): ${rs(p.amount)}`),
    !settled(o) ? 'The final price will be confirmed.' : o.balance > 0 ? `Balance due: ${rs(o.balance)}` : o.balance < 0 ? `To give back: ${rs(-o.balance)}` : 'Fully paid. Thank you.',
  ].join('\n')

export function orderMessage(t: OrderTemplate, o: Order, shop: Shop, origin: string): string {
  const what = `${itemsText(o.items)} (${o.code})`
  const hello = `Hello ${o.customer.name}, `
  const link = `${origin}/t/${o.trackingToken}`
  switch (t) {
    case 'track':
      return `${hello}we have started your ${what}. ${o.dueDate ? `It should be ready by ${dayText(o.dueDate)}. ` : ''}Follow it here: ${link}`
    case 'ask':
      return `${hello}a quick question about your ${what}: `
    case 'ready': {
      const place = [shop.address, shop.hours].filter(Boolean).join(', ')
      return `${hello}your ${what} is ready. ${o.getBy === 'delivery' ? `We will deliver it to: ${o.deliveryAddress}.` : `Please pick it up at ${place || 'the shop'}.`}${o.balance > 0 ? ` Balance to pay: ${rs(o.balance)}.` : ''}`
    }
    case 'bill':
      return bill(o, shop)
    case 'delay':
      return `${hello}your ${what} needs a little more time. ${o.dueDate ? `The new ready date is ${dayText(o.dueDate)}.` : 'We will send you the new ready date soon.'}`
  }
}

export type CastTemplate = 'slots' | 'holiday' | 'own'
export const CAST_TEMPLATES: [CastTemplate, string][] = [
  ['slots', 'Slots open'],
  ['holiday', 'Shop closed'],
  ['own', 'Write my own'],
]
export function castMessage(t: CastTemplate, shop: Shop, slots: Slot[], origin: string): string {
  if (t === 'own') return 'Hello {name}, '
  if (t === 'holiday') return `Hello {name}, ${shop.name} will be closed for the festival. Orders will continue when we reopen.`
  const free = slots.filter((s) => s.open && (left(s) > 0 || shop.allowOverbooking)).slice(0, 4)
  const when = shop.bookingMode === 'open' ? 'Booking is open now.' : free.length ? `Open slots:\n${free.map((s) => `${span(s)}, ${left(s) > 0 ? `${left(s)} left` : 'still taking orders'}`).join('\n')}` : 'All slots are full right now.'
  return `Hello {name}, ${shop.name} is taking festival orders. ${when}\nBook here: ${origin}/s/${shop.slug}`
}
