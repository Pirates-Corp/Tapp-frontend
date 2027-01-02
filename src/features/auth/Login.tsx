'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ErrorText } from '@/components/ui/fields'
import { LINK, EmailField, GoogleButton, PasswordField, useAuthForm } from './form'

const PROBLEMS: Record<string, string> = {
  not_invited: 'This email is not on the invited list yet. Ask the person who runs Tapp to invite it.',
  use_password: 'Please log in with your email and password.',
  google_cancelled: 'Google login was cancelled.',
  google_failed: 'Google login did not work. Please try again, or use your password.',
}

export function Login({ problem }: { problem?: string }) {
  const { send, busy, error, google } = useAuthForm(problem && (PROBLEMS[problem] ?? PROBLEMS.google_failed))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  return (
    <div className="grid gap-5">
      <h1>Log in</h1>
      <p>For tailors. Customers can book from the link their tailor sent, without logging in.</p>
      {google && <GoogleButton>Continue with Google</GoogleButton>}
      <form
        noValidate
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          void send('/auth/login', { email, password })
        }}
      >
        <EmailField value={email} onChange={setEmail} />
        <PasswordField value={password} onChange={setPassword} />
        <ErrorText>{error}</ErrorText>
        <Button disabled={busy}>Log in</Button>
      </form>
      <p>
        <Link href="/forgot-password" className={LINK}>Forgot password?</Link>
      </p>
      <p>
        New here? <Link href="/register" className={LINK}>Register your shop</Link>
      </p>
    </div>
  )
}
