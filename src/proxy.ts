import { NextResponse, type NextRequest } from 'next/server'

/* Passes /api on to the backend, so that both share one web address and login cookies work everywhere. */
export function proxy(req: NextRequest) {
  const backend = process.env.BACKEND_URL ?? 'http://127.0.0.1:4000'
  return NextResponse.rewrite(new URL(req.nextUrl.pathname + req.nextUrl.search, backend))
}

export const config = { matcher: '/api/:path*' }
