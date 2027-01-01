'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { ErrorText, Field } from '@/components/ui/fields'
import { api, errorText } from '@/lib/api'
import { dateText, digits } from '@/lib/format'
import type { Person } from '@/lib/types'

export interface Confirmed {
  token: string
  phone: string
  email: string
  people: Person[]
}

interface Props {
  slug: string
  who: Confirmed | null
  /** The chosen person's ID, '' for someone new, or undefined when nobody is chosen yet. */
  chosen: string | undefined
  onConfirmed: (c: Confirmed | null) => void
  onChoose: (p: Person | null) => void
}

/** A returning customer confirms a code sent to their saved email, then uses their saved details. */
export function Returning({ slug, who, chosen, onConfirmed, onChoose }: Props) {
  const [step, setStep] = useState<'' | 'phone' | 'code'>('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (step === 'phone' && digits(phone).length < 10) return setError('Enter a phone number with at least 10 digits.')
    setBusy(true)
    setError('')
    try {
      if (step === 'phone') {
        await api(`/public/shops/${slug}/returning/code`, { method: 'POST', body: { phone } })
        setStep('code')
      } else {
        const r = await api<{ token: string; people: Person[] }>(`/public/shops/${slug}/returning/verify`, { method: 'POST', body: { phone, code } })
        onConfirmed({ ...r, phone, email: r.people[0]?.email ?? '' })
      }
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
  }
  function leave() {
    setStep('')
    setCode('')
    setError('')
    if (who) onConfirmed(null)
  }

  if (who)
    return (
      <section className="note grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3>Who is this order for?</h3>
          <Button type="button" variant="link" onClick={leave}>
            Use another number
          </Button>
        </div>
        <div className="options">
          {who.people.map((p) => (
            <button key={p.id} type="button" className="option" aria-pressed={chosen === p.id} onClick={() => onChoose(p)}>
              <b>{p.name}</b>
              <span className="text-sm">{p.measuredAt ? `Measurements saved ${dateText(p.measuredAt)}` : 'No measurements yet'}</span>
            </button>
          ))}
          <button type="button" className="option" aria-pressed={chosen === ''} onClick={() => onChoose(null)}>
            <b>Someone new</b>
            <span className="text-sm">Saved under this number too</span>
          </button>
        </div>
      </section>
    )

  if (!step)
    return (
      <section className="note flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3>Stitched with us before?</h3>
          <p>Use your saved measurements and details.</p>
        </div>
        <Button type="button" variant="outline" onClick={() => setStep('phone')}>
          I&apos;m a returning customer
        </Button>
      </section>
    )

  return (
    <form onSubmit={submit} noValidate className="note grid gap-3.5">
      <h3>{step === 'phone' ? 'Find your saved details' : 'Enter the code'}</h3>
      {step === 'phone' ? (
        <Field label="Your phone number" type="tel" autoComplete="tel" autoFocus value={phone} onChange={(e) => setPhone(e.target.value)} />
      ) : (
        <>
          <p>If this number is saved with an email address, a 6-digit code is on its way to that email. If nothing comes, fill in the form below.</p>
          <Field label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value)} />
        </>
      )}
      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center gap-2.5">
        <Button disabled={busy}>
          {step === 'phone' ? 'Continue' : 'Confirm'}
        </Button>
        <Button type="button" variant="link" onClick={leave}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
