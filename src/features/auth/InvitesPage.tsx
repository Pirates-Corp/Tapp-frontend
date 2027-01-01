'use client'
import { useState } from 'react'
import useSWR from 'swr'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ErrorText, Field } from '@/components/ui/fields'
import { useToast } from '@/components/ui/sonner'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { dateText } from '@/lib/format'
import { useMe } from '@/lib/hooks'

interface Invite {
  id: string
  email: string
  usedAt: string | null
  createdAt: string
}

/** For the owner of the platform: which tailors may create a shop. */
export function InvitesPage() {
  const isAdmin = !!useMe().data?.user?.isAdmin
  const { data: invites } = useSWR(isAdmin ? '/invites' : null, api<Invite[]>)
  const toast = useToast()
  const { save, error, busy } = useSave()
  const [email, setEmail] = useState('')
  if (!isAdmin) return <p className="note">Only the owner of the platform can invite tailors.</p>
  return (
    <div className="grid max-w-[640px] gap-5">
      <div>
        <h1>Invite tailors</h1>
        <p className="mt-2 text-muted-foreground">Only invited tailors can create a shop. They get an email with the link to sign in.</p>
      </div>
      <form
        className="grid gap-3"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          void save(
            () => api('/invites', { method: 'POST', body: { email } }),
            () => {
              setEmail('')
              toast('Invitation sent.')
            },
          )
        }}
      >
        <Field label="Email address of the tailor" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <ErrorText>{error}</ErrorText>
        <Button className="justify-self-start" disabled={busy}>
          Send invitation
        </Button>
      </form>
      <ul>
        {invites?.map((i) => (
          <li key={i.id} className="row-line flex items-center justify-between gap-3">
            <div className="min-w-0">
              <b className="break-all">{i.email}</b>
              <p className="text-sm text-muted-foreground">Invited {dateText(i.createdAt)}</p>
            </div>
            {i.usedAt ? (
              <Badge variant="tape">Joined</Badge>
            ) : (
              <Button type="button" variant="link" disabled={busy} onClick={() => save(() => api(`/invites/${i.id}`, { method: 'DELETE' }), () => toast('Invitation removed.'))}>
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
