import 'server-only'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { backendUrl, proxyHeaders } from './backend'

/** Reads public data while the page is being made, straight from the backend. */
export const fromBackend = cache(async <T>(path: string): Promise<T> => {
  const res = await fetch(`${backendUrl()}/api${path}`, { cache: 'no-store', headers: proxyHeaders() })
  if (res.status === 404) notFound()
  if (!res.ok) throw new Error(`Backend answered ${res.status} for ${path}`)
  return res.json()
})
