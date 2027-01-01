import type { Metadata } from 'next'
import { ShopHeader } from '@/components/ShopHeader'
import { TrackOrder } from '@/features/orders/TrackOrder'
import { fromBackend } from '@/lib/server'
import type { Tracking } from '@/lib/types'

interface Props {
  params: Promise<{ token: string }>
}
/* Private link: search engines must not keep it, and other websites must not learn it. */
export const metadata: Metadata = { title: 'Your order', robots: { index: false, follow: false }, referrer: 'no-referrer' }

export default async function Page({ params }: Props) {
  const { token } = await params
  const order = await fromBackend<Tracking>(`/public/track/${encodeURIComponent(token)}`)
  return (
    <>
      <ShopHeader name={order.shop.name} slug={order.shop.slug} />
      <main className="wrap max-w-[720px]! py-7">
        <TrackOrder token={token} first={order} />
      </main>
    </>
  )
}
