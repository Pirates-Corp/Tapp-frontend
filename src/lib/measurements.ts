import type { Measures, ProductType, Unit } from './types'

/* The same list as src/lib/measurements.ts in the backend. */
export const MEASUREMENTS: Record<ProductType, string[]> = {
  blouse: ['Bust', 'Waist', 'Shoulder', 'Sleeve length', 'Armhole', 'Front neck depth', 'Back neck depth', 'Blouse length'],
  dress: ['Bust', 'Waist', 'Hip', 'Shoulder', 'Sleeve length', 'Dress length'],
  kurti: ['Bust', 'Waist', 'Hip', 'Shoulder', 'Sleeve length', 'Kurti length'],
  lehenga: ['Waist', 'Hip', 'Skirt length', 'Bust', 'Blouse length'],
  design: [],
  alter: [],
}
export const ALL_MEASUREMENTS = [...new Set(Object.values(MEASUREMENTS).flat())]

/** Every measurement needed for these kinds of product, each once. */
export const neededFor = (types: ProductType[]) => [...new Set(types.flatMap((t) => MEASUREMENTS[t]))]

function toNumber(v: string) {
  const m = /^\s*(\d+)\s+(\d+)\/(\d+)\s*$/.exec(v)
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3])
  return v.trim() === '' ? NaN : Number(v)
}

export function convert(m: Measures, from: Unit, to: Unit): Measures {
  if (from === to) return { ...m }
  return Object.fromEntries(
    Object.entries(m).map(([k, v]) => {
      const n = toNumber(v)
      return [k, Number.isNaN(n) ? v : String(Math.round((to === 'cm' ? n * 2.54 : n / 2.54) * 10) / 10)]
    }),
  )
}
export const filled = (m: Measures): Measures => Object.fromEntries(Object.entries(m).filter(([, v]) => v.trim() !== ''))
