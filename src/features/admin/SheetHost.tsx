'use client'
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { ContactForm } from '@/features/contacts/ContactForm'
import { ContactSheet } from '@/features/contacts/ContactSheet'
import { CastSheet } from '@/features/messages/CastSheet'
import { MessageSheet } from '@/features/messages/MessageSheet'
import type { OrderTemplate } from '@/features/messages/templates'
import { BillSheet } from '@/features/orders/BillSheet'
import { OrderFormSheet } from '@/features/orders/OrderFormSheet'
import { OrderSheet } from '@/features/orders/OrderSheet'
import { PaySheet } from '@/features/orders/PaySheet'
import { StartSheet } from '@/features/orders/StartSheet'
import { ProductForm } from '@/features/products/ProductForm'
import { ShopForm } from '@/features/shop/ShopForm'
import { NewSlots } from '@/features/slots/NewSlots'
import { SlotForm } from '@/features/slots/SlotForm'
import type { Contact, Order, Product, Slot, Status } from '@/lib/types'

export type SheetState =
  | { t: 'order'; id: string }
  | { t: 'orderForm'; editing?: Order; contact?: Contact; slotId?: string }
  | { t: 'start'; order: Order; status: Status }
  | { t: 'pay'; order: Order }
  | { t: 'bill'; order: Order }
  | { t: 'message'; order: Order; template: OrderTemplate }
  | { t: 'messageContact'; contact: Contact }
  | { t: 'contact'; id: string }
  | { t: 'contactForm'; contact?: Contact; like?: Contact }
  | { t: 'product'; product?: Product }
  | { t: 'slot'; slot: Slot }
  | { t: 'newSlots' }
  | { t: 'shop' }
  | { t: 'cast'; contacts: Contact[]; text: string }

const Context = createContext<{ open: (s: SheetState) => void; close: () => void }>({ open() {}, close() {} })
export const useSheet = () => useContext(Context)

export function SheetHost({ children }: { children: ReactNode }) {
  const [sheet, setSheet] = useState<SheetState | null>(null)
  const value = useMemo(() => ({ open: setSheet, close: () => setSheet(null) }), [])
  return (
    <Context value={value}>
      {children}
      {sheet && <Show key={sheet.t + ('id' in sheet ? sheet.id : '')} s={sheet} />}
    </Context>
  )
}

function Show({ s }: { s: SheetState }) {
  switch (s.t) {
    case 'order':
      return <OrderSheet id={s.id} />
    case 'orderForm':
      return <OrderFormSheet editing={s.editing} contact={s.contact} slotId={s.slotId} />
    case 'start':
      return <StartSheet order={s.order} status={s.status} />
    case 'pay':
      return <PaySheet order={s.order} />
    case 'bill':
      return <BillSheet order={s.order} />
    case 'message':
      return <MessageSheet order={s.order} template={s.template} />
    case 'messageContact':
      return <MessageSheet contact={s.contact} />
    case 'contact':
      return <ContactSheet id={s.id} />
    case 'contactForm':
      return <ContactForm contact={s.contact} like={s.like} />
    case 'product':
      return <ProductForm product={s.product} />
    case 'slot':
      return <SlotForm slot={s.slot} />
    case 'newSlots':
      return <NewSlots />
    case 'shop':
      return <ShopForm />
    case 'cast':
      return <CastSheet contacts={s.contacts} text={s.text} />
  }
}
