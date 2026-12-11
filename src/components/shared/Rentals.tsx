import { CalendarClock, PackageCheck, Plus, Trash2, Truck, Undo2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { addRentalOrder, returnRental, setRentalStatus } from '../../actions'
import { RENTAL_STATUSES, type RentalOrder, type Vendor } from '../../data'
import { cn } from '../../lib/cn'
import { daysUntil, fmtDay, fmtTime, inputDate, inr } from '../../lib/format'
import { rentalTotal } from '../../lib/money'
import { useDemo } from '../../store'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field, inputClass } from '../ui/form'
import { Modal } from '../ui/Modal'
import { rentalTone } from '../ui/tones'

/** Suppliers that rent out furniture, props, tents and lights. */
const rentalSuppliers = (vendors: Vendor[]) => vendors.filter((v) => v.rentalSupplier || v.category === 'Tent & Furniture')

/** One rental order: supplier, items, delivery and return, status steps and the next action. */
export function RentalOrderCard({ order, showEvent }: { order: RentalOrder; showEvent?: boolean }) {
  const { db, update } = useDemo()
  const [checking, setChecking] = useState(false)
  const supplier = db.vendors.find((v) => v.id === order.vendorId)
  const ev = db.events.find((e) => e.id === order.eventId)
  const step = RENTAL_STATUSES.indexOf(order.status)
  const lateBy = order.status === 'Delivered' ? -daysUntil(order.pickup) : 0
  const move = (status: RentalOrder['status'], message: string) => {
    update((d) => setRentalStatus(d, order.id, status))
    toast.success(message, { description: `${order.no} · ${supplier?.name}` })
  }

  return (
    <article className="rounded-3xl bg-white p-5 ring-1 ring-line">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
            {order.no} <Badge tone={rentalTone[order.status]}>{order.status}</Badge>
            {lateBy > 0 && <Badge tone="red">Return overdue {lateBy}d</Badge>}
          </p>
          <p className="mt-1 text-sm text-muted">
            {supplier?.name} · {supplier?.city}
          </p>
          {showEvent && ev && (
            <Link to={`/events/${ev.id}/rentals`} className="mt-0.5 block truncate text-sm font-semibold text-brand-700 hover:underline">
              {ev.name}
            </Link>
          )}
        </div>
        <p className="text-lg font-bold tabular-nums">{inr(rentalTotal(order.lines))}</p>
      </header>

      <ol className="mt-4 grid grid-cols-4 gap-1" aria-label="Order progress">
        {RENTAL_STATUSES.map((s, i) => (
          <li key={s} className="min-w-0">
            <span className={cn('block h-1.5 rounded-full', i <= step ? 'bg-brand-500' : 'bg-canvas')} />
            <span className={cn('mt-1 block truncate text-[11px]', i === step ? 'font-bold text-ink' : 'text-muted')}>{s}</span>
          </li>
        ))}
      </ol>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1">
          <Truck className="size-3.5" /> Delivery {fmtDay(order.delivery)}, {fmtTime(order.delivery)}
        </span>
        <span className="flex items-center gap-1">
          <CalendarClock className="size-3.5" /> Return {fmtDay(order.pickup)}, {fmtTime(order.pickup)}
        </span>
      </p>

      <ul className="mt-3 divide-y divide-line rounded-2xl bg-panel px-4 text-sm">
        {order.lines.map((l) => (
          <li key={l.item} className="flex items-center justify-between gap-3 py-2">
            <span className="min-w-0">
              {l.item} <span className="text-muted">× {l.qty}</span>
            </span>
            <span className="shrink-0 tabular-nums text-muted">{inr(l.qty * l.rate)}</span>
          </li>
        ))}
      </ul>

      {order.returnCheck && (
        <p className={cn('mt-3 rounded-2xl px-4 py-2.5 text-xs', order.returnCheck.damage || order.returnCheck.missing ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800')}>
          Return checked {fmtDay(order.returnCheck.at)}: {order.returnCheck.note}
          {order.returnCheck.damage > 0 && <strong> · damage charge {inr(order.returnCheck.damage)}</strong>}
        </p>
      )}

      {order.status !== 'Returned' && (
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          {order.status === 'Requested' && (
            <>
              <span className="mr-auto self-center text-xs text-muted">Waiting for the supplier in the vendor portal</span>
              <Button size="sm" variant="secondary" onClick={() => move('Confirmed', 'Supplier confirmed the order')}>
                Mark confirmed
              </Button>
            </>
          )}
          {order.status === 'Confirmed' && (
            <Button size="sm" variant="secondary" onClick={() => move('Delivered', 'Delivery received at the venue')}>
              <PackageCheck className="size-4" /> Mark delivered
            </Button>
          )}
          {order.status === 'Delivered' && (
            <Button size="sm" onClick={() => setChecking(true)}>
              <Undo2 className="size-4" /> Return check
            </Button>
          )}
        </div>
      )}
      <ReturnCheckModal order={checking ? order : undefined} onClose={() => setChecking(false)} />
    </article>
  )
}

/** Count what came back; missing or damaged items become a damage charge on the event. */
export function ReturnCheckModal({ order, onClose }: { order?: RentalOrder; onClose: () => void }) {
  const { update } = useDemo()
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!order) return
    const f = new FormData(e.currentTarget)
    const check = { missing: Number(f.get('missing')), damage: Number(f.get('damage')), note: String(f.get('note')).trim() || 'All items back in good condition' }
    update((d) => returnRental(d, order.id, check))
    toast.success(`Return checked for ${order.no}`, { description: check.damage ? `Damage charge ${inr(check.damage)} added to the event's costs.` : 'No damage charges.' })
    onClose()
  }
  return (
    <Modal
      open={!!order}
      onClose={onClose}
      title={`Return check · ${order?.no ?? ''}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="return-check">
            Save return check
          </Button>
        </>
      }
    >
      <form id="return-check" key={order?.id} onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <p className="text-sm text-muted sm:col-span-2">
          Count every item against the order before the supplier's truck leaves. Items: {order?.lines.map((l) => `${l.item} × ${l.qty}`).join(', ')}.
        </p>
        <Field label="Items missing">
          <input name="missing" type="number" min={0} defaultValue={0} required className={inputClass} />
        </Field>
        <Field label="Damage charge (₹)">
          <input name="damage" type="number" min={0} step={100} defaultValue={0} required className={inputClass} />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <input name="note" placeholder="e.g. 2 lanterns with cracked glass" className={inputClass} />
        </Field>
      </form>
    </Modal>
  )
}

/** New order to a rental supplier; it reaches them as a request in the vendor portal. */
export function NewRentalOrderModal({ open, onClose, eventId }: { open: boolean; onClose: () => void; eventId?: string }) {
  const { db, update } = useDemo()
  const suppliers = rentalSuppliers(db.vendors)
  const events = db.events.filter((e) => e.stage !== 'Completed')
  const [lines, setLines] = useState([{ item: '', qty: 1, rate: 0 }])
  const setLine = (i: number, patch: Partial<(typeof lines)[number]>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)))

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const order = {
      eventId: eventId ?? String(f.get('event')),
      vendorId: String(f.get('supplier')),
      delivery: new Date(`${f.get('delivery')}T08:00`).toISOString(),
      pickup: new Date(`${f.get('pickup')}T12:00`).toISOString(),
      lines: lines.filter((l) => l.item.trim() && l.qty > 0).map((l) => ({ ...l, item: l.item.trim() })),
    }
    if (!order.lines.length) return toast.error('Add at least one item')
    update((d) => addRentalOrder(d, order))
    toast.success('Rental order sent to the supplier', { description: `${suppliers.find((s) => s.id === order.vendorId)?.name} · ${inr(rentalTotal(order.lines))}` })
    setLines([{ item: '', qty: 1, rate: 0 }])
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New rental order"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="new-rental">
            Send to supplier
          </Button>
        </>
      }
    >
      <form id="new-rental" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {!eventId && (
          <Field label="Event" className="sm:col-span-2">
            <select name="event" required className={inputClass}>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </Field>
        )}
        <Field label="Supplier" className="sm:col-span-2">
          <select name="supplier" required className={inputClass}>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}, {s.city} ({s.rate})
              </option>
            ))}
          </select>
        </Field>
        <Field label="Delivery date">
          <input name="delivery" type="date" required min={inputDate(0)} defaultValue={inputDate(7)} className={inputClass} />
        </Field>
        <Field label="Return date">
          <input name="pickup" type="date" required min={inputDate(0)} defaultValue={inputDate(10)} className={inputClass} />
        </Field>
        <fieldset className="sm:col-span-2">
          <legend className="mb-1.5 text-xs font-semibold text-ink/70">Items (rate for the whole hire)</legend>
          <div className="space-y-2">
            {lines.map((l, i) => (
              <div key={i} className="grid grid-cols-[1fr_4.5rem_6.5rem_auto] gap-2">
                <input aria-label="Item" value={l.item} onChange={(e) => setLine(i, { item: e.target.value })} placeholder="e.g. Brass lanterns" className={inputClass} />
                <input aria-label="Quantity" type="number" min={1} value={l.qty} onChange={(e) => setLine(i, { qty: Number(e.target.value) })} className={inputClass} />
                <input aria-label="Rate (₹)" type="number" min={0} step={50} value={l.rate} onChange={(e) => setLine(i, { rate: Number(e.target.value) })} className={inputClass} />
                <button type="button" aria-label="Remove item" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className="grid size-11 place-items-center rounded-xl text-muted hover:bg-canvas hover:text-rose-600 disabled:opacity-40">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <Button size="sm" variant="ghost" onClick={() => setLines((ls) => [...ls, { item: '', qty: 1, rate: 0 }])}>
              <Plus className="size-4" /> Add item
            </Button>
            <span className="text-sm font-semibold">Total {inr(rentalTotal(lines))}</span>
          </div>
        </fieldset>
      </form>
    </Modal>
  )
}
