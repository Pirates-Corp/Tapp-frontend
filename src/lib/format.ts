import type { Contact, PayMethod, ProductType, Slot, Status } from './types'

const ZONE = 'Asia/Kolkata'

export const STATUSES: [Status, string][] = [
  ['new', 'New booking'],
  ['progress', 'In progress'],
  ['stitching', 'Stitching'],
  ['done', 'Completed'],
  ['handed', 'Handed over'],
]
export const STATUS_NAMES = Object.fromEntries([...STATUSES, ['cancelled', 'Cancelled']]) as Record<Status, string>
export const PAY_NAMES: Record<PayMethod, string> = { cash: 'Cash', upi: 'UPI', card: 'Card or bank' }
export const TYPE_NAMES: Record<ProductType, string> = {
  blouse: 'Blouse',
  dress: 'Dress or gown',
  kurti: 'Kurti or salwar',
  lehenga: 'Lehenga',
  design: 'Design work',
  alter: 'Alteration',
}
export const isService = (t: ProductType) => t === 'design' || t === 'alter'

/* Days are YYYY-MM-DD texts. They are never turned into local times, so they cannot slip by a day. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(new Date())
const utc = (day: string) => new Date(`${day}T00:00:00Z`)
export const addDays = (day: string, n: number) => new Date(utc(day).getTime() + n * 864e5).toISOString().slice(0, 10)
export const dayText = (day: string) => utc(day).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export const monthText = (day: string) => utc(day).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' })
export const span = (s: { from: string; to: string }) => (s.from === s.to ? dayText(s.from) : `${dayText(s.from)} to ${dayText(s.to)}`)

export const dateText = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: ZONE })
export const timeText = (iso: string) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: ZONE })

export const rs = (n: number) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })
export const count = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`

export const itemsText = (items: { name: string; quantity: number }[]) => items.map((i) => (i.quantity > 1 ? `${i.name} × ${i.quantity}` : i.name)).join(', ')

export const digits = (p: string) => p.replace(/\D/g, '')
/** The number as wa.me needs it. Ten digits are taken as an Indian mobile number. */
export function waNumber(phone: string) {
  const d = digits(phone).replace(/^0+/, '')
  return d.length === 10 ? `91${d}` : d
}
export const waLink = (phone: string, text: string) => `https://wa.me/${waNumber(phone)}?text=${encodeURIComponent(text)}`

export const left = (s: Slot) => s.capacity - s.booked
export const roomText = (s: Slot, overbooking: boolean) => (left(s) > 0 ? count(left(s), 'place') + ' left' : overbooking ? 'Full, still taking orders' : 'Full')

/** One message per phone number, only to people who agreed to them. */
export function audience(contacts: Contact[], who: 'all' | 'active' | 'idle' | 'pick', picked: Set<string>) {
  const seen = new Set<string>()
  return contacts.filter((c) => {
    const key = digits(c.phone).slice(-10)
    const wanted = who === 'all' || (who === 'active' ? c.activeOrders > 0 : who === 'idle' ? c.activeOrders === 0 : picked.has(c.id))
    if (!c.broadcastConsent || !wanted || key.length < 10 || seen.has(key)) return false
    seen.add(key)
    return true
  })
}

/** Slots of `length` days between two dates, leaving out those that overlap one that exists. */
export function planSlots(p: { from: string; to: string; length: number; gap: number }, existing: { from: string; to: string }[]) {
  const slots: { from: string; to: string }[] = []
  let skipped = 0
  if (!p.from || !p.to || !(p.length >= 1) || !(p.gap >= 0)) return { slots, skipped }
  for (let from = p.from; slots.length < 100 && addDays(from, p.length - 1) <= p.to; from = addDays(from, p.length + p.gap)) {
    const to = addDays(from, p.length - 1)
    if (existing.some((s) => s.from <= to && s.to >= from)) skipped++
    else slots.push({ from, to })
  }
  return { slots, skipped }
}
