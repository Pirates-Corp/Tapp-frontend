import { OrdersPage } from '@/features/orders/OrdersPage'
import { STATUS_NAMES } from '@/lib/format'
import type { Status } from '@/lib/types'

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = '' } = await searchParams
  return <OrdersPage key={status} filter={status === 'owing' || status in STATUS_NAMES ? (status as Status | 'owing') : ''} />
}
