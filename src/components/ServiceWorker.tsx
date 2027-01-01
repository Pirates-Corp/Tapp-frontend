'use client'
import { useEffect } from 'react'

/** Lets the app be installed, and shows a friendly page when there is no internet. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => {})
  }, [])
  return null
}
