import { CalendarCheck, Check, Inbox, IndianRupee, MapPin, Phone, Wallet, X } from 'lucide-react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { notify, respondToBooking } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState, MiniStat, ProgressBar, Stars } from '../../components/ui/misc'
import type { Booking } from '../../data'
import { daysUntil, fmtDate, fmtDay, fyLabel, inr, inrCompact, relTime } from '../../lib/format'
import { useDemo } from '../../store'
import { useVendorPortal } from './useVendorPortal'

export default function VendorRequests() {
  const { db, vendor, bookings, eventOf, paidOn } = useVendorPortal()
  const requests = bookings.filter((b) => b.status === 'Requested').toSorted((a, b) => b.at.localeCompare(a.at))
  const confirmed = bookings.filter((b) => b.status === 'Confirmed').toSorted((a, b) => eventOf(a.eventId).start.localeCompare(eventOf(b.eventId).start))
  const upcoming = confirmed.filter((b) => daysUntil(eventOf(b.eventId).end) >= 0)
  const past = confirmed.filter((b) => daysUntil(eventOf(b.eventId).end) < 0).toReversed()
  const fy = fyLabel()
  const received = confirmed.flatMap((b) => b.payouts).filter((p) => fyLabel(new Date(p.date)) === fy)

  return (
    <>
      <PageHeader title="Booking requests" subtitle={`${vendor.name} · bookings from ${db.company.short}`} />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Inbox} label="New requests" value={requests.length} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={CalendarCheck} label="Upcoming events" value={upcoming.length} />
        <MiniStat icon={Wallet} label={`Received in ${fy}`} value={inrCompact(received.reduce((s, p) => s + p.amount, 0))} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={IndianRupee} label="Still to be paid" value={inrCompact(confirmed.reduce((s, b) => s + b.amount - paidOn(b), 0))} tone="bg-sky-100 text-sky-700" />
      </div>

      <h2 className="mb-3 text-lg font-bold">New requests</h2>
      {requests.length === 0 ? (
        <div className="mb-8 rounded-3xl bg-white">
          <EmptyState icon={Inbox} title="No new requests">
            New booking requests from {db.company.short} appear here.
          </EmptyState>
        </div>
      ) : (
        <div className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-2">
          {requests.map((b) => (
            <RequestCard key={b.id} booking={b} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Confirmed and coming up" subtitle="Requirements and timings are under Schedule">
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted">Nothing confirmed yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {upcoming.map((b) => {
                const ev = eventOf(b.eventId)
                return (
                  <li key={b.id} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="min-w-0 flex-1 basis-40">
                      <Link to="/vendor/schedule" className="block truncate text-sm font-semibold hover:text-brand-700">
                        {ev.name}
                      </Link>
                      <p className="truncate text-xs text-muted">
                        {b.service} · {fmtDay(ev.start)}, {ev.city}
                      </p>
                    </div>
                    <div className="w-32 text-right">
                      <p className="text-sm font-bold tabular-nums">{inr(b.amount)}</p>
                      <ProgressBar value={(paidOn(b) / b.amount) * 100} className="mt-1" barClassName="bg-emerald-500" />
                      <p className="mt-0.5 text-[11px] text-muted">{inrCompact(paidOn(b))} received</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
        <Card title="Past events" subtitle="Ratings from the event company after each event">
          <ul className="divide-y divide-line">
            {past.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{eventOf(b.eventId).name}</p>
                  <p className="text-xs text-muted">{fmtDate(eventOf(b.eventId).start)}</p>
                </div>
                {b.rating ? <Stars value={b.rating} /> : <span className="text-xs text-muted">Not rated yet</span>}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

function RequestCard({ booking: b }: { booking: Booking }) {
  const { update } = useDemo()
  const { db, vendor, eventOf } = useVendorPortal()
  const ev = eventOf(b.eventId)
  const planner = db.staff.find((s) => s.id === ev.ownerId)
  const respond = (accept: boolean) => {
    update((d) => {
      respondToBooking(d, b.id, accept)
      notify(d, { role: 'staff', kind: 'booking', title: `${vendor.name} ${accept ? 'accepted' : 'declined'} ${b.service} for ${ev.name}`, link: `/events/${ev.id}/vendors` })
    })
    toast.success(accept ? 'Booking accepted' : 'Booking declined', {
      description: accept ? `${ev.name} is on your schedule now. The 40% advance follows from the accounts team.` : `We’ve let ${planner?.name ?? 'the planner'} know.`,
    })
  }
  return (
    <article className="flex flex-col rounded-3xl bg-white p-5 sm:p-6">
      <div className="flex gap-4">
        <img src={ev.cover} alt="" className="size-20 shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="amber">New request</Badge>
            <span className="text-xs text-muted">{relTime(b.at)}</span>
          </div>
          <h3 className="mt-1 font-bold">{ev.name}</h3>
          <p className="flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">
              {ev.venue}, {ev.city}
            </span>
          </p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-panel p-4 text-sm">
        <div className="col-span-2">
          <dt className="text-xs text-muted">What they need</dt>
          <dd className="font-semibold">{b.service}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Offer (before GST)</dt>
          <dd className="font-bold tabular-nums">{inr(b.amount)}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Dates</dt>
          <dd className="font-semibold">
            {fmtDay(ev.start)} – {fmtDay(ev.end)}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="text-xs text-muted">Functions</dt>
          <dd className="mt-1 flex flex-wrap gap-1.5">
            {ev.subEvents.map((f) => (
              <span key={f.name} className="rounded-full bg-white px-2.5 py-1 text-xs font-medium">
                {f.name} · {f.guests} guests
              </span>
            ))}
          </dd>
        </div>
      </dl>
      {planner && (
        <p className="mt-3 flex items-center gap-2 text-sm text-muted">
          <Phone className="size-4 shrink-0" /> {planner.name}, {planner.role}:{' '}
          <a href={`tel:${planner.phone.replaceAll(' ', '')}`} className="font-semibold whitespace-nowrap text-brand-700 hover:underline">
            {planner.phone}
          </a>
        </p>
      )}
      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button variant="secondary" onClick={() => respond(false)}>
          <X className="size-4" /> Decline
        </Button>
        <Button onClick={() => respond(true)}>
          <Check className="size-4" /> Accept booking
        </Button>
      </div>
    </article>
  )
}
