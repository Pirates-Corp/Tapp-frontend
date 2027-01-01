'use client'
import { useCallback, useEffect, useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { ApiError, api } from './api'
import type { Contact, Me, Order, Product, Slot, Summary } from './types'

/* What the tailor's screens show. They refresh themselves, so new bookings appear without reloading. */
const LIVE = { refreshInterval: 15000 }
const quiet = { onErrorRetry: (e: unknown, _k: string, _c: unknown, retry: (o: { retryCount: number }) => void, { retryCount }: { retryCount: number }) => void (!(e instanceof ApiError && e.status >= 400 && e.status < 500) && setTimeout(() => retry({ retryCount }), 5000)) }

export const useMe = () => useSWR('/auth/me', api<Me>, quiet)
export const useProducts = () => useSWR('/products', api<Product[]>, quiet)
export const useSlots = () => useSWR('/slots', api<Slot[]>, { ...quiet, ...LIVE })
export const useContacts = () => useSWR('/contacts', api<Contact[]>, quiet)
export const useSummary = () => useSWR('/orders/summary', api<Summary>, { ...quiet, ...LIVE })
export const useBoard = () => useSWR('/orders?view=board', api<{ orders: Order[] }>, { ...quiet, ...LIVE })
export const useOrder = (id: string) => useSWR(`/orders/${id}`, api<Order>, quiet)

/** The signed-in tailor's shop. The admin layout shows these pages only when there is one. */
export const useShop = () => useMe().data!.shop!

/** Loads everything on the screen again after a change. */
export function useRefresh() {
  const { mutate } = useSWRConfig()
  return useCallback(() => mutate(() => true), [mutate])
}

/** The value once typing pauses, so that a search does not ask the server at every letter. */
export function usePaused<T>(value: T, ms = 300) {
  const [paused, setPaused] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setPaused(value), ms)
    return () => clearTimeout(t)
  }, [value, ms])
  return paused
}
