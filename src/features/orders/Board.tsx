'use client'
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import { useState } from 'react'
import { errorText } from '@/lib/api'
import { STATUSES, digits } from '@/lib/format'
import { useBoard } from '@/lib/hooks'
import type { Order, Status } from '@/lib/types'
import { CardFace, OrderCard } from './OrderCard'
import { useMove } from './useMove'

const matches = (o: Order, q: string) => {
  const text = q.toLowerCase()
  const number = digits(q)
  return !q || [o.code, o.customer.name, ...o.items.map((i) => i.name)].some((x) => x.toLowerCase().includes(text)) || (number.length > 2 && digits(o.customer.phone).includes(number))
}

/** One column for each status. Keyboard users move an order with the button on its card. */
export function Board({ q }: { q: string }) {
  const { data, error } = useBoard()
  const move = useMove()
  const [dragged, setDragged] = useState<Order | null>(null)
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 8 } }), useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }))
  if (error && !data) return <p className="error">{errorText(error)}</p>
  if (!data) return <p className="text-muted-foreground">Loading…</p>
  const orders = data.orders.filter((o) => matches(o, q))
  return (
    <DndContext
      id="board"
      sensors={sensors}
      onDragStart={({ active }) => setDragged(orders.find((o) => o.id === active.id) ?? null)}
      onDragCancel={() => setDragged(null)}
      onDragEnd={({ over }) => {
        setDragged(null)
        if (dragged && over) void move(dragged, over.id as Status)
      }}
    >
      <div className="-mx-4 overflow-x-auto px-4 pb-3">
        <div className="grid auto-cols-[min(78vw,270px)] grid-flow-col gap-3 lg:auto-cols-[minmax(205px,1fr)]">
          {STATUSES.map(([status, name]) => (
            <Column key={status} status={status} name={name} orders={orders.filter((o) => o.status === status)} />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>{dragged && <CardFace order={dragged} lifted />}</DragOverlay>
    </DndContext>
  )
}

function Column({ status, name, orders }: { status: Status; name: string; orders: Order[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  return (
    <section ref={setNodeRef} aria-label={name} className={`grid min-h-[220px] content-start gap-2.5 rounded-xl bg-muted p-2.5 ${isOver ? 'outline-3 -outline-offset-3 outline-primary' : ''}`}>
      <h2 className="flex justify-between px-1 text-lg!">
        {name} <span className="font-medium text-muted-foreground">{orders.length}</span>
      </h2>
      {orders.map((o) => (
        <OrderCard key={o.id} order={o} />
      ))}
      {status === 'handed' && <p className="px-1 text-sm text-muted-foreground">Last 30 days. Older ones are in the list.</p>}
    </section>
  )
}
