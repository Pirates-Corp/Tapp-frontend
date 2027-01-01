'use client'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { errorText } from '@/lib/api'
import { count, digits } from '@/lib/format'
import { useContacts } from '@/lib/hooks'
import type { Contact } from '@/lib/types'

const SHOWN = 100
const matches = (c: Contact, q: string) => {
  const number = digits(q)
  return [c.name, c.email, c.notes].some((x) => x.toLowerCase().includes(q.toLowerCase())) || (number.length > 2 && digits(c.phone).includes(number))
}

export function CustomersPage() {
  const { open } = useSheet()
  const { data: contacts, error } = useContacts()
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(SHOWN)
  const found = contacts?.filter((c) => matches(c, q.trim())) ?? []
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Customers</h1>
        <Button type="button" onClick={() => open({ t: 'contactForm' })}>
          Add customer
        </Button>
      </div>
      <div className="max-w-[420px]">
        <Field label="Search" type="search" placeholder="Name, phone, email or note" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {error && !contacts && <p className="error">{errorText(error)}</p>}
      {contacts && !found.length && <p className="note">{contacts.length ? 'No customers match.' : 'Customers are saved here with their first order.'}</p>}
      <ul>
        {found.slice(0, limit).map((c) => (
          <li key={c.id} className="row-line">
            <button type="button" className="grid w-full gap-0.5 text-left" onClick={() => open({ t: 'contact', id: c.id })}>
              <b className="break-words">{c.name}</b>
              <span>
                {c.phone}, {count(c.orders, 'order')}
              </span>
              <span className="text-sm text-muted-foreground">{Object.keys(c.measurements).length ? 'Measurements saved' : 'No measurements yet'}</span>
              {c.notes && <span className="line-clamp-2 text-sm text-muted-foreground">{c.notes}</span>}
            </button>
          </li>
        ))}
      </ul>
      {found.length > limit && (
        <Button type="button" variant="outline" className="justify-self-start" onClick={() => setLimit(limit + SHOWN)}>
          Show more
        </Button>
      )}
    </div>
  )
}
