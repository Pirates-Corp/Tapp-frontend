'use client'
import { useDraggable } from '@dnd-kit/core'
import { NativeSelect } from '@/components/ui/native-select'
import { Button } from '@/components/ui/button'
import { useSheet } from '@/features/admin/SheetHost'
import { STATUSES, STATUS_NAMES, dayText, itemsText, rs } from '@/lib/format'
import type { Order, Status } from '@/lib/types'
import { Tags, isLate } from './Tags'
import { useMove } from './useMove'

export function DueText({ order: o }: { order: Order }) {
  if (!o.dueDate) return <>no ready date</>
  return isLate(o) ? <b className="text-foreground">late, was due {dayText(o.dueDate)}</b> : <>due {dayText(o.dueDate)}</>
}

/** Shown on the board. It can be dragged to another column. On a phone, hold it first, or use its button. */
export function OrderCard({ order: o }: { order: Order }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: o.id })
  return (
    <div ref={setNodeRef} {...listeners} className={`touch-manipulation select-none md:cursor-grab ${isDragging ? 'opacity-40' : ''}`}>
      <CardFace order={o} />
    </div>
  )
}

export function CardFace({ order: o, lifted = false }: { order: Order; lifted?: boolean }) {
  const { open } = useSheet()
  const move = useMove()
  const next = STATUSES[STATUSES.findIndex(([s]) => s === o.status) + 1]
  return (
    <article className={`grid gap-2 rounded-[9px] border bg-card p-3 ${lifted ? 'rotate-2 cursor-grabbing shadow-xl' : ''}`}>
      <button type="button" className="grid gap-0.5 text-left" onClick={() => open({ t: 'order', id: o.id })}>
        <h3 className="break-words">{o.customer.name}</h3>
        <span>{itemsText(o.items)}</span>
        <span className="text-sm text-muted-foreground">
          {o.code}, <DueText order={o} />
        </span>
      </button>
      <Tags order={o} />
      {next && (
        <Button type="button" variant="outline" onClick={() => move(o, next[0])}>
          {o.status === 'new' ? 'Start order' : next[0] === 'handed' ? 'Mark handed over' : `Move to ${next[1].toLowerCase()}`}
        </Button>
      )}
    </article>
  )
}

export function StatusSelect({ order: o, label, className = '' }: { order: Order; label?: string; className?: string }) {
  const move = useMove()
  return (
    <NativeSelect aria-label={label ?? `Status of ${o.code}`} wrapperClassName={className} value={o.status} disabled={o.erased} onChange={(e) => move(o, e.target.value as Status)}>
      {Object.entries(STATUS_NAMES).map(([v, name]) => (
        <option key={v} value={v}>
          {name}
        </option>
      ))}
    </NativeSelect>
  )
}

export function OrderRow({ order: o }: { order: Order }) {
  const { open } = useSheet()
  return (
    <li className="row-line flex items-start gap-3">
      <button type="button" className="grid min-w-0 flex-1 gap-0.5 text-left" onClick={() => open({ t: 'order', id: o.id })}>
        <b className="break-words">{o.customer.name}</b>
        <span>
          {itemsText(o.items)}, {rs(o.total)}
        </span>
        <span className="text-sm text-muted-foreground">
          {o.code}, <DueText order={o} />
        </span>
        <Tags order={o} />
      </button>
      <StatusSelect order={o} className="w-[150px] flex-none" />
    </li>
  )
}
