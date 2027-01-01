import '@fontsource-variable/anek-latin'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { ServiceWorker } from '@/components/ServiceWorker'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'Tapp for tailors', template: '%s' },
  description: 'Bookings, orders and customers for tailoring shops.',
  applicationName: 'Tapp',
  appleWebApp: { capable: true, title: 'Tapp', statusBarStyle: 'default' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
}
export const viewport: Viewport = { themeColor: '#7d0a36', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        {children}
        <Toaster />
        <ServiceWorker />
      </body>
    </html>
  )
}
