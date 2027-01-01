import 'server-only'
import { notFound } from 'next/navigation'
import { cache } from 'react'

/** Reads public data while the page is being made, straight from the backend. */
export const fromBackend = cache(async <T>(path: string): Promise<T> => {
  const res = await fetch(`${process.env.BACKEND_URL ?? 'http://127.0.0.1:4000'}/api${path}`, { cache: 'no-store' })
  if (res.status === 404) notFound()
  if (!res.ok) throw new Error(`Backend answered ${res.status} for ${path}`)
  return res.json()
})
