import type { Metadata } from 'next'
import { Register } from '@/features/auth/Register'

export const metadata: Metadata = { title: 'Register' }

export default function Page() {
  return (
    <main className="wrap max-w-[480px]! py-14">
      <Register />
    </main>
  )
}
