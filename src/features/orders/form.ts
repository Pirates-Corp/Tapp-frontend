import { convert, filled, neededFor } from '@/lib/measurements'
import { digits } from '@/lib/format'
import type { Contact, GetBy, Measures, Order, PayMethod, Person, Photo, Product, Unit, Via } from '@/lib/types'

/** How the tailor gets the measurements. "saved" and "update" are for returning customers. */
export type How = 'now' | 'saved' | 'update' | 'shop' | 'sample'

export interface FormItem {
  key: string
  id?: string
  productId: string
  quantity: string
  photos: Photo[]
}

/** One form for both sides. An order is for one person, so its items share one set of measurements. */
export interface OrderFormState {
  requestId: string
  items: FormItem[]
  slotId: string
  dueDate: string
  how: How
  measurements: Measures
  unit: Unit
  person: Person | null
  name: string
  phone: string
  email: string
  updatesBy: Via
  getBy: GetBy
  address: string
  request: string
  agreedTotal: string
  advance: string
  method: PayMethod
  consent: boolean
  broadcastConsent: boolean
}

export const newItem = (productId = ''): FormItem => ({ key: crypto.randomUUID(), productId, quantity: '1', photos: [] })

export const blankForm = (x: Partial<OrderFormState> = {}): OrderFormState => ({
  requestId: crypto.randomUUID(),
  items: [newItem()],
  slotId: '',
  dueDate: '',
  how: 'now',
  measurements: {},
  unit: 'in',
  person: null,
  name: '',
  phone: '',
  email: '',
  updatesBy: 'whatsapp',
  getBy: 'pickup',
  address: '',
  request: '',
  agreedTotal: '',
  advance: '',
  method: 'cash',
  consent: false,
  broadcastConsent: false,
  ...x,
})

/** Fills the form with a saved person's details. */
export function forPerson(p: Person | Contact, asCustomer: boolean): Partial<OrderFormState> {
  const saved = filled(p.measurements)
  return {
    person: p,
    name: p.name,
    phone: p.phone,
    email: p.email,
    address: p.address,
    updatesBy: p.updatesBy === 'email' && !p.email ? 'whatsapp' : p.updatesBy,
    getBy: p.getBy,
    measurements: saved,
    unit: p.unit,
    how: asCustomer && Object.keys(saved).length ? 'saved' : 'now',
  }
}

export function fromOrder(o: Order): OrderFormState {
  const unit = o.items.find((i) => Object.keys(i.measurements).length)?.unit ?? 'in'
  return blankForm({
    items: o.items.map((i) => ({ key: i.id, id: i.id, productId: i.productId, quantity: String(i.quantity), photos: i.photos })),
    slotId: o.slotId ?? '',
    dueDate: o.dueDate,
    how: o.items[0]!.measureMode,
    measurements: Object.assign({}, ...o.items.map((i) => convert(i.measurements, i.unit, unit))),
    unit,
    name: o.customer.name,
    phone: o.customer.phone,
    email: o.customer.email,
    updatesBy: o.updatesBy,
    getBy: o.getBy,
    address: o.deliveryAddress,
    request: o.request,
    agreedTotal: o.agreedTotal === null ? '' : String(o.agreedTotal),
  })
}

export const pieces = (f: OrderFormState) => f.items.reduce((n, i) => n + (Number(i.quantity) || 0), 0)

/** The price from the list. Items already in an order keep the price they were ordered at. */
export const listTotal = (f: OrderFormState, products: Product[], editing?: Order) =>
  f.items.reduce((sum, i) => {
    const was = editing?.items.find((x) => x.id === i.id && x.productId === i.productId)
    return sum + (was?.unitPrice ?? products.find((p) => p.id === i.productId)?.startingPrice ?? 0) * (Number(i.quantity) || 0)
  }, 0)

const amount = (v: string) => v.trim() !== '' && Number(v) >= 0

/** The first thing to fix, in the order of the form. The backend checks everything again. */
export function problem(f: OrderFormState, side: 'customer' | 'tailor', needsSlot: boolean): string {
  if (f.items.some((i) => !i.productId)) return 'Choose what to stitch.'
  if (f.items.some((i) => !Number.isInteger(Number(i.quantity)) || Number(i.quantity) < 1)) return 'Enter how many pieces.'
  if (needsSlot && !f.slotId) return 'Choose a slot.'
  if (!f.name.trim()) return 'Enter a name.'
  if (digits(f.phone).length < 10) return 'Enter a phone number with at least 10 digits.'
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email.trim())) return 'Check the email address.'
  if (f.updatesBy === 'email' && !f.email.trim()) return 'Enter an email address, or choose WhatsApp for updates.'
  if (f.getBy === 'delivery' && !f.address.trim()) return 'Enter the delivery address.'
  if (side === 'customer') return f.consent ? '' : 'Please agree to the shop keeping your details, so that it can make your order.'
  if (f.agreedTotal && !amount(f.agreedTotal)) return 'Enter the agreed total as a number.'
  if (f.advance && !amount(f.advance)) return 'Enter the advance as a number.'
  return ''
}

/** What the backend expects. `types` gives the kind of each chosen product. */
export function toBody(f: OrderFormState, products: Pick<Product, 'id' | 'type'>[], side: 'customer' | 'tailor', editing = false) {
  const measureMode = f.how === 'shop' || f.how === 'sample' ? f.how : 'now'
  return {
    ...(!editing && { requestId: f.requestId }),
    items: f.items.map((i) => {
      const type = products.find((p) => p.id === i.productId)?.type
      const wanted = type ? neededFor([type]) : []
      return {
        id: i.id,
        productId: i.productId,
        quantity: Number(i.quantity),
        measureMode: wanted.length ? measureMode : 'now',
        measurements: measureMode === 'now' ? Object.fromEntries(Object.entries(filled(f.measurements)).filter(([k]) => wanted.includes(k))) : {},
        unit: f.unit,
        photoKeys: i.photos.map((p) => p.key),
      }
    }),
    slotId: f.slotId || null,
    contactId: f.person?.id ?? null,
    customer: { name: f.name, phone: f.phone, email: f.email.trim() },
    updatesBy: f.updatesBy,
    getBy: f.getBy,
    deliveryAddress: f.address,
    request: f.request,
    consent: f.consent,
    broadcastConsent: f.broadcastConsent,
    ...(side === 'tailor' && {
      dueDate: f.dueDate,
      agreedTotal: f.agreedTotal.trim() === '' ? null : Number(f.agreedTotal),
      ...(!editing && { advance: Number(f.advance) > 0 ? { amount: Number(f.advance), method: f.method } : null }),
    }),
  }
}
