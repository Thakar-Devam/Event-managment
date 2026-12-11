import { CalendarPlus, Check, MapPinned } from 'lucide-react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import { completeSiteVisit, scheduleSiteVisit } from '../../actions'
import type { SiteVisit, Venue } from '../../data'
import { cn } from '../../lib/cn'
import { dayKey, fmtDate, fmtTime, fmtWeekday, inputDate, relDays } from '../../lib/format'
import { useDemo } from '../../store'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { inputClass } from '../ui/form'

/** Day-by-day availability of a venue: our events, other companies' bookings, free days. */
export function AvailabilityStrip({ venue, from, days, highlight = [] }: { venue: Venue; from: number; days: number; highlight?: string[] }) {
  const { db } = useDemo()
  const ours = db.events.filter((e) => e.venueId === venue.id)
  const cells = Array.from({ length: days }, (_, i) => {
    const key = inputDate(from + i)
    const ev = ours.find((e) => dayKey(e.start) <= key && key <= dayKey(e.end))
    return { key, ev, busy: venue.busy.includes(key) }
  })
  return (
    <div>
      <ol className="grid grid-cols-7 gap-1.5">
        {cells.map(({ key, ev, busy }) => (
          <li
            key={key}
            title={`${fmtDate(`${key}T00:00`)}: ${ev ? ev.name : busy ? 'booked by another party' : 'free'}`}
            className={cn(
              'rounded-xl px-1 py-1.5 text-center',
              ev ? 'bg-brand-600 text-white' : busy ? 'bg-ink/10 text-ink/50 line-through' : 'bg-emerald-50 text-emerald-800',
              highlight.includes(key) && 'ring-2 ring-amber-400 ring-offset-1',
            )}
          >
            <span className="block text-[10px] uppercase opacity-70">{fmtWeekday(`${key}T00:00`)}</span>
            <span className="block text-sm font-bold">{Number(key.slice(8))}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-brand-600" /> Our event
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-ink/15" /> Booked by others
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-emerald-200" /> Free
        </span>
        {highlight.length > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm ring-2 ring-amber-400" /> Event days
          </span>
        )}
      </p>
    </div>
  )
}

/** Site visits with their notes; upcoming ones can be marked done. */
export function SiteVisitList({ visits, show }: { visits: SiteVisit[]; show: 'venue' | 'event' }) {
  const { db, update } = useDemo()
  if (!visits.length) return <p className="py-3 text-sm text-muted">No site visits yet.</p>
  return (
    <ul className="space-y-3">
      {visits
        // open visits soonest first, then finished ones newest first
        .toSorted((a, b) => Number(a.done) - Number(b.done) || (a.done ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
        .map((v) => {
          const by = db.staff.find((s) => s.id === v.by)
          const label = show === 'venue' ? db.venues.find((x) => x.id === v.venueId)?.name : db.events.find((e) => e.id === v.eventId)?.name
          return (
            <li key={v.id} className="rounded-2xl bg-panel p-4">
              <div className="flex flex-wrap items-center gap-2">
                <MapPinned className="size-4 text-brand-600" />
                <p className="min-w-0 flex-1 text-sm font-semibold">{label}</p>
                {v.done ? <Badge tone="green">Done</Badge> : <Badge tone="sky">{relDays(v.date)}</Badge>}
              </div>
              <p className="mt-1 text-xs text-muted">
                {fmtDate(v.date)}, {fmtTime(v.date)} · {by?.name}
              </p>
              {v.note && <p className="mt-2 text-sm text-ink/80">{v.note}</p>}
              {!v.done && (
                <Button
                  size="sm"
                  variant="secondary"
                  className="mt-3"
                  onClick={() => {
                    update((d) => completeSiteVisit(d, v.id, ''))
                    toast.success('Site visit marked done')
                  }}
                >
                  <Check className="size-4" /> Mark done
                </Button>
              )}
            </li>
          )
        })}
    </ul>
  )
}

/** Book a site visit; pass venueId or eventId and the form asks for the other. */
export function ScheduleVisitForm({ venueId, eventId }: { venueId?: string; eventId?: string }) {
  const { db, update } = useDemo()
  const events = db.events.filter((e) => e.stage !== 'Completed')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const visit = {
      venueId: venueId ?? String(f.get('venue')),
      eventId: eventId ?? String(f.get('event')),
      date: new Date(`${f.get('date')}T11:00`).toISOString(),
      by: db.company.currentStaffId,
      note: String(f.get('note')).trim(),
    }
    update((d) => scheduleSiteVisit(d, visit))
    toast.success('Site visit scheduled', { description: `${fmtDate(visit.date)} at 11:00 am. The venue manager has been informed.` })
    form.reset()
  }
  return (
    <form onSubmit={submit} className="mt-4 grid grid-cols-1 gap-2 border-t border-line pt-4 sm:grid-cols-2">
      {!eventId && (
        <select name="event" aria-label="Event" required className={cn(inputClass, 'sm:col-span-2')}>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      )}
      {!venueId && (
        <select name="venue" aria-label="Venue" required className={cn(inputClass, 'sm:col-span-2')}>
          {db.venues.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}, {v.city}
            </option>
          ))}
        </select>
      )}
      <input name="date" type="date" aria-label="Visit date" required min={inputDate(0)} defaultValue={inputDate(3)} className={inputClass} />
      <input name="note" aria-label="What to check" placeholder="What to check" className={inputClass} />
      <Button type="submit" variant="secondary" className="sm:col-span-2">
        <CalendarPlus className="size-4" /> Schedule site visit
      </Button>
    </form>
  )
}
