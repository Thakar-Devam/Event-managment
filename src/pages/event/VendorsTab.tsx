import { CheckCircle2, Clock, Columns3, Lock, Plus, Send, Star, Store, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { canBook, removeBooking, requestBooking, respondToBooking, shortlistVendor } from '../../actions'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, inputClass } from '../../components/ui/form'
import { Modal } from '../../components/ui/Modal'
import { EmptyState, MiniStat } from '../../components/ui/misc'
import { bookingTone } from '../../components/ui/tones'
import { VENDOR_CATEGORIES, type Booking, type EventItem, type Vendor } from '../../data'
import { cn } from '../../lib/cn'
import { inr, inrCompact, plural, relTime } from '../../lib/format'
import { useDemo } from '../../store'

export default function VendorsTab({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const [adding, setAdding] = useState(false)
  const [comparing, setComparing] = useState<Booking[]>()
  const open = canBook(db, ev.id)
  const bookings = db.bookings.filter((b) => b.eventId === ev.id)
  const vendorOf = (b: Booking) => db.vendors.find((v) => v.id === b.vendorId)
  const groups = VENDOR_CATEGORIES.map((cat) => ({ cat, items: bookings.filter((b) => vendorOf(b)?.category === cat) })).filter((g) => g.items.length)
  const count = (s: Booking['status']) => bookings.filter((b) => b.status === s).length
  const committed = bookings.filter((b) => b.status === 'Confirmed').reduce((s, b) => s + b.amount, 0)

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={CheckCircle2} label="Confirmed" value={count('Confirmed')} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={Clock} label="Waiting for the vendor" value={count('Requested')} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={Star} label="Shortlisted options" value={count('Shortlisted')} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={Store} label="Committed to vendors" value={inrCompact(committed)} />
      </div>

      {!open && (
        <p className="flex items-start gap-3 rounded-3xl bg-amber-50 p-4 text-sm text-amber-900">
          <Lock className="mt-0.5 size-4 shrink-0" />
          Shortlist and compare vendors now. Booking requests unlock once the client approves the quote and pays the advance.
        </p>
      )}

      <Card
        title="Vendor bookings"
        subtitle="Amounts are vendor prices before GST. Requests reach the vendor in the vendor portal."
        action={
          <Button size="sm" onClick={() => setAdding(true)}>
            <Plus className="size-4" /> Add vendor
          </Button>
        }
      >
        {groups.length === 0 ? (
          <EmptyState icon={Store} title="No vendors yet" action={<Button onClick={() => setAdding(true)}>Shortlist a vendor</Button>}>
            Shortlist two or three options per category, compare them, then send a booking request.
          </EmptyState>
        ) : (
          <div className="space-y-6">
            {groups.map(({ cat, items }) => {
              const options = items.filter((b) => b.status === 'Shortlisted')
              return (
                <section key={cat}>
                  <header className="mb-2 flex items-center justify-between gap-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted">{cat}</h3>
                    {options.length > 1 && (
                      <Button size="sm" variant="ghost" onClick={() => setComparing(options)}>
                        <Columns3 className="size-4" /> Compare {options.length} options
                      </Button>
                    )}
                  </header>
                  <ul className="divide-y divide-line rounded-2xl ring-1 ring-line">
                    {items.map((b) => (
                      <BookingRow key={b.id} booking={b} vendor={vendorOf(b)} gateOpen={open} />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        )}
      </Card>

      <AddVendorModal ev={ev} open={adding} onClose={() => setAdding(false)} />
      <CompareModal options={comparing} gateOpen={open} onClose={() => setComparing(undefined)} />
    </div>
  )
}

function BookingRow({ booking: b, vendor: v, gateOpen }: { booking: Booking; vendor?: Vendor; gateOpen: boolean }) {
  const { update } = useDemo()
  const paid = b.payouts.reduce((s, p) => s + p.amount, 0)
  const request = () => {
    update((d) => requestBooking(d, b.id))
    toast.success(`Booking request sent to ${v?.name}`, { description: 'They can accept it in the vendor portal.' })
  }
  const answer = (accept: boolean) => {
    update((d) => respondToBooking(d, b.id, accept))
    toast(accept ? `${v?.name} confirmed` : `${v?.name} declined`, { description: b.service })
  }
  return (
    <li className={cn('flex flex-wrap items-center gap-3 px-4 py-3', b.status === 'Declined' && 'opacity-60')}>
      <Avatar name={v?.name ?? '?'} size="sm" />
      <div className="min-w-0 flex-1 basis-48">
        <Link to={`/vendors?open=${b.vendorId}`} className="block truncate text-sm font-semibold hover:text-brand-700">
          {v?.name}
        </Link>
        <p className="truncate text-xs text-muted">
          {b.service} · ★ {v?.rating || 'New'} · {relTime(b.at)}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold tabular-nums">{inr(b.amount)}</p>
        {b.status === 'Confirmed' && <p className="text-xs text-muted">{paid ? `${inrCompact(paid)} paid` : 'Nothing paid yet'}</p>}
      </div>
      <Badge tone={bookingTone[b.status]}>{b.status}</Badge>
      <div className="flex w-full justify-end gap-2 sm:w-auto">
        {b.status === 'Shortlisted' && (
          <>
            <Button size="sm" variant="ghost" aria-label={`Remove ${v?.name}`} onClick={() => update((d) => removeBooking(d, b.id))}>
              <Trash2 className="size-4" />
            </Button>
            <Button size="sm" variant="secondary" disabled={!gateOpen} onClick={request} title={gateOpen ? undefined : 'Unlocks after quote approval and advance'}>
              {gateOpen ? <Send className="size-4" /> : <Lock className="size-4" />} Send request
            </Button>
          </>
        )}
        {b.status === 'Requested' && (
          <>
            <Button size="sm" variant="ghost" onClick={() => answer(false)}>
              <X className="size-4" /> Mark declined
            </Button>
            <Button size="sm" variant="secondary" onClick={() => answer(true)}>
              <CheckCircle2 className="size-4" /> Mark confirmed
            </Button>
          </>
        )}
      </div>
    </li>
  )
}

/** Shortlisted options in one category side by side; choosing one sends its booking request. */
function CompareModal({ options, gateOpen, onClose }: { options?: Booking[]; gateOpen: boolean; onClose: () => void }) {
  const { db, update } = useDemo()
  const cheapest = Math.min(...(options ?? []).map((o) => o.amount))
  const best = Math.max(...(options ?? []).map((o) => db.vendors.find((v) => v.id === o.vendorId)?.rating ?? 0))
  const choose = (b: Booking) => {
    update((d) => requestBooking(d, b.id))
    toast.success(`Booking request sent to ${db.vendors.find((v) => v.id === b.vendorId)?.name}`, { description: 'The other options stay on the shortlist.' })
    onClose()
  }
  return (
    <Modal open={!!options} onClose={onClose} title="Compare shortlisted vendors" size="xl">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {options?.map((b) => {
          const v = db.vendors.find((x) => x.id === b.vendorId)
          if (!v) return null
          const past = db.bookings.filter((x) => x.vendorId === v.id && x.status === 'Confirmed').length
          const facts: [string, string, boolean?][] = [
            ['Quote for this event', inr(b.amount), b.amount === cheapest],
            ['Rating', `★ ${v.rating || '–'} (${plural(v.reviews, 'review')})`, v.rating === best],
            ['On time', `${v.onTime}%`],
            ['Events done', String(v.events)],
            ['Booked by us', plural(past, 'time')],
            ['Rate card', v.rate],
            ['Based in', v.city],
          ]
          return (
            <section key={b.id} className="flex flex-col rounded-3xl bg-panel p-5">
              <div className="flex items-center gap-3">
                <Avatar name={v.name} />
                <div className="min-w-0">
                  <p className="font-bold">{v.name}</p>
                  <p className="text-xs text-muted">{b.service}</p>
                </div>
              </div>
              <dl className="mt-4 flex-1 space-y-2 text-sm">
                {facts.map(([k, val, top]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <dt className="text-muted">{k}</dt>
                    <dd className={cn('text-right font-medium', top && 'text-emerald-700')}>
                      {val}
                      {top && options.length > 1 && <span className="ml-1 text-[10px] font-bold uppercase">best</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <Button className="mt-5" disabled={!gateOpen} onClick={() => choose(b)}>
                {gateOpen ? <Send className="size-4" /> : <Lock className="size-4" />} Book this vendor
              </Button>
            </section>
          )
        })}
      </div>
      {!gateOpen && <p className="mt-4 text-sm text-muted">Booking unlocks once the quote is approved and the advance is paid.</p>}
    </Modal>
  )
}

function AddVendorModal({ ev, open, onClose }: { ev: EventItem; open: boolean; onClose: () => void }) {
  const { db, update } = useDemo()
  const [cat, setCat] = useState<Vendor['category']>('Decor')
  // vendors in the event's city first
  const options = db.vendors.filter((v) => v.category === cat).toSorted((a, b) => Number(b.city === ev.city) - Number(a.city === ev.city) || b.rating - a.rating)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const vendorId = String(f.get('vendor'))
    const service = String(f.get('service')).trim()
    update((d) => shortlistVendor(d, { eventId: ev.id, vendorId, service, amount: Number(f.get('amount')) }))
    toast.success(`${db.vendors.find((v) => v.id === vendorId)?.name} shortlisted`, { description: service })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Shortlist a vendor"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-vendor">
            <Plus className="size-4" /> Add to shortlist
          </Button>
        </>
      }
    >
      <form id="add-vendor" onSubmit={submit} className="grid grid-cols-1 gap-4">
        <Field label="Category">
          <select value={cat} onChange={(e) => setCat(e.target.value as Vendor['category'])} className={inputClass}>
            {VENDOR_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Vendor" hint={`Vendors in ${ev.city} are listed first.`}>
          <select name="vendor" key={cat} required className={inputClass}>
            {options.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}, {v.city} · ★ {v.rating || 'New'} · {v.rate}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Service">
          <input name="service" key={cat} required defaultValue={`${cat}, all functions`} className={inputClass} />
        </Field>
        <Field label="Quoted amount (₹, before GST)">
          <input name="amount" type="number" required min={1000} step={1000} defaultValue={100000} className={inputClass} />
        </Field>
      </form>
    </Modal>
  )
}
