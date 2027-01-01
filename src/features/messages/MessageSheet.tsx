'use client'
import { Button, buttonVariants } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { Area, ErrorText, Segments, Select } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { waLink } from '@/lib/format'
import { useShop } from '@/lib/hooks'
import type { Contact, Order, Via } from '@/lib/types'
import { ORDER_TEMPLATES, orderMessage, type OrderTemplate } from './templates'

/** WhatsApp opens with the message ready, and the tailor presses send there. Email is sent from here. */
export function MessageSheet({ order, contact, template = 'track' }: { order?: Order; contact?: Contact; template?: OrderTemplate }) {
  const { close } = useSheet()
  const shop = useShop()
  const toast = useToast()
  const { save, error, busy } = useSave()
  const to = order?.customer ?? contact!
  const prefers = (order ?? contact!).updatesBy
  const [via, setVia] = useState<Via>(prefers === 'email' && to.email ? 'email' : 'whatsapp')
  const [kind, setKind] = useState(template)
  const [text, setText] = useState(() => (order ? orderMessage(template, order, shop, location.origin) : `Hello ${to.name}, `))
  const subject = order ? `${shop.name}: order ${order.code}` : `Message from ${shop.name}`

  return (
    <Sheet title={`Message ${to.name}`} sub={via === 'email' ? to.email : to.phone} onClose={close}>
      <Segments label="Send by" options={[['whatsapp', 'WhatsApp'], ['email', 'Email']]} value={via} onChange={setVia} />
      {order && (
        <Select
          label="Message"
          options={ORDER_TEMPLATES}
          value={kind}
          onChange={(t) => {
            setKind(t)
            setText(orderMessage(t, order, shop, location.origin))
          }}
        />
      )}
      <Area label="Text" className="min-h-[150px]" maxLength={4000} value={text} onChange={(e) => setText(e.target.value)} />
      <ErrorText>{error}</ErrorText>
      {via === 'whatsapp' ? (
        <a className={buttonVariants()} href={waLink(to.phone, text)} target="_blank" rel="noopener">
          Open in WhatsApp
        </a>
      ) : to.email ? (
        <Button
          type="button"
          disabled={busy || !text.trim()}
          onClick={() =>
            save(
              () => api(order ? `/orders/${order.id}/email` : `/contacts/${contact!.id}/email`, { method: 'POST', body: { subject, text } }),
              () => {
                close()
                toast(`Email sent to ${to.name}.`)
              },
            )
          }
        >
          {busy ? 'Sending…' : 'Send email'}
        </Button>
      ) : (
        <p className="error">This customer has no email address.</p>
      )}
      <Button type="button" variant="outline" onClick={() => navigator.clipboard.writeText(text).then(() => toast('Copied.'), () => toast('Copying is blocked here. Select the text and copy it.'))}>
        Copy text
      </Button>
      {via === 'whatsapp' && <p className="text-sm text-muted-foreground">Check the message in WhatsApp and press send there.</p>}
    </Sheet>
  )
}
