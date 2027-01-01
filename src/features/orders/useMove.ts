'use client'
import { useToast } from '@/components/ui/sonner'
import { useSheet } from '@/features/admin/SheetHost'
import { api, errorText } from '@/lib/api'
import { STATUS_NAMES } from '@/lib/format'
import { useRefresh } from '@/lib/hooks'
import type { Order, Status } from '@/lib/types'

export const setStatus = (id: string, status: Status, extra: object = {}) => api<Order>(`/orders/${id}/status`, { method: 'POST', body: { status, ...extra } })

/** Moves an order, and asks for what each step needs: a note at the start, the balance at handover. */
export function useMove() {
  const { open } = useSheet()
  const toast = useToast()
  const refresh = useRefresh()
  return async function move(o: Order, status: Status) {
    if (status === o.status) return
    if (status === 'handed' && o.balance > 0) return open({ t: 'pay', order: o })
    if (o.status === 'new' && status !== 'cancelled') return open({ t: 'start', order: o, status })
    try {
      const moved = await setStatus(o.id, status)
      await refresh()
      toast(`${o.code} moved to ${STATUS_NAMES[status]}.`, async () => {
        try {
          await setStatus(o.id, o.status)
          await refresh()
        } catch (e) {
          toast(errorText(e))
        }
      })
      if (status === 'done') open({ t: 'message', order: moved, template: 'ready' })
    } catch (e) {
      toast(errorText(e))
      await refresh()
    }
  }
}
