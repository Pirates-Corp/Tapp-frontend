import { buttonVariants } from '@/components/ui/button'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ShopHeader } from '@/components/ShopHeader'
import { DressOnStand } from '@/components/Hero'
import { Showcase } from '@/features/products/Showcase'
import { left, roomText, span } from '@/lib/format'
import { fromBackend } from '@/lib/server'
import type { ShopPage } from '@/lib/types'

interface Props {
  params: Promise<{ slug: string }>
}
const load = async (p: Props) => fromBackend<ShopPage>(`/public/shops/${encodeURIComponent((await p.params).slug)}`)

/* This is also the preview shown when the link is shared on WhatsApp. */
export async function generateMetadata(p: Props): Promise<Metadata> {
  const { shop } = await load(p)
  const description = `See what ${shop.name} stitches and book online.`
  return { title: shop.name, description, openGraph: { title: shop.name, description } }
}

export default async function Page(p: Props) {
  const { shop, products, slots } = await load(p)
  const next = slots.find((s) => left(s) > 0 || shop.allowOverbooking)
  return (
    <>
      <ShopHeader name={shop.name} slug={shop.slug} />
      <section className="overflow-hidden bg-primary text-white">
        <div className="wrap grid grid-cols-[minmax(0,1fr)_128px] items-end gap-1 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] sm:gap-3">
          <div className="relative z-10 grid gap-3.5 self-center py-7 sm:gap-4 sm:py-9">
            <h1>{shop.name}</h1>
            <p className="max-w-[46ch]">
              {shop.bookingMode === 'open'
                ? 'Open booking is on. Send your order any day.'
                : next
                  ? `Next open slot is ${span(next)}: ${roomText(next, shop.allowOverbooking).toLowerCase()}.`
                  : 'All slots are full right now.'}
            </p>
            <div>
              <Link className={buttonVariants({ variant: 'tape' })} href={`/s/${shop.slug}/book`}>
                Book stitching
              </Link>
            </div>
            <p className="text-sm whitespace-pre-line">{[shop.address, shop.hours, shop.phone].filter(Boolean).join('\n')}</p>
          </div>
          <DressOnStand className="-ml-3.5 block w-[186px] sm:ml-0 sm:max-h-[430px] sm:w-full" />
        </div>
      </section>
      <main className="wrap py-7">
        <Showcase products={products} slug={shop.slug} />
      </main>
    </>
  )
}
