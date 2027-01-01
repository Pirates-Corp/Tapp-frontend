'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { Area, Check, ErrorText, Field, Segments } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { ALL_MEASUREMENTS, convert, filled } from '@/lib/measurements'
import type { Contact } from '@/lib/types'

/** `like` is someone with the same phone number, such as a mother when adding her daughter. */
export function ContactForm({ contact, like }: { contact?: Contact; like?: Contact }) {
  const { open, close } = useSheet()
  const toast = useToast()
  const { save, error, busy } = useSave()
  const from = contact ?? like
  const [c, setC] = useState({
    name: contact?.name ?? '',
    phone: from?.phone ?? '',
    email: from?.email ?? '',
    address: from?.address ?? '',
    notes: contact?.notes ?? '',
    measurements: contact?.measurements ?? {},
    unit: contact?.unit ?? 'in',
    broadcastConsent: contact?.broadcastConsent ?? false,
  })
  const set = (x: Partial<typeof c>) => setC((v) => ({ ...v, ...x }))

  return (
    <Sheet title={contact ? 'Edit customer' : 'Add customer'} onClose={close}>
      <form
        className="grid gap-[18px]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save(
            () => api<Contact>(contact ? `/contacts/${contact.id}` : '/contacts', { method: contact ? 'PUT' : 'POST', body: { ...c, measurements: filled(c.measurements) } }),
            (saved) => {
              toast('Customer saved.')
              open({ t: 'contact', id: saved.id })
            },
          )
        }}
      >
        <Field label="Name" value={c.name} onChange={(e) => set({ name: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Phone" type="tel" value={c.phone} onChange={(e) => set({ phone: e.target.value })} />
          <Field label="Email" type="email" value={c.email} onChange={(e) => set({ email: e.target.value })} />
        </div>
        <Area label="Delivery address" value={c.address} onChange={(e) => set({ address: e.target.value })} />
        <Area label="Notes (only you see these)" value={c.notes} onChange={(e) => set({ notes: e.target.value })} />
        <h3>Measurements</h3>
        <Segments label="Unit" options={[['in', 'Inches'], ['cm', 'Centimetres']]} value={c.unit} onChange={(unit) => set({ unit, ...(contact && { measurements: convert(c.measurements, c.unit, unit) }) })} />
        <div className="grid grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-3">
          {ALL_MEASUREMENTS.map((m) => (
            <Field key={m} label={m} inputMode="decimal" maxLength={20} value={c.measurements[m] ?? ''} onChange={(e) => set({ measurements: { ...c.measurements, [m]: e.target.value } })} />
          ))}
        </div>
        <Check checked={c.broadcastConsent} onChange={(broadcastConsent) => set({ broadcastConsent })}>
          The customer agreed to get group messages, such as festival offers
        </Check>
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>
          Save customer
        </Button>
      </form>
      {contact && (
        <Button
          type="button"
          variant="link"
          disabled={busy}
          onClick={() =>
            confirm(`Delete ${contact.name}? Their contact details, measurements, photos and notes are removed for good, also from past orders. Bills are kept.`) &&
            save(
              () => api(`/contacts/${contact.id}`, { method: 'DELETE' }),
              () => {
                close()
                toast('Customer deleted. The bills are kept.')
              },
            )
          }
        >
          Delete customer
        </Button>
      )}
    </Sheet>
  )
}
