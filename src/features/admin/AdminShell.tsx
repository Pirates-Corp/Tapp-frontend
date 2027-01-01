'use client'
import { CalendarDays, House, MessageSquareText, SquareKanban, UserPlus, Users } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, type ReactNode } from 'react'
import { useSWRConfig } from 'swr'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/sonner'
import { CreateShop } from '@/features/shop/CreateShop'
import { api, errorText } from '@/lib/api'
import { useMe } from '@/lib/hooks'
import { cn } from '@/lib/utils'
import { SheetHost } from './SheetHost'

const TABS = [
  ['/admin', 'Home', House],
  ['/admin/orders', 'Orders', SquareKanban],
  ['/admin/slots', 'Slots', CalendarDays],
  ['/admin/customers', 'Customers', Users],
  ['/admin/messages', 'Messages', MessageSquareText],
] as const
const INVITES = '/admin/invites'

/** Lets only signed-in tailors in, and asks a new tailor to create their shop first. */
export function AdminShell({ children }: { children: ReactNode }) {
  const { data: me, error, mutate } = useMe()
  const path = usePathname()
  const router = useRouter()
  const signedOut = !!me && !me.user
  useEffect(() => {
    if (signedOut) router.replace('/login')
  }, [signedOut, router])

  if (error && !me)
    return (
      <main className="wrap grid justify-items-start gap-4 py-12">
        <p className="error">{errorText(error)}</p>
        <Button type="button" onClick={() => mutate()}>
          Try again
        </Button>
      </main>
    )
  if (!me?.user) return <p className="wrap py-12 text-muted-foreground">Loading…</p>

  const { user, shop } = me
  const tabs = [...(shop ? TABS : []), ...(user.isAdmin ? ([[INVITES, 'Invites', UserPlus]] as const) : [])]
  return (
    <>
      <Header title={shop?.name ?? 'Tapp'} />
      {tabs.length > 0 && (
        <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-30 border-t bg-background pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:bottom-auto md:border-t-0 md:border-b md:pb-0">
          <div className="mx-auto flex max-w-[1160px] md:px-4">
            {tabs.map(([href, name, Icon]) => {
              const here = path === href
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={here ? 'page' : undefined}
                  className={cn(
                    'grid min-h-[58px] min-w-0 flex-1 content-center justify-items-center gap-0.5 border-t-[3px] border-transparent px-0.5 text-xs font-medium text-muted-foreground md:flex md:min-h-[52px] md:flex-none md:items-center md:gap-2 md:border-t-0 md:border-b-[3px] md:px-4 md:text-base',
                    here && 'border-primary font-bold text-foreground',
                  )}
                >
                  <Icon aria-hidden className="size-[22px]" />
                  {name}
                </Link>
              )
            })}
          </div>
        </nav>
      )}
      {path === INVITES && user.isAdmin ? (
        <main className="wrap pt-6 pb-28 md:pb-12">{children}</main>
      ) : shop ? (
        <SheetHost>
          <main className="wrap pt-6 pb-28 md:pb-12">{children}</main>
        </SheetHost>
      ) : (
        <div className="pb-24">
          <CreateShop email={user.email} />
        </div>
      )}
    </>
  )
}

function Header({ title }: { title: string }) {
  const { mutate } = useSWRConfig()
  const router = useRouter()
  const toast = useToast()
  async function signOut() {
    try {
      await api('/auth/logout', { method: 'POST' })
      router.replace('/login')
      // Nothing of this shop may stay behind for the next person on this device.
      await mutate(() => true, undefined, { revalidate: false })
    } catch (e) {
      toast(errorText(e))
    }
  }
  return (
    <header className="bg-deep text-white">
      <div className="wrap flex min-h-14 items-center justify-between gap-3 py-1.5">
        <b className="min-w-0 text-lg leading-tight break-words">{title}</b>
        <Button type="button" variant="link" className="text-white" onClick={signOut}>
          Sign out
        </Button>
      </div>
    </header>
  )
}
