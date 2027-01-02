'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ErrorText, Field } from '@/components/ui/fields'
import { LINK, EmailField, PasswordField, useAuthForm } from './form'

export function ForgotPassword() {
  const { send, busy, error, setError } = useAuthForm()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (sent) await send('/auth/reset', { email, code, password })
    else setSent(await send('/auth/code', { email }))
  }

  return (
    <div className="grid gap-5">
      <h1>Set a new password</h1>
      <form noValidate className="grid gap-4" onSubmit={submit}>
        {sent ? (
          <>
            <p className="note">If {email} has an account, a 6-digit code is on its way to it. Check the spam folder too.</p>
            <Field label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value)} />
            <PasswordField isNew value={password} onChange={setPassword} />
          </>
        ) : (
          <>
            <p>We email you a code. With it you can choose a new password.</p>
            <EmailField value={email} onChange={setEmail} />
          </>
        )}
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>{sent ? 'Save and log in' : 'Email me a code'}</Button>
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
      <p>
        <Link href="/login" className={LINK}>Back to log in</Link>
      </p>
    </div>
  )
}
