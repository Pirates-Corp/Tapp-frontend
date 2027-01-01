import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'
import { DressOnStand } from '@/components/Hero'

export default function Home() {
  return (
    <main className="min-h-dvh overflow-hidden bg-primary text-white">
      <div className="wrap grid min-h-dvh items-center gap-6 py-10 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="grid gap-4">
          <h1>Your tailoring shop, online</h1>
          <p className="max-w-[46ch]">Share one link. Customers see what you stitch, book a slot and follow their order, and you stop overbooking yourself.</p>
          <div>
            <Link href="/login" className={buttonVariants({ variant: 'tape' })}>
              Sign in as a tailor
            </Link>
          </div>
          <p className="text-sm">Booking as a customer? Open the link your tailor sent you.</p>
        </div>
        <DressOnStand className="mx-auto max-h-[60dvh] w-full" />
      </div>
    </main>
  )
}
