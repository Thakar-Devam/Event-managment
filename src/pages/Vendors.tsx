import { BadgeCheck, Ban, Bell, Clock, FileText, HandCoins, Phone, Plus, Star, Store } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { addVendor, nextId, shortlistVendor } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Field, inputClass, SearchInput } from '../components/ui/form'
import { Modal } from '../components/ui/Modal'
import { EmptyState, MiniStat, ProgressBar, SelectPill, Stars } from '../components/ui/misc'
import { bookingTone } from '../components/ui/tones'
import { VENDOR_CATEGORIES, type Booking, type Vendor } from '../data'
import { fmtDate, fyLabel, inputDate, inr, inrCompact, num, plural } from '../lib/format'
import { useDemo } from '../store'

const ALL = 'All categories'
const ALL_CITIES = 'All cities'
const paidOf = (b: Booking) => b.payouts.reduce((s, p) => s + p.amount, 0)

export default function Vendors() {
  const { db } = useDemo()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState(ALL)
  const [city, setCity] = useState(ALL_CITIES)
  const [adding, setAdding] = useState(false)
  const open = db.vendors.find((v) => v.id === params.get('open'))
  const close = () => params.has('open') && setParams({}, { replace: true })

  const term = q.trim().toLowerCase()
  const list = db.vendors
    .filter((v) => (cat === ALL || v.category === cat) && (city === ALL_CITIES || v.city === city) && (!term || [v.name, v.contact, v.category, v.city].some((x) => x.toLowerCase().includes(term))))
    .toSorted((a, b) => b.rating - a.rating)
  const rated = db.vendors.filter((v) => v.reviews > 0)
  const payable = db.bookings.filter((b) => b.status === 'Confirmed').reduce((s, b) => s + b.amount - paidOf(b), 0)

  return (
    <>
      <PageHeader title="Vendors" />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Store} label={`Vendors in ${new Set(db.vendors.map((v) => v.category)).size} categories`} value={db.vendors.length} />
        <MiniStat icon={Star} label="Average rating" value={(rated.reduce((s, v) => s + v.rating, 0) / Math.max(1, rated.length)).toFixed(1)} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={Clock} label="Booking requests open" value={db.bookings.filter((b) => b.status === 'Requested').length} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={HandCoins} label="Payouts still due" value={inrCompact(payable)} tone="bg-emerald-100 text-emerald-700" />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search name, contact, city…" className="w-full sm:w-72" />
        <SelectPill label="Category" value={cat} onChange={setCat} options={[ALL, ...VENDOR_CATEGORIES]} />
        <SelectPill label="City" value={city} onChange={setCity} options={[ALL_CITIES, ...new Set(db.vendors.map((v) => v.city).toSorted())]} />
        <Button className="ml-auto" onClick={() => setAdding(true)}>
          <Plus className="size-4" /> Add vendor
        </Button>
      </div>

      {list.length === 0 ? (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={Store} title="No vendors match">
            Try another category, city or search.
          </EmptyState>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((v) => {
            const withUs = db.bookings.filter((b) => b.vendorId === v.id && b.status === 'Confirmed').length
            return (
              <button key={v.id} onClick={() => setParams({ open: v.id })} className="flex min-w-0 flex-col rounded-3xl bg-white p-5 text-left transition hover:-translate-y-0.5 hover:shadow-pop">
                <div className="flex w-full items-start gap-3">
                  <Avatar name={v.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{v.name}</p>
                    <p className="truncate text-xs text-muted">
                      {v.category} · {v.city}
                    </p>
                  </div>
                </div>
                <p className="mt-4 flex items-center gap-2 text-sm">
                  <Stars value={v.rating} className="size-3.5" />
                  <span className="font-semibold">{v.rating || 'New'}</span>
                  <span className="text-muted">({num(v.reviews)})</span>
                </p>
                <p className="mt-1 truncate text-sm text-muted">{v.rate}</p>
                <dl className="mt-4 grid w-full grid-cols-3 gap-2 border-t border-line pt-4 text-center">
                  {(
                    [
                      ['On time', `${v.onTime}%`],
                      ['Events', num(v.events)],
                      ['With us', withUs],
                    ] as const
                  ).map(([k, val]) => (
                    <div key={k}>
                      <dt className="text-xs text-muted">{k}</dt>
                      <dd className="font-bold">{val}</dd>
                    </div>
                  ))}
                </dl>
              </button>
            )
          })}
        </div>
      )}

      <Modal open={!!open} onClose={close} side="right" title={open?.name}>
        {open && <VendorProfile v={open} />}
      </Modal>
      <AddVendorModal open={adding} onClose={() => setAdding(false)} onAdded={(id) => setParams({ open: id })} />
    </>
  )
}

function VendorProfile({ v }: { v: Vendor }) {
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const bookings = db.bookings.filter((b) => b.vendorId === v.id).toSorted((a, b) => b.at.localeCompare(a.at))
  const confirmed = bookings.filter((b) => b.status === 'Confirmed')
  const paid = confirmed.reduce((s, b) => s + paidOf(b), 0)
  const due = confirmed.reduce((s, b) => s + b.amount, 0) - paid
  const events = db.events.filter((e) => e.stage !== 'Completed')
  const today = inputDate(0)
  const blocked = (v.blocked ?? []).filter((b) => b.day >= today)
  const docs: [string, boolean][] = [
    ['GST registration certificate', true],
    ['PAN card', true],
    [`Rate agreement ${fyLabel()}`, v.events >= 50],
    ['Cancelled cheque (bank details)', true],
  ]

  const shortlist = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const eventId = String(f.get('event'))
    update((d) => shortlistVendor(d, { eventId, vendorId: v.id, service: String(f.get('service')).trim(), amount: Number(f.get('amount')) }))
    toast.success(`${v.name} shortlisted`, { description: db.events.find((x) => x.id === eventId)?.name, action: { label: 'Open event', onClick: () => navigate(`/events/${eventId}/vendors`) } })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar name={v.name} size="lg" />
        <div className="min-w-0">
          <Badge tone="brand">{v.category}</Badge>
          <p className="mt-1 text-sm text-muted">
            {v.contact} · {v.city}
          </p>
          <a href={`tel:${v.phone.replace(/\s/g, '')}`} className="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:underline">
            <Phone className="size-3.5" /> {v.phone}
          </a>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-panel p-3">
          <p className="text-xs text-muted">Rating</p>
          <p className="font-bold">{v.rating || 'New'}</p>
          <p className="text-[11px] text-muted">{plural(v.reviews, 'review')}</p>
        </div>
        <div className="rounded-2xl bg-panel p-3">
          <p className="text-xs text-muted">On time</p>
          <p className="font-bold">{v.onTime}%</p>
          <ProgressBar value={v.onTime} className="mt-1.5" barClassName="bg-emerald-500" />
        </div>
        <div className="rounded-2xl bg-panel p-3">
          <p className="text-xs text-muted">Events done</p>
          <p className="font-bold">{num(v.events)}</p>
        </div>
      </div>

      <section>
        <h3 className="text-sm font-bold">Rate card</h3>
        <p className="mt-1 text-sm">{v.rate}</p>
      </section>

      {blocked.length > 0 && (
        <section>
          <h3 className="text-sm font-bold">Unavailable days</h3>
          <p className="text-xs text-muted">Marked by the vendor in their portal</p>
          <ul className="mt-2 divide-y divide-line rounded-2xl ring-1 ring-line">
            {blocked.map((b) => (
              <li key={b.day} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                <Ban className="size-4 shrink-0 text-rose-600" />
                <span className="font-semibold whitespace-nowrap">{fmtDate(`${b.day}T12:00`)}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{b.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h3 className="text-sm font-bold">Documents</h3>
        <ul className="mt-2 divide-y divide-line rounded-2xl ring-1 ring-line">
          {docs.map(([name, ok]) => (
            <li key={name} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <FileText className="size-4 shrink-0 text-muted" />
              <span className="min-w-0 flex-1">{name}</span>
              {ok ? (
                <Badge tone="green">
                  <BadgeCheck className="size-3" /> Verified
                </Badge>
              ) : (
                <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => toast.success(`Reminder sent to ${v.contact}`, { description: `Upload the ${name.toLowerCase()} in the vendor portal.` })}>
                  <Bell className="size-3.5" /> Request
                </Button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-sm font-bold">Bookings with us</h3>
          {confirmed.length > 0 && (
            <p className="text-xs text-muted">
              {inrCompact(paid)} paid · {inrCompact(due)} due
            </p>
          )}
        </div>
        {bookings.length === 0 ? (
          <p className="mt-1 text-sm text-muted">Not booked yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {bookings.map((b) => {
              const ev = db.events.find((e) => e.id === b.eventId)
              return (
                <li key={b.id}>
                  <Link to={`/events/${b.eventId}/vendors`} className="flex items-center gap-3 rounded-2xl bg-panel px-4 py-3 hover:bg-brand-50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{ev?.name}</p>
                      <p className="truncate text-xs text-muted">
                        {b.service} · {inr(b.amount)}
                      </p>
                    </div>
                    <Badge tone={bookingTone[b.status]}>{b.status}</Badge>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <section className="rounded-2xl bg-brand-50 p-4">
        <h3 className="text-sm font-bold">Shortlist for an event</h3>
        <form onSubmit={shortlist} className="mt-3 grid grid-cols-1 gap-2">
          <select name="event" aria-label="Event" required className={inputClass}>
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input name="service" aria-label="Service" required defaultValue={`${v.category}, all functions`} className={inputClass} />
            <input name="amount" aria-label="Quoted amount (₹)" type="number" required min={1000} step={1000} defaultValue={100000} className={inputClass} />
          </div>
          <Button type="submit">
            <Plus className="size-4" /> Add to shortlist
          </Button>
        </form>
      </section>
    </div>
  )
}

function AddVendorModal({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: (id: string) => void }) {
  const { db, update } = useDemo()
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const s = (k: string) => String(f.get(k) ?? '').trim()
    const id = nextId('vd', db.vendors)
    update((d) => addVendor(d, { name: s('name'), category: s('category') as Vendor['category'], city: s('city'), contact: s('contact'), phone: s('phone'), rate: s('rate'), rentalSupplier: f.get('rental') === 'on' }))
    toast.success(`${s('name')} added to the directory`, { description: 'They get a vendor portal login by SMS (demo).' })
    form.reset()
    onClose()
    onAdded(id)
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a vendor"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-vendor-dir">
            <Plus className="size-4" /> Add vendor
          </Button>
        </>
      }
    >
      <form id="add-vendor-dir" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Business name" className="sm:col-span-2">
          <input name="name" required minLength={3} placeholder="e.g. Marwar Lights & Tent" className={inputClass} />
        </Field>
        <Field label="Category">
          <select name="category" defaultValue="Decor" className={inputClass}>
            {VENDOR_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="City">
          <input name="city" required placeholder="e.g. Jodhpur" className={inputClass} />
        </Field>
        <Field label="Contact person">
          <input name="contact" required placeholder="e.g. Mahesh Bhati" className={inputClass} />
        </Field>
        <Field label="Phone">
          <input name="phone" type="tel" required pattern="\+?[0-9 ]{10,15}" placeholder="+91 94140 xxxxx" className={inputClass} />
        </Field>
        <Field label="Rate card" hint="As the vendor quotes it, e.g. “₹1,200 / plate”" className="sm:col-span-2">
          <input name="rate" required placeholder="e.g. From ₹2,00,000 / event" className={inputClass} />
        </Field>
        <label className="flex items-center gap-2.5 text-sm sm:col-span-2">
          <input name="rental" type="checkbox" className="size-4 accent-brand-600" /> Also rents out furniture, props or lights
        </label>
      </form>
    </Modal>
  )
}
