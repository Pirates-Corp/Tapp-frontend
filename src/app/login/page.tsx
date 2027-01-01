import type { Metadata } from 'next'
import { Login } from '@/features/auth/Login'

export const metadata: Metadata = { title: 'Sign in' }

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return (
    <main className="wrap max-w-[480px]! py-14">
      <Login problem={(await searchParams).error} />
    </main>
  )
}
