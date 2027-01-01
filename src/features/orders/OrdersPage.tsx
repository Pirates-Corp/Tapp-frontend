'use client'
import { useState } from 'react'
import useSWR from 'swr'
import { Button } from '@/components/ui/button'
import { Field, Segments, Select } from '@/components/ui/fields'
import { useSheet } from '@/features/admin/SheetHost'
import { api, errorText } from '@/lib/api'
import { STATUS_NAMES } from '@/lib/format'
import { usePaused } from '@/lib/hooks'
import type { Order, Status } from '@/lib/types'
import { Board } from './Board'
import { OrderRow } from './OrderCard'

type Filter = Status | 'owing' | ''
const FILTERS = [['', 'All orders'], ['owing', 'Balance due'], ...Object.entries(STATUS_NAMES)] as [Filter, string][]

export function OrdersPage({ filter }: { filter: Filter }) {
  const { open } = useSheet()
  const [view, setView] = useState<'board' | 'list'>(filter ? 'list' : 'board')
  const [status, setStatus] = useState(filter)
  const [typed, setTyped] = useState('')
  const q = usePaused(typed.trim())
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Orders</h1>
        <Button type="button" onClick={() => open({ t: 'orderForm' })}>
          New order
        </Button>
      </div>
      <Segments label="View" options={[['board', 'Board'], ['list', 'List']]} value={view} onChange={setView} />
      <div className="grid gap-3 sm:grid-cols-2 lg:max-w-[640px]">
        <Field label="Search" type="search" placeholder="Name, phone, order number or item" value={typed} onChange={(e) => setTyped(e.target.value)} />
        {view === 'list' && <Select label="Show" options={FILTERS} value={status} onChange={setStatus} />}
      </div>
      {view === 'board' ? <Board q={q} /> : <List key={q + status} q={q} status={status} />}
    </div>
  )
}

function List({ q, status }: { q: string; status: Filter }) {
  const [pages, setPages] = useState(1)
  return (
    <div>
      {Array.from({ length: pages }, (_, i) => (
        <ListPart key={i} q={q} status={status} page={i + 1} last={i + 1 === pages} more={() => setPages(pages + 1)} />
      ))}
    </div>
  )
}

function ListPart({ q, status, page, last, more }: { q: string; status: Filter; page: number; last: boolean; more: () => void }) {
  const query = new URLSearchParams({ view: 'list', page: String(page), ...(q && { q }), ...(status && { status }) })
  const { data, error } = useSWR(`/orders?${query}`, api<{ orders: Order[]; more: boolean }>)
  if (error && !data) return <p className="error">{errorText(error)}</p>
  if (!data) return <p className="text-muted-foreground">Loading…</p>
  return (
    <>
      {page === 1 && !data.orders.length && <p className="note">{q || status ? 'No orders match.' : 'No orders yet.'}</p>}
      <ul>
        {data.orders.map((o) => (
          <OrderRow key={o.id} order={o} />
        ))}
      </ul>
      {last && data.more && (
        <Button type="button" variant="outline" onClick={more}>
          Show more
        </Button>
      )}
    </>
  )
}
