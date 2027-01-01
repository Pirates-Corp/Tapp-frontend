'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Area, Check, Select } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { audience, count } from '@/lib/format'
import { useContacts, useShop, useSlots } from '@/lib/hooks'
import type { Shop, Slot } from '@/lib/types'
import { CAST_TEMPLATES, castMessage, type CastTemplate } from './templates'

export function MessagesPage() {
  const shop = useShop()
  const { data: slots } = useSlots()
  // The first message lists the open slots, so it waits for them.
  return slots ? <Broadcast shop={shop} slots={slots} /> : <p className="text-muted-foreground">Loading…</p>
}

type Who = 'all' | 'active' | 'idle' | 'pick'

function Broadcast({ shop, slots }: { shop: Shop; slots: Slot[] }) {
  const { open } = useSheet()
  const { data: contacts = [] } = useContacts()
  const [kind, setKind] = useState<CastTemplate>('slots')
  const [text, setText] = useState(() => castMessage('slots', shop, slots, location.origin))
  const [who, setWho] = useState<Who>('all')
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const agreed = contacts.filter((c) => c.broadcastConsent)
  const to = audience(contacts, who, picked)
  const toggle = (id: string, on: boolean) =>
    setPicked((old) => {
      const next = new Set(old)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  return (
    <div className="grid max-w-[640px] gap-[18px]">
      <div>
        <h1>Group message</h1>
        <p className="mt-2 text-muted-foreground">For festival offers, open slots or holidays. To write to one customer, open their order or their name under Customers.</p>
      </div>
      <Select
        label="Message"
        options={CAST_TEMPLATES}
        value={kind}
        onChange={(k) => {
          setKind(k)
          setText(castMessage(k, shop, slots, location.origin))
        }}
      />
      <Area label="Text. {name} becomes each customer's name." className="min-h-[170px]" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
      <Select label="Send to" options={[['all', 'All customers'], ['active', 'Customers with an order now'], ['idle', 'Customers without an order now'], ['pick', 'Choose customers']]} value={who} onChange={setWho} />
      {who === 'pick' && (
        <div className="max-h-[320px] overflow-auto rounded-[10px] border px-3.5 py-1">
          {agreed.map((c) => (
            <Check key={c.id} checked={picked.has(c.id)} onChange={(on) => toggle(c.id, on)}>
              {c.name}, {c.phone}
            </Check>
          ))}
          {!agreed.length && <p className="py-3">No customer has agreed yet.</p>}
        </div>
      )}
      {contacts.length > agreed.length && <p className="note">{count(contacts.length - agreed.length, 'customer has', 'customers have')} not agreed to group messages and will be left out. They can agree when they book, or you can note it in their details.</p>}
      <Button type="button" disabled={!to.length || !text.trim()} onClick={() => open({ t: 'cast', contacts: to, text })}>
        Prepare {count(to.length, 'WhatsApp message')}
      </Button>
      <p className="text-sm text-muted-foreground">Each message opens in WhatsApp, ready for you to send. Each phone number gets it once.</p>
    </div>
  )
}
