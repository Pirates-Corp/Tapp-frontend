'use client'
import { Area, Field } from '@/components/ui/fields'

export interface ShopDetails {
  name: string
  slug: string
  phone: string
  email: string
  address: string
  hours: string
}
export const toSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
    .replace(/-+$/, '')

export function ShopFields({ value: v, change }: { value: ShopDetails; change: (x: Partial<ShopDetails>) => void }) {
  return (
    <>
      <Field label="Shop name" maxLength={80} value={v.name} onChange={(e) => change({ name: e.target.value })} />
      <div>
        <Field label="Booking link name" autoCapitalize="none" maxLength={40} value={v.slug} onChange={(e) => change({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} />
        <p className="mt-1 text-sm break-all text-muted-foreground">
          Customers book at {typeof location === 'undefined' ? '' : location.host}/s/{v.slug || 'your-shop'}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Shop phone" type="tel" value={v.phone} onChange={(e) => change({ phone: e.target.value })} />
        <Field label="Shop email, for customers' replies" type="email" value={v.email} onChange={(e) => change({ email: e.target.value })} />
      </div>
      <Area label="Address" maxLength={300} value={v.address} onChange={(e) => change({ address: e.target.value })} />
      <Field label="Opening hours" maxLength={120} placeholder="10 am to 8 pm, closed Sunday" value={v.hours} onChange={(e) => change({ hours: e.target.value })} />
    </>
  )
}
