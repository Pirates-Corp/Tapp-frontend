import { NextResponse, type NextRequest } from 'next/server'
import { backendUrl, proxyHeaders } from '@/lib/backend'

/* Passes /api on to the backend, so that both share one web address and login cookies work everywhere. */
export function proxy(req: NextRequest) {
  const headers = new Headers(req.headers)
  // A visitor must not be able to send these themselves.
  headers.delete('x-tapp-proxy-secret')
  headers.delete('x-tapp-visitor')
  // The last address is the one our own web server saw. Earlier ones can be made up by the visitor.
  const visitor = req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()
  for (const [k, v] of Object.entries(proxyHeaders(visitor))) headers.set(k, v)
  return NextResponse.rewrite(new URL(req.nextUrl.pathname + req.nextUrl.search, backendUrl()), { request: { headers } })
}

export const config = { matcher: '/api/:path*' }
