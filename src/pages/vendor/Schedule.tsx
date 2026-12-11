import { CalendarDays, ClipboardList, MapPin, Phone } from 'lucide-react'
import { bookedFunctions } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/ui/misc'
import { addHours, daysUntil, fmtDay, fmtTime, fmtWeekday, relDays } from '../../lib/format'
import { useVendorPortal } from './useVendorPortal'

/** How long before a function the vendor's crew can start setting up. */
export const LOAD_IN_HOURS = 4

export default function VendorSchedule() {
  const { db, bookings, eventOf } = useVendorPortal()
  const jobs = bookings
    .filter((b) => b.status === 'Confirmed' && daysUntil(eventOf(b.eventId).end) >= 0)
    .map((b) => ({ b, ev: eventOf(b.eventId) }))
    .toSorted((x, y) => x.ev.start.localeCompare(y.ev.start))

  return (
    <>
      <PageHeader title="Schedule" subtitle="Your confirmed events, timings and what each venue expects" />
      {jobs.length === 0 ? (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={CalendarDays} title="Nothing scheduled">
            Accepted bookings show up here with their timings.
          </EmptyState>
        </div>
      ) : (
        <div className="space-y-5">
          {jobs.map(({ b, ev }) => {
            const planner = db.staff.find((s) => s.id === ev.ownerId)
            const rules = db.venues.find((v) => v.id === ev.venueId)?.rules ?? []
            const live = daysUntil(ev.start) <= 0
            return (
              <article key={b.id} className="rounded-3xl bg-white p-5 sm:p-6">
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold">{ev.name}</h2>
                      <Badge tone={live ? 'solid' : 'sky'}>{live ? 'On now' : relDays(ev.start)}</Badge>
                    </div>
                    <p className="flex items-center gap-1 text-sm text-muted">
                      <MapPin className="size-3.5 shrink-0" /> {ev.venue}, {ev.city}
                    </p>
                  </div>
                  {planner && (
                    <a href={`tel:${planner.phone.replaceAll(' ', '')}`} className="flex items-center gap-2 rounded-xl bg-panel px-3 py-2 text-sm hover:bg-canvas">
                      <Phone className="size-4 text-brand-600" />
                      <span>
                        <span className="block font-semibold">{planner.name}</span>
                        <span className="block text-xs text-muted">{planner.phone}</span>
                      </span>
                    </a>
                  )}
                </header>

                <p className="mt-4 flex items-start gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm">
                  <ClipboardList className="mt-0.5 size-4 shrink-0 text-brand-700" />
                  <span>
                    <span className="font-semibold">Your brief:</span> {b.service}. Theme: {ev.theme}.
                  </span>
                </p>

                <div className="scroll-thin -mx-5 mt-4 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
                  <table className="w-full min-w-[36rem] text-left text-sm">
                    <thead>
                      <tr className="border-b border-line text-xs text-muted">
                        <th className="py-2 font-semibold">Day</th>
                        <th className="py-2 font-semibold">Function</th>
                        <th className="py-2 font-semibold">Area</th>
                        <th className="py-2 text-right font-semibold">Guests</th>
                        <th className="py-2 text-right font-semibold">Load-in from</th>
                        <th className="py-2 text-right font-semibold">Starts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {bookedFunctions(ev, b.service).map((f) => (
                        <tr key={f.name} className={daysUntil(f.date) < 0 ? 'text-muted' : undefined}>
                          <td className="py-2.5 pr-3 whitespace-nowrap">
                            {fmtWeekday(f.date)}, {fmtDay(f.date)}
                          </td>
                          <td className="py-2.5 pr-3 font-semibold">{f.name}</td>
                          <td className="py-2.5 pr-3">{f.area}</td>
                          <td className="py-2.5 text-right tabular-nums">{f.guests}</td>
                          <td className="py-2.5 text-right tabular-nums">{fmtTime(addHours(f.date, -LOAD_IN_HOURS))}</td>
                          <td className="py-2.5 text-right font-semibold tabular-nums">{fmtTime(f.date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {rules.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">Venue rules</p>
                    <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
                      {rules.map((r) => (
                        <li key={r} className="flex gap-2">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand-400" />
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
