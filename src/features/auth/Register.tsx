'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ErrorText } from '@/components/ui/fields'
import { LINK, EmailField, GoogleButton, PasswordField, useAuthForm } from './form'

export function Register() {
  const { send, busy, error, google } = useAuthForm()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  return (
    <div className="grid gap-5">
      <h1>Register</h1>
      <p>For tailors. Create your account, then set up your shop on the next page.</p>
      {google && <GoogleButton>Register with Google</GoogleButton>}
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void send('/auth/register', { email, password })
        }}
      >
        <EmailField value={email} onChange={setEmail} />
        <PasswordField isNew value={password} onChange={setPassword} />
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>Create account</Button>
      </form>
      <p>
        Already registered? <Link href="/login" className={LINK}>Log in</Link>
      </p>
    </div>
  )
}
