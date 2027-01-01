import type { Metadata } from 'next'
import { ShopHeader } from '@/components/ShopHeader'
import { Booking } from '@/features/booking/Booking'
import { fromBackend } from '@/lib/server'
import type { ShopPage } from '@/lib/types'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ item?: string }>
}
const load = async (p: Props) => fromBackend<ShopPage>(`/public/shops/${encodeURIComponent((await p.params).slug)}`)

export async function generateMetadata(p: Props): Promise<Metadata> {
  return { title: `Book with ${(await load(p)).shop.name}` }
}

export default async function Page(p: Props) {
  const page = await load(p)
  return (
    <>
      <ShopHeader name={page.shop.name} slug={page.shop.slug} />
      <main className="wrap max-w-[720px]! py-7">
        <Booking page={page} item={(await p.searchParams).item} />
      </main>
    </>
  )
}
