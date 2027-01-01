'use client'
import { Button } from '@/components/ui/button'
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="wrap grid max-w-[640px]! justify-items-start gap-4 py-16">
      <h1>This page could not load</h1>
      <p>The problem is on our side. Please try again in a minute.</p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </main>
  )
}
