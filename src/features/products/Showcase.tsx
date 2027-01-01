'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Garment } from '@/components/Garment'
import { Segments } from '@/components/ui/fields'
import { isService, rs } from '@/lib/format'
import type { Product } from '@/lib/types'

export function Showcase({ products, slug }: { products: Product[]; slug: string }) {
  const [group, setGroup] = useState<'all' | 'garments' | 'services'>('all')
  const both = products.some((p) => isService(p.type)) && products.some((p) => !isService(p.type))
  const shown = products.filter((p) => group === 'all' || isService(p.type) === (group === 'services'))
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2>What we stitch</h2>
        {both && <Segments label="Show" options={[['all', 'All'], ['garments', 'Garments'], ['services', 'Services']]} value={group} onChange={setGroup} />}
      </div>
      {products.length === 0 && <p className="note">Nothing is listed yet. Please contact the shop.</p>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(158px,1fr))] gap-x-3.5 gap-y-5">
        {shown.map((p) => (
          <li key={p.id}>
            <Link href={`/s/${slug}/book?item=${p.id}`} className="grid content-start gap-1">
              <Garment product={p} />
              <h3>{p.name}</h3>
              {p.description && <span className="text-sm text-muted-foreground">{p.description}</span>}
              <b>From {rs(p.startingPrice)}</b>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
