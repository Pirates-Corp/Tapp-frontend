'use client'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { useState, type ReactNode } from 'react'
import { Garment } from '@/components/Garment'
import { Tape } from '@/components/ui/Tape'
import { Area, Check, ErrorText, Field, Segments, Select } from '@/components/ui/fields'
import { errorText } from '@/lib/api'
import { PAY_NAMES, dateText, left, roomText, rs, span } from '@/lib/format'
import { convert, filled, neededFor } from '@/lib/measurements'
import { uploadPhoto } from '@/lib/photo'
import type { Contact, Order, PayMethod, Product, PublicShop, Slot } from '@/lib/types'
import { forPerson, listTotal, newItem, pieces, problem, type FormItem, type How, type OrderFormState } from './form'

const VIA = [['whatsapp', 'WhatsApp'], ['email', 'Email']] as const
const GET = [['pickup', 'Pick up at shop'], ['delivery', 'Deliver']] as const
const UNITS = [['in', 'Inches'], ['cm', 'Centimetres']] as const

interface Props {
  side: 'customer' | 'tailor'
  shop: PublicShop
  products: Product[]
  slots: Slot[]
  form: OrderFormState
  change: (x: Partial<OrderFormState>) => void
  submit: () => Promise<unknown>
  uploadPath: string
  contacts?: Contact[]
  editing?: Order
  /** A returning customer's phone number has been confirmed, so it cannot be changed here. */
  lockPhone?: boolean
}

export function OrderForm(p: Props) {
  const { side, shop, products, form: f, change, editing } = p
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const tailor = side === 'tailor'
  const open = shop.bookingMode === 'open'
  const types = f.items.flatMap((i) => products.find((x) => x.id === i.productId)?.type ?? editing?.items.find((x) => x.id === i.id)?.type ?? [])
  const needed = neededFor(types)
  const list = listTotal(f, products, editing)
  const agreed = f.agreedTotal.trim() !== ''

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const wrong = problem(f, side, !open)
    setError(wrong)
    if (wrong || busy) return
    setBusy(true)
    try {
      await p.submit()
    } catch (err) {
      setError(errorText(err))
    }
    setBusy(false)
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      <Part title={tailor ? 'Garments and services' : 'What should we stitch?'}>
        {f.items.map((item, n) => (
          <ItemRow
            key={item.key}
            item={item}
            n={n}
            products={products}
            oldName={editing?.items.find((x) => x.id === item.id)?.name}
            uploadPath={p.uploadPath}
            tailor={tailor}
            change={(x) => change({ items: f.items.map((i) => (i.key === item.key ? { ...i, ...x } : i)) })}
            remove={f.items.length > 1 ? () => change({ items: f.items.filter((i) => i.key !== item.key) }) : undefined}
          />
        ))}
        {f.items.length < 10 && (
          <Button type="button" variant="outline" className="justify-self-start" onClick={() => change({ items: [...f.items, newItem()] })}>
            Add another item
          </Button>
        )}
      </Part>

      <Part title={open ? 'Ready date' : 'Choose a slot'}>
        {open ? (
          <p className="note">{tailor ? 'Open booking is on, so this order does not need a slot.' : 'Open booking is on. The tailor will confirm your ready date after seeing the order.'}</p>
        ) : (
          <SlotPicker {...p} />
        )}
        {tailor && (
          <>
            <Field label="Ready by" type="date" value={f.dueDate} onChange={(e) => change({ dueDate: e.target.value })} />
            {!open && <p className="text-sm text-muted-foreground">Leave empty to use the last day of the slot.</p>}
          </>
        )}
      </Part>

      {(needed.length > 0 || !types.length) && (
        <Part title="Measurements">
          <Measurements {...p} needed={needed} />
        </Part>
      )}

      <Part title={tailor ? 'What the customer asked for' : 'Anything we should know?'}>
        <Area label="Notes (optional)" placeholder="Neck pattern, lining, border" value={f.request} onChange={(e) => change({ request: e.target.value })} />
      </Part>

      <Part title={tailor ? 'Customer' : 'Your details'}>
        {tailor && !editing && (
          <Select
            label="Existing customer"
            value={f.person?.id ?? ''}
            options={[['', 'New customer'], ...(p.contacts ?? []).map((c) => [c.id, `${c.name}, ${c.phone}`] as const)]}
            onChange={(id) => {
              const c = p.contacts?.find((x) => x.id === id)
              change(c ? forPerson(c, false) : { person: null, name: '', phone: '', email: '', address: '', measurements: {} })
            }}
          />
        )}
        <Field label="Name" autoComplete={tailor ? 'off' : 'name'} value={f.name} onChange={(e) => change({ name: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Phone" type="tel" autoComplete={tailor ? 'off' : 'tel'} readOnly={p.lockPhone} value={f.phone} onChange={(e) => change({ phone: e.target.value })} />
          <Field label={f.updatesBy === 'email' ? 'Email' : 'Email (optional)'} type="email" autoComplete={tailor ? 'off' : 'email'} value={f.email} onChange={(e) => change({ email: e.target.value })} />
        </div>
        {!tailor && !p.lockPhone && <p className="text-sm text-muted-foreground">With an email address, you can use your saved measurements next time.</p>}
        <div className="flex flex-wrap items-center gap-2.5">
          <span>Send updates by</span>
          <Segments label="Send updates by" options={VIA} value={f.updatesBy} onChange={(updatesBy) => change({ updatesBy })} />
        </div>
      </Part>

      <Part title="Getting it back">
        <Segments label="Getting it back" options={GET} value={f.getBy} onChange={(getBy) => change({ getBy })} />
        {f.getBy === 'delivery' ? (
          <Area label="Delivery address" autoComplete={tailor ? 'off' : 'street-address'} value={f.address} onChange={(e) => change({ address: e.target.value })} />
        ) : (
          <ShopPlace shop={shop} />
        )}
      </Part>

      {tailor && (
        <Part title="Payment">
          <Field label="Agreed total in rupees (optional)" type="number" min="0" step="any" inputMode="decimal" value={f.agreedTotal} onChange={(e) => change({ agreedTotal: e.target.value })} />
          <p className="text-sm text-muted-foreground">Leave empty to use the listed prices.</p>
          {editing ? (
            <p className="note">{rs(editing.paid)} paid so far. Add payments from the order page.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Advance paid" type="number" min="0" step="any" inputMode="decimal" value={f.advance} onChange={(e) => change({ advance: e.target.value })} />
              <Select label="Paid by" value={f.method} options={Object.entries(PAY_NAMES) as [PayMethod, string][]} onChange={(method) => change({ method })} />
            </div>
          )}
        </Part>
      )}

      {!editing && (
        <div>
          <Check checked={f.consent} onChange={(consent) => change({ consent })}>
            {tailor
              ? 'The customer agreed to us keeping their details and measurements.'
              : `I agree to ${shop.name} keeping my details, measurements and photos to make my orders. If this order is for a child, I am their parent or guardian.`}
          </Check>
          <Check checked={f.broadcastConsent} onChange={(broadcastConsent) => change({ broadcastConsent })}>
            {tailor ? 'The customer wants messages about open slots and festivals.' : `Send me messages about open slots and festivals (optional).`}
          </Check>
        </div>
      )}

      <ErrorText>{error}</ErrorText>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <b className="text-[22px]">{types.length || editing ? rs(agreed ? Number(f.agreedTotal) || 0 : list) : ''}</b>
          {(types.length > 0 || editing) && <p className="text-sm text-muted-foreground">{agreed ? 'Agreed total' : editing ? 'Total' : 'Starting price'}</p>}
        </div>
        <Button disabled={busy}>
          {busy ? 'Saving…' : editing ? 'Save order' : tailor ? 'Add order' : 'Book now'}
        </Button>
      </div>
    </form>
  )
}

export const ShopPlace = ({ shop }: { shop: PublicShop }) => (
  <p className="whitespace-pre-line text-muted-foreground">{[shop.address, shop.hours].filter(Boolean).join('\n') || 'The shop will tell you where to pick it up.'}</p>
)

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset className="grid min-w-0 gap-3.5">
    <legend className="mb-3 text-[21px] font-bold">{title}</legend>
    {children}
  </fieldset>
)

function ItemRow({ item, n, products, oldName, uploadPath, tailor, change, remove }: { item: FormItem; n: number; products: Product[]; oldName?: string; uploadPath: string; tailor: boolean; change: (x: Partial<FormItem>) => void; remove?: () => void }) {
  const [message, setMessage] = useState('')
  const product = products.find((p) => p.id === item.productId)
  const offered = products.filter((p) => p.visible || p.id === item.productId)

  async function add(file?: File) {
    if (!file) return
    setMessage('Adding photo…')
    try {
      const photo = await uploadPhoto(file, uploadPath, tailor ? { kind: 'orders' } : {})
      change({ photos: [...item.photos, photo] })
      setMessage('')
    } catch (e) {
      setMessage(errorText(e))
    }
  }

  return (
    <div className={`grid gap-3 ${n ? 'border-t border-border pt-3.5' : ''}`}>
      <div className="flex items-end gap-2.5">
        {product && <Garment product={product} small />}
        <div className="min-w-0 flex-1">
          <Select
            label="Item"
            value={item.productId}
            options={[
              ['', 'Choose an item'],
              // A product that was deleted after it was ordered.
              ...(item.productId && !product ? [[item.productId, oldName ?? 'No longer listed'] as const] : []),
              ...offered.map((p) => [p.id, `${p.name}, from ${rs(p.startingPrice)}`] as const),
            ]}
            onChange={(productId) => change({ productId })}
          />
        </div>
        <div className="w-[76px] flex-none">
          <Field label="Pieces" type="number" min="1" max="50" inputMode="numeric" value={item.quantity} onChange={(e) => change({ quantity: e.target.value })} />
        </div>
      </div>
      {item.photos.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {item.photos.map((ph, i) => (
            <li key={ph.key} className="grid justify-items-center">
              <img src={ph.url} alt={`Reference photo ${i + 1}`} className="size-24 rounded-[10px] object-cover" />
              <Button type="button" variant="link" className="text-sm" onClick={() => change({ photos: item.photos.filter((x) => x.key !== ph.key) })}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center gap-x-4">
        {item.photos.length < 4 && (
          <label className={buttonVariants({ variant: 'link', className: 'relative cursor-pointer focus-within:outline-3 focus-within:outline-tape' })}>
            Add a reference photo
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(e) => {
                void add(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </label>
        )}
        {remove && (
          <Button type="button" variant="link" onClick={remove}>
            Remove item
          </Button>
        )}
      </div>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {message}
      </p>
    </div>
  )
}

function SlotPicker({ side, shop, slots, form: f, change, editing }: Props) {
  const tailor = side === 'tailor'
  const want = pieces(f)
  if (!slots.length)
    return <p className="note">{tailor ? 'There are no upcoming slots. Create some on the Slots page, or switch on open booking.' : 'No slots are open right now. Please contact the shop.'}</p>
  return (
    <div className="options">
      {slots.map((s) => {
        const own = editing?.slotId === s.id && editing.status !== 'cancelled' ? editing.items.reduce((n, i) => n + i.quantity, 0) : 0
        const short = left(s) + own < want && want > own
        const chosen = f.slotId === s.id
        return (
          <button key={s.id} type="button" className="option" aria-pressed={chosen} disabled={short && !shop.allowOverbooking && !chosen} onClick={() => change({ slotId: s.id, ...(editing && { dueDate: '' }) })}>
            <b>{span(s)}</b>
            <Tape slot={s} />
            <span className="text-sm">
              {roomText(s, shop.allowOverbooking)} {tailor && short && <Badge variant="warn">Takes it over the limit</Badge>} {tailor && !s.open && <Badge>Closed</Badge>}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export const MeasureList = ({ values, unit }: { values: [string, string][]; unit: string }) => (
  <dl className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-x-3.5 gap-y-2">
    {values.map(([k, v]) => (
      <div key={k}>
        <dt className="text-sm text-muted-foreground">{k}</dt>
        <dd className="font-semibold">
          {v} {unit}
        </dd>
      </div>
    ))}
  </dl>
)

function Measurements({ side, shop, form: f, change, needed }: Props & { needed: string[] }) {
  const saved = side === 'customer' && f.person ? filled(f.person.measurements) : {}
  const returning = Object.keys(saved).length > 0
  const options: [How, string, string?][] = [
    ...(returning ? ([['saved', 'Use my saved measurements', f.person?.measuredAt ? `Saved ${dateText(f.person.measuredAt)}` : ''], ['update', 'Update them']] as [How, string, string?][]) : ([['now', 'Enter them now']] as [How, string][])),
    ['shop', side === 'tailor' ? 'Measure at the shop' : 'Measure me at the shop'],
    ['sample', 'Copy a sample garment'],
  ]
  const inputs = (names: string[]) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(136px,1fr))] gap-3">
      {names.map((m) => (
        <Field key={m} label={m} inputMode="decimal" autoComplete="off" maxLength={20} value={f.measurements[m] ?? ''} onChange={(e) => change({ measurements: { ...f.measurements, [m]: e.target.value } })} />
      ))}
    </div>
  )
  const have = needed.filter((m) => saved[m])
  const missing = needed.filter((m) => !saved[m])

  return (
    <>
      <div className="options">
        {options.map(([how, title, sub]) => (
          <button key={how} type="button" className="option" aria-pressed={f.how === how} onClick={() => change({ how, ...(how === 'saved' && { measurements: saved, unit: f.person!.unit }) })}>
            <b>{title}</b>
            {sub && <span className="text-sm">{sub}</span>}
          </button>
        ))}
      </div>
      {f.how === 'shop' && <p className="note">{side === 'tailor' ? 'You take the measurements when the customer visits.' : `Visit ${[shop.address, shop.hours].filter(Boolean).join(', ') || 'the shop'}.`}</p>}
      {f.how === 'sample' && <p className="note">Bring a garment that fits well when you drop off the fabric.</p>}
      {['now', 'saved', 'update'].includes(f.how) && !needed.length && <p className="text-muted-foreground">Choose an item to see its measurements.</p>}
      {f.how === 'saved' && needed.length > 0 && (
        <>
          {have.length > 0 && <MeasureList values={have.map((m) => [m, saved[m]!])} unit={f.person!.unit} />}
          {missing.length > 0 && (
            <>
              <h3>{have.length ? 'This order also needs' : 'We do not have these yet'}</h3>
              {inputs(missing)}
              <p className="text-sm text-muted-foreground">Enter these in {f.unit === 'cm' ? 'centimetres' : 'inches'}. Leave blank anything you are not sure about.</p>
            </>
          )}
        </>
      )}
      {(f.how === 'now' || f.how === 'update') && needed.length > 0 && (
        <>
          <Segments label="Unit" options={UNITS} value={f.unit} onChange={(unit) => change({ unit, ...(f.person && { measurements: convert(f.measurements, f.unit, unit) }) })} />
          {inputs(needed)}
          <p className="text-sm text-muted-foreground">Leave blank anything you are not sure about.{f.how === 'update' && ' Your changes are saved for next time. Earlier orders stay as they were.'}</p>
        </>
      )}
    </>
  )
}
