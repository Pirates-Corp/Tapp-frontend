import { describe, expect, it } from 'vitest'
import { CAST_TEMPLATES, castMessage, orderMessage } from '@/features/messages/templates'
import { blankForm, listTotal, newItem, problem, toBody } from '@/features/orders/form'
import { addDays, audience, planSlots, rs, span, waNumber } from '@/lib/format'
import { convert, neededFor } from '@/lib/measurements'
import type { Contact, Order, Product, Shop, Slot } from '@/lib/types'

const shop: Shop = { id: 's', name: 'Blue Thimble', slug: 'blue', phone: '', address: '22 Market Road', hours: '', email: '', bookingMode: 'slots', allowOverbooking: false }
const contact = (x: Partial<Contact>): Contact => ({ id: '1', name: 'A', phone: '5550100011', email: '', address: '', measurements: {}, unit: 'in', measuredAt: null, updatesBy: 'whatsapp', getBy: 'pickup', notes: '', broadcastConsent: true, createdAt: '', orders: 0, activeOrders: 0, ...x })
const blouse: Product = { id: 'b', name: 'Blouse', description: '', type: 'blouse', startingPrice: 650, photoKey: '', photoUrl: null, color: '', visible: true }

describe('dates and money', () => {
  it('crosses months and leap days', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(span({ from: '2027-01-04', to: '2027-01-08' })).toBe('4 Jan to 8 Jan')
  })
  it('groups rupees the Indian way', () => expect([rs(125000), rs(99.5)]).toEqual(['₹1,25,000', '₹99.50']))
  it('adds 91 to ten digits only', () => expect(['55501 00011', '+91 55501 00011', '05550100011'].map(waNumber)).toEqual(Array(3).fill('915550100011')))
})

describe('planSlots', () => {
  const plan = { from: '2027-01-01', to: '2027-01-12', length: 5, gap: 1 }
  it('fills the range and leaves days off', () => expect(planSlots(plan, []).slots).toEqual([{ from: '2027-01-01', to: '2027-01-05' }, { from: '2027-01-07', to: '2027-01-11' }]))
  it('leaves out overlaps', () => expect(planSlots(plan, [{ from: '2027-01-05', to: '2027-01-06' }])).toMatchObject({ slots: [{ from: '2027-01-07' }], skipped: 1 }))
  it('ignores bad input', () => expect(planSlots({ ...plan, length: 0 }, []).slots).toEqual([]))
})

describe('group messages', () => {
  const people = [contact({ id: '1' }), contact({ id: '2', phone: '+91 55501 00011' }), contact({ id: '3', phone: '5550100013', activeOrders: 1 }), contact({ id: '4', phone: '5550100014', broadcastConsent: false })]
  it('go once per number, and only to those who agreed', () => {
    expect(audience(people, 'all', new Set()).map((c) => c.id)).toEqual(['1', '3'])
    expect(audience(people, 'active', new Set()).map((c) => c.id)).toEqual(['3'])
    expect(audience(people, 'pick', new Set(['2', '4'])).map((c) => c.id)).toEqual(['2'])
  })
  it('list only slots with room, unless overbooking is on', () => {
    const slots: Slot[] = [{ id: 'a', from: '2027-01-01', to: '2027-01-05', capacity: 2, booked: 2, open: true }]
    expect(castMessage('slots', shop, slots, 'https://x')).toContain('All slots are full')
    expect(castMessage('slots', { ...shop, allowOverbooking: true }, slots, 'https://x')).toContain('still taking orders')
    for (const [t] of CAST_TEMPLATES) expect(castMessage(t, shop, slots, 'https://x')).toContain('{name}')
  })
})

describe('order form', () => {
  const form = blankForm({ items: [newItem('b')], slotId: 's1', name: 'Anitha', phone: '5550100011', consent: true })
  it('asks for the first thing that is missing', () => {
    expect(problem(form, 'customer', true)).toBe('')
    expect(problem({ ...form, slotId: '' }, 'customer', true)).toBe('Choose a slot.')
    expect(problem({ ...form, slotId: '' }, 'customer', false)).toBe('')
    expect(problem({ ...form, consent: false }, 'customer', true)).toContain('agree')
    expect(problem({ ...form, updatesBy: 'email' }, 'customer', true)).toContain('email')
    expect(problem({ ...form, advance: 'x' }, 'tailor', true)).toContain('advance')
  })
  it('sends only the measurements each item needs', () => {
    const f = { ...form, measurements: { Bust: '36', Hip: '38', Waist: ' ' } }
    expect(toBody(f, [blouse], 'customer').items[0]!.measurements).toEqual({ Bust: '36' })
    expect(toBody({ ...f, how: 'shop' }, [blouse], 'customer').items[0]!.measurements).toEqual({})
    expect(toBody(f, [blouse], 'customer')).not.toHaveProperty('agreedTotal')
  })
  it('an edited item keeps the price it was ordered at', () => {
    const was = { items: [{ id: 'i1', productId: 'b', unitPrice: 500 }] } as Order
    expect(listTotal({ ...form, items: [{ ...newItem('b'), id: 'i1', quantity: '2' }, newItem('b')] }, [blouse], was)).toBe(1650)
  })
})

it('asks for each measurement once, and converts units', () => {
  expect(neededFor(['lehenga', 'blouse']).filter((x) => x === 'Bust')).toHaveLength(1)
  expect(convert({ Bust: '14 1/2', Waist: 'loose' }, 'in', 'cm')).toEqual({ Bust: '36.8', Waist: 'loose' })
})

it('the ready message gives the place and the balance', () => {
  const o = { code: 'BT-1', status: 'done', customer: { name: 'Anitha' }, items: [{ name: 'Blouse', quantity: 2 }], getBy: 'pickup', balance: 800 } as unknown as Order
  expect(orderMessage('ready', o, shop, '')).toBe('Hello Anitha, your Blouse × 2 (BT-1) is ready. Please pick it up at 22 Market Road. Balance to pay: ₹800.')
})
