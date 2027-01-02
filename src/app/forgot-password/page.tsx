import type { Metadata } from 'next'
import { ForgotPassword } from '@/features/auth/ForgotPassword'

export const metadata: Metadata = { title: 'Set a new password' }

export default function Page() {
  return (
    <main className="wrap max-w-[480px]! py-14">
      <ForgotPassword />
    </main>
  )
}
