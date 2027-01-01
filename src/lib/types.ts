export type ProductType = 'blouse' | 'dress' | 'kurti' | 'lehenga' | 'design' | 'alter'
export type Unit = 'in' | 'cm'
export type Measures = Record<string, string>
export type Status = 'new' | 'progress' | 'stitching' | 'done' | 'handed' | 'cancelled'
export type PayMethod = 'cash' | 'upi' | 'card'
export type Via = 'whatsapp' | 'email'
export type GetBy = 'pickup' | 'delivery'

export interface PublicShop {
  name: string
  slug: string
  phone: string
  address: string
  hours: string
  bookingMode: 'slots' | 'open'
  allowOverbooking: boolean
}
export interface Shop extends PublicShop {
  id: string
  email: string
}
export interface Me {
  user: { email: string; name: string; isAdmin: boolean } | null
  shop: Shop | null
  google: boolean
}
export interface Product {
  id: string
  name: string
  description: string
  type: ProductType
  startingPrice: number
  photoKey: string
  photoUrl: string | null
  color: string
  visible: boolean
}
export interface Slot {
  id: string
  from: string
  to: string
  capacity: number
  booked: number
  open: boolean
}
export interface ShopPage {
  shop: PublicShop
  products: Product[]
  slots: Slot[]
}
/** A saved customer, as the customer sees it. */
export interface Person {
  id: string
  name: string
  phone: string
  email: string
  address: string
  measurements: Measures
  unit: Unit
  measuredAt: string | null
  updatesBy: Via
  getBy: GetBy
}
export interface Contact extends Person {
  notes: string
  broadcastConsent: boolean
  createdAt: string
  orders: number
  activeOrders: number
}
export interface Payment {
  id: string
  amount: number
  method: PayMethod
  at: string
}
export interface Note {
  id: string
  text: string
  at: string
}
export interface Photo {
  key: string
  url: string
}
export interface BillItem {
  id: string
  name: string
  type: ProductType
  quantity: number
  unitPrice: number
}
export interface OrderItem extends BillItem {
  productId: string
  measureMode: 'now' | 'shop' | 'sample'
  measurements: Measures
  unit: Unit
  photos: Photo[]
}
/** What an order and its tracking page have in common. */
export interface Bill {
  code: string
  status: Status
  history: { status: Status; at: string }[]
  dueDate: string
  agreedTotal: number | null
  payments: Payment[]
  total: number
  paid: number
  balance: number
  notes: Note[]
  getBy: GetBy
  deliveryAddress: string
  createdAt: string
  items: BillItem[]
}
export interface Order extends Bill {
  id: string
  contactId: string | null
  slotId: string | null
  trackingToken: string
  source: 'link' | 'shop'
  overbooked: boolean
  customer: { name: string; phone: string; email: string }
  items: OrderItem[]
  request: string
  updatesBy: Via
  erased: boolean
}
export interface Tracking extends Bill {
  customerName: string
  shop: PublicShop
}
export interface Summary {
  counts: Partial<Record<Status, number>>
  owing: { orders: number; amount: number }
}
