'use client'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { Sheet } from '@/components/ui/Sheet'
import { useToast } from '@/components/ui/sonner'
import { ErrorText, Field } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { useSave } from '@/features/admin/useSave'
import { api } from '@/lib/api'
import { addDays, count, planSlots, span, today } from '@/lib/format'
import { useSlots } from '@/lib/hooks'

/** First and last day of the month `n` months from now. */
function month(n: number, until = n) {
  const [y, m] = today().split('-').map(Number) as [number, number]
  const first = (k: number) => new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 10)
  return { from: n === 0 ? today() : first(n), to: addDays(first(until + 1), -1) }
}

export function NewSlots() {
  const { close } = useSheet()
  const toast = useToast()
  const { save, error, busy } = useSave()
  const { data: existing = [] } = useSlots()
  const [g, setG] = useState(() => ({ ...month(1), length: '5', gap: '0', capacity: '5' }))
  const set = (x: Partial<typeof g>) => setG((v) => ({ ...v, ...x }))
  const { slots, skipped } = planSlots({ from: g.from, to: g.to, length: Number(g.length), gap: Number(g.gap) }, existing)
  const ok = slots.length > 0 && Number(g.capacity) >= 1
  return (
    <Sheet title="Create slots" onClose={close}>
      <div className="flex flex-wrap gap-2.5">
        <Button type="button" variant="outline" onClick={() => set(month(0))}>
          This month
        </Button>
        <Button type="button" variant="outline" onClick={() => set(month(1))}>
          Next month
        </Button>
        <Button type="button" variant="outline" onClick={() => set(month(0, 2))}>
          Next 3 months
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="From" type="date" min={today()} value={g.from} onChange={(e) => set({ from: e.target.value })} />
        <Field label="To" type="date" min={g.from} value={g.to} onChange={(e) => set({ to: e.target.value })} />
        <Field label="Days in each slot" type="number" min="1" max="60" inputMode="numeric" value={g.length} onChange={(e) => set({ length: e.target.value })} />
        <Field label="Days off between" type="number" min="0" max="30" inputMode="numeric" value={g.gap} onChange={(e) => set({ gap: e.target.value })} />
      </div>
      <Field label="Pieces in each slot" type="number" min="1" inputMode="numeric" value={g.capacity} onChange={(e) => set({ capacity: e.target.value })} />
      <div className="note">
        <b>{count(slots.length, 'new slot')}</b>
        <ul>
          {slots.map((s) => (
            <li key={s.from}>{span(s)}</li>
          ))}
        </ul>
        {!slots.length && !skipped && <p>Pick a longer date range.</p>}
        {skipped > 0 && <p className="text-sm text-muted-foreground">{skipped} left out because they overlap slots you already have.</p>}
      </div>
      <ErrorText>{error}</ErrorText>
      <Button
        type="button"
        disabled={!ok || busy}
        onClick={() =>
          save(
            () => api<{ created: number }>('/slots', { method: 'POST', body: { slots, capacity: Number(g.capacity) } }),
            ({ created }) => {
              close()
              toast(`${count(created, 'slot')} created.`)
            },
          )
        }
      >
        Create {count(slots.length, 'slot')}
      </Button>
    </Sheet>
  )
}
