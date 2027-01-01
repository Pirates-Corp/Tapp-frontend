'use client'
import { Button, buttonVariants } from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ErrorText } from '@/components/ui/fields'
import { OrderForm } from '@/features/orders/OrderForm'
import { blankForm, forPerson, newItem, toBody, type OrderFormState } from '@/features/orders/form'
import { ApiError, api } from '@/lib/api'
import { dayText } from '@/lib/format'
import type { Person, ShopPage } from '@/lib/types'
import { Returning, type Confirmed } from './Returning'

interface Done {
  code: string
  trackingToken: string
  dueDate: string
  byEmail: boolean
}

export function Booking({ page, item }: { page: ShopPage; item?: string }) {
  const { shop, products, slots } = page
  const router = useRouter()
  const start = () => blankForm({ items: [newItem(products.some((p) => p.id === item) ? item : '')] })
  const [form, setForm] = useState<OrderFormState | null>(null)
  const [who, setWho] = useState<Confirmed | null>(null)
  const [mustChoose, setMustChoose] = useState(false)
  const [done, setDone] = useState<Done | null>(null)
  // The form has random IDs, so it is made in the browser only.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => setForm(start()), [])
  if (!form) return <h1>Book stitching</h1>
  const change = (x: Partial<OrderFormState>) => setForm((f) => ({ ...f!, ...x }))

  const choose = (person: Person | null, c: Confirmed) => {
    setMustChoose(false)
    change(person ? forPerson(person, true) : { person: null, name: '', phone: c.phone, email: c.email, address: '', measurements: {}, unit: 'in', how: 'now' })
  }
  function confirmed(c: Confirmed | null) {
    setWho(c)
    setMustChoose(!!c && c.people.length > 1)
    if (c) choose(c.people.length === 1 ? c.people[0]! : null, c)
    else change({ person: null, name: '', phone: '', email: '', address: '', measurements: {}, unit: 'in', how: 'now' })
    if (c && c.people.length > 1) setMustChoose(true)
  }

  async function submit() {
    if (mustChoose) throw new Error('Choose who this order is for, at the top of the page.')
    try {
      const r = await api<Omit<Done, 'byEmail'>>(`/public/shops/${shop.slug}/orders`, { method: 'POST', body: toBody(form!, products, 'customer'), token: who?.token })
      setDone({ ...r, byEmail: form!.updatesBy === 'email' })
      scrollTo(0, 0)
    } catch (e) {
      // Somebody else took the place, or the slot closed. Show what is free now.
      if (e instanceof ApiError && e.status === 409) {
        change({ slotId: '' })
        router.refresh()
      }
      throw e
    }
  }

  async function again() {
    setDone(null)
    setForm(start())
    router.refresh()
    if (!who) return
    try {
      const { people } = await api<{ people: Person[] }>(`/public/shops/${shop.slug}/returning`, { token: who.token })
      confirmed({ ...who, people })
    } catch {
      confirmed(null)
    }
  }

  if (done)
    return (
      <div className="grid gap-5">
        <h1>Booking received</h1>
        <p>
          Your order number is <b>{done.code}</b>. {done.dueDate ? `It should be ready by ${dayText(done.dueDate)}.` : 'The tailor will confirm the ready date.'}
        </p>
        <p className="note">When the tailor starts your order, you get a tracking link by {done.byEmail ? 'email' : 'WhatsApp'}. You can also open it now and keep it.</p>
        <div className="flex flex-wrap gap-2.5">
          <Link className={buttonVariants()} href={`/t/${done.trackingToken}`}>
            See my order
          </Link>
          <Button type="button" variant="outline" onClick={again}>
            Book another
          </Button>
        </div>
      </div>
    )

  return (
    <>
      <h1 className="mb-6">Book stitching</h1>
      <div className="mb-8 grid gap-3">
        <Returning slug={shop.slug} who={who} chosen={mustChoose ? undefined : (form.person?.id ?? '')} onConfirmed={confirmed} onChoose={(p) => who && choose(p, who)} />
        {mustChoose && <ErrorText>Choose who this order is for.</ErrorText>}
      </div>
      <OrderForm side="customer" shop={shop} products={products} slots={slots} form={form} change={change} submit={submit} uploadPath={`/public/shops/${shop.slug}/uploads`} lockPhone={!!who} />
    </>
  )
}
