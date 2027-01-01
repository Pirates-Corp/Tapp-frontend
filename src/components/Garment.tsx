import type { ReactNode } from 'react'
import type { Product, ProductType } from '@/lib/types'

const g = '#ffd338'
const d = '#00000026'
const w = '#ffffff45'

/* Drawings for products that have no photo, in the colour the tailor picks. */
const DRAWINGS: Record<ProductType, (c: string) => ReactNode> = {
  blouse: (c) => (
    <>
      <path d="M38 26 14 44l11 25 13-7v36q22 7 44 0V62l13 7 11-25-24-18q-6 24-22 24T38 26Z" fill={c}/>
      <path d="M82 26q-6 24-22 24v51q12 0 22-3V62l13 7 11-25Z" fill={d}/>
      <path d="M38 26q6 24 22 24t22-24" fill="none" stroke={g} strokeWidth="4"/>
      <path d="m16 48 10 21M104 48 94 69M38 93q22 7 44 0" stroke={g} strokeWidth="4" fill="none"/>
      <path d="M46 58q-3 18 0 33M74 58q3 18 0 33" stroke={w} strokeWidth="1.5" fill="none"/>
    </>
  ),
  dress: (c) => (
    <>
      <path d="M46 12 28 26l7 18 10-5 2 13-31 54q44 14 88 0L73 52l2-13 10 5 7-18-18-14q-4 14-14 14T46 12Z" fill={c}/>
      <path d="M60 26q10 0 14-14l18 14-7 18-10-5-2 13 31 54q-22 7-44 7Z" fill={d}/>
      <path d="M47 52h26M18 101q42 14 84 0" stroke={g} strokeWidth="4" fill="none"/>
      <path d="M53 55 38 107M60 55v55M67 55l15 52" stroke={w} strokeWidth="1.5"/>
      <path d="M46 12q4 14 14 14t14-14" fill="none" stroke={g} strokeWidth="3"/>
    </>
  ),
  kurti: (c) => (
    <>
      <path d="m44 12-18 9-10 38 12 4 9-24v52h46V39l9 24 12-4-10-38-18-9q-5 11-16 11T44 12Z" fill={c}/>
      <path d="M43 91h14l-2 22H45zM63 91h14l-2 22H65z" fill={c} opacity=".55"/>
      <path d="M60 23q11 0 16-11l18 9 10 38-12 4-9-24v52H60Z" fill={d}/>
      <path d="M44 12q5 11 16 11t16-11M60 24v24M37 87h46" stroke={g} strokeWidth="3.5" fill="none"/>
      <path d="M60 58v26" stroke={w} strokeWidth="1.5"/>
    </>
  ),
  lehenga: (c) => (
    <>
      <path d="M44 40h32l30 64q-46 14-92 0Z" fill={c}/>
      <path d="M60 40h16l30 64q-23 7-46 7Z" fill={d}/>
      <path d="m45 12-9 6 5 12 5-3v7h28v-7l5 3 5-12-9-6q-5 9-15 9t-15-9Z" fill={c}/>
      <path d="M43 41h34M18 97q42 13 84 0" stroke={g} strokeWidth="5" fill="none"/>
      <path d="M50 45 32 98M57 45l-5 59M63 45l5 59M70 45l18 53" stroke={w} strokeWidth="1.5"/>
    </>
  ),
  design: (c) => (
    <>
      <circle cx="60" cy="64" r="44" fill="#fff"/>
      <circle cx="60" cy="64" r="44" fill="none" stroke="#c98a45" strokeWidth="7"/>
      <rect x="54" y="8" width="12" height="13" rx="2" fill="#8c5a24"/>
      <path d="M60 100q-3-20 0-30M60 90q-15-2-19-13 15-1 19 13M60 84q14-2 18-13-14-1-18 13" fill="#127a6b" stroke="#127a6b" strokeWidth="2"/>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="60" cy="43" rx="7" ry="11" fill={c} transform={`rotate(${a} 60 54)`} />)}<circle cx="60" cy="54" r="6" fill={g}/>
    </>
  ),
  alter: (c) => (
    <>
      <rect x="22" y="24" width="46" height="9" rx="3" fill="#c98a45"/>
      <rect x="22" y="87" width="46" height="9" rx="3" fill="#8c5a24"/>
      <path d="M28 33h34v54H28z" fill={c}/>
      <path d="M45 33h17v54H45z" fill={d}/>
      <path d="M28 43h34M28 53h34M28 63h34M28 73h34" stroke={w} strokeWidth="2"/>
      <path d="M62 78q24 14 26-22 1-24 9-30" fill="none" stroke={c} strokeWidth="2.5"/>
      <path d="m99 14-9 78" stroke="#8d8790" strokeWidth="4" strokeLinecap="round"/>
    </>
  ),
}

type Pictured = Pick<Product, 'type'> & Partial<Pick<Product, 'color' | 'photoUrl'>>

/** A product's photo, or a drawing of it. Decorative: the name is always written next to it. */
export function Garment({ product, small }: { product: Pictured; small?: boolean }) {
  return (
    <span className={`grid aspect-square place-items-center overflow-hidden bg-muted ${small ? 'w-[58px] flex-none rounded-lg' : 'w-full rounded-[10px]'}`}>
      {product.photoUrl ? (
        <img src={product.photoUrl} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <svg viewBox="0 0 120 120" aria-hidden className="size-[82%]">
          {DRAWINGS[product.type](product.color ?? '#b3124f')}
        </svg>
      )}
    </span>
  )
}
