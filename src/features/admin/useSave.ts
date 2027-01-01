'use client'
import { useState } from 'react'
import { errorText } from '@/lib/api'
import { useRefresh } from '@/lib/hooks'

/** Runs a change, refreshes the screen, and keeps the error message if it fails. */
export function useSave() {
  const refresh = useRefresh()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function save<T>(work: () => Promise<T>, then?: (result: T) => void) {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = await work()
      await refresh()
      then?.(result)
    } catch (e) {
      setError(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return { save, error, setError, busy }
}
