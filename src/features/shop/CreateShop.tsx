'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { ErrorText } from '@/components/ui/fields'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { ShopFields, toSlug, type ShopDetails } from './ShopFields'

/** The first screen for a new tailor. */
export function CreateShop({ email }: { email: string }) {
  const { save, error, busy } = useSave()
  const [v, setV] = useState<ShopDetails>({ name: '', slug: '', phone: '', email, address: '', hours: '' })
  // The link follows the shop name until the tailor types their own.
  const change = (x: Partial<ShopDetails>) => setV((o) => ({ ...o, ...x, ...(x.name !== undefined && o.slug === toSlug(o.name) && { slug: toSlug(x.name) }) }))
  return (
    <main className="wrap max-w-[640px]! py-8">
      <h1>Create your shop</h1>
      <p className="mt-3 mb-6">You get a booking link to share with your customers. You can change these details later.</p>
      <form
        className="grid gap-[18px]"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save(() => api('/shop', { method: 'POST', body: v }))
        }}
      >
        <ShopFields value={v} change={change} />
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>
          Create shop
        </Button>
      </form>
    </main>
  )
}
