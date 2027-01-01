'use client'
import { Button, buttonVariants } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSWRConfig } from 'swr'
import { ErrorText, Field } from '@/components/ui/fields'
import { api, errorText } from '@/lib/api'
import { useMe } from '@/lib/hooks'

const PROBLEMS: Record<string, string> = {
  not_invited: 'This email is not on the invited list yet. Ask the person who runs Tapp to invite it.',
  use_code: 'Please sign in with a code sent to your email.',
  google_cancelled: 'Google sign-in was cancelled.',
  google_failed: 'Google sign-in did not work. Please try again, or use a code.',
}

export function Login({ problem }: { problem?: string }) {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const { data: me } = useMe()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(problem ? (PROBLEMS[problem] ?? PROBLEMS.google_failed!) : '')

  useEffect(() => {
    if (me?.user) router.replace('/admin')
  }, [me, router])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (sent) {
        await api('/auth/verify', { method: 'POST', body: { email, code } })
        await mutate('/auth/me')
      } else {
        await api('/auth/code', { method: 'POST', body: { email } })
        setSent(true)
      }
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
  }

  return (
    <div className="grid gap-5">
      <h1>Sign in</h1>
      <p>For tailors. Customers can book from the link their tailor sent, without signing in.</p>
      {me?.google && !sent && (
        <>
          <a className={buttonVariants({ variant: 'outline' })} href="/api/auth/google">
            <svg viewBox="0 0 48 48" aria-hidden className="size-5">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
            Continue with Google
          </a>
          <p className="text-center text-muted-foreground">or</p>
        </>
      )}
      <form onSubmit={submit} noValidate className="grid gap-4">
        {sent ? (
          <>
            <p className="note">
              If {email} is invited, a 6-digit code is on its way to it. Check the spam folder too.
            </p>
            <Field label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value)} />
          </>
        ) : (
          <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        )}
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>
          {sent ? 'Sign in' : 'Email me a code'}
        </Button>
        {sent && (
          <Button
            type="button"
            variant="link"
            onClick={() => {
              setSent(false)
              setCode('')
              setError('')
            }}
          >
            Use another email, or send a new code
          </Button>
        )}
      </form>
    </div>
  )
}
