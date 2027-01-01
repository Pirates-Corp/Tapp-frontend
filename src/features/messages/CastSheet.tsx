'use client'
import { buttonVariants } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useSheet } from '@/features/admin/SheetHost'
import { waLink } from '@/lib/format'
import type { Contact } from '@/lib/types'

export function CastSheet({ contacts, text }: { contacts: Contact[]; text: string }) {
  const { close } = useSheet()
  const [opened, setOpened] = useState<Set<string>>(new Set())
  return (
    <Sheet title="Send on WhatsApp" sub={`${opened.size} of ${contacts.length} opened`} onClose={close}>
      <ul>
        {contacts.map((c) => (
          <li key={c.id} className="row-line flex items-center justify-between gap-3">
            <div className="min-w-0">
              <b className="break-words">{c.name}</b>
              <p className="text-sm text-muted-foreground">{c.phone}</p>
            </div>
            <a className={buttonVariants({ variant: opened.has(c.id) ? 'outline' : 'default' })} href={waLink(c.phone, text.replaceAll('{name}', c.name))} target="_blank" rel="noopener" onClick={() => setOpened((s) => new Set(s).add(c.id))}>
              {opened.has(c.id) ? 'Open again' : 'Open'}
            </a>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
