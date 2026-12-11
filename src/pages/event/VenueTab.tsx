import { BedDouble, Check, CircleHelp, IndianRupee, Landmark, Repeat, Star, Users, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { chooseVenue, eventDays } from '../../actions'
import { AvailabilityStrip, ScheduleVisitForm, SiteVisitList } from '../../components/shared/VenueBits'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import type { EventItem, Venue } from '../../data'
import { cn } from '../../lib/cn'
import { daysUntil, fmtDay, fmtTime, inputDate, inr, inrCompact, num } from '../../lib/format'
import { useDemo } from '../../store'

export default function VenueTab({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const venue = db.venues.find((v) => v.id === ev.venueId)
  const [changing, setChanging] = useState(false)
  if (!venue || changing) return <VenueOptions ev={ev} onDone={() => setChanging(false)} canCancel={!!venue} />

  const days = eventDays(ev)
  const start = daysUntil(ev.start)
  const eventKeys = Array.from({ length: days }, (_, i) => inputDate(start + i))
  const fits = ev.guests <= venue.capacity
  const facts: [LucideIcon, string, string][] = [
    [Users, 'Capacity', `${num(venue.capacity)} guests`],
    [BedDouble, 'Rooms', venue.rooms ? `${venue.rooms} rooms` : 'No stay'],
    [IndianRupee, 'Hire', `${inrCompact(venue.rate)} / day`],
    [Landmark, `Venue cost (${days} days)`, inr(venue.rate * days)],
  ]

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="grid grid-cols-1 content-start gap-5 xl:col-span-2">
        <Card>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[16rem_1fr]">
            <img src={venue.image} alt="" className="h-48 w-full rounded-2xl object-cover md:h-full" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-muted">
                    {venue.kind} · {venue.city}
                  </p>
                  <h2 className="text-xl font-bold tracking-tight">{venue.name}</h2>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                    <Star className="size-4 fill-amber-400 text-amber-400" /> {venue.rating}
                  </p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setChanging(true)}>
                  <Repeat className="size-4" /> Change venue
                </Button>
              </div>
              <Badge tone={fits ? 'green' : 'red'} className="mt-3">
                {fits ? `Fits ${ev.guests} guests with room for ${venue.capacity - ev.guests} more` : `Over capacity by ${ev.guests - venue.capacity} guests`}
              </Badge>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {facts.map(([Icon, label, value]) => (
                  <div key={label} className="rounded-2xl bg-panel p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted">
                      <Icon className="size-3.5" /> {label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Card>

        <Card title="Availability around the event" subtitle="A week either side of the event dates">
          <AvailabilityStrip venue={venue} from={start - 7} days={days + 14} highlight={eventKeys} />
        </Card>

        <Card title="Functions and areas">
          <ul className="divide-y divide-line">
            {ev.subEvents.map((f) => {
              const known = venue.areas.includes(f.area)
              return (
                <li key={f.name} className="flex flex-wrap items-center gap-3 py-3">
                  <span className={cn('grid size-8 shrink-0 place-items-center rounded-xl', known ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800')}>
                    {known ? <Check className="size-4" /> : <CircleHelp className="size-4" />}
                    <span className="sr-only">{known ? 'Area listed by the venue' : 'Area not in the venue list, confirm it on the site visit'}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{f.name}</p>
                    <p className="text-xs text-muted">
                      {fmtDay(f.date)}, {fmtTime(f.date)} · {f.guests} guests
                    </p>
                  </div>
                  <span className="text-sm font-medium">{f.area}</span>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 content-start gap-5">
        <Card title="Venue rules" subtitle="Shared with every vendor before load-in">
          <ul className="space-y-2.5">
            {venue.rules.map((r) => (
              <li key={r} className="flex gap-2.5 text-sm">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" />
                {r}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Site visits">
          <SiteVisitList visits={db.siteVisits.filter((v) => v.eventId === ev.id)} show="venue" />
          <ScheduleVisitForm venueId={venue.id} eventId={ev.id} />
        </Card>
      </div>
    </div>
  )
}

/** Venues in the event's city that fit the guests, with their availability on the event dates. */
function VenueOptions({ ev, onDone, canCancel }: { ev: EventItem; onDone: () => void; canCancel: boolean }) {
  const { db, update } = useDemo()
  const start = daysUntil(ev.start)
  const keys = Array.from({ length: eventDays(ev) }, (_, i) => inputDate(start + i))
  const inCity = db.venues.filter((v) => v.city === ev.city)
  const list = (inCity.length ? inCity : db.venues).toSorted((a, b) => Number(b.capacity >= ev.guests) - Number(a.capacity >= ev.guests) || b.rating - a.rating)
  const choose = (v: Venue) => {
    update((d) => chooseVenue(d, ev.id, v.id))
    toast.success(`${v.name} held for ${ev.name}`, { description: 'Confirm the booking with the venue once the advance is in.' })
    onDone()
  }
  return (
    <Card
      title={`Venues in ${ev.city}`}
      subtitle={`${ev.guests} guests · ${keys.length} days from ${fmtDay(ev.start)}`}
      action={
        canCancel && (
          <Button size="sm" variant="secondary" onClick={onDone}>
            Keep current venue
          </Button>
        )
      }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => {
          const clash = keys.some((k) => v.busy.includes(k))
          const fits = v.capacity >= ev.guests
          return (
            <article key={v.id} className="flex flex-col overflow-hidden rounded-3xl ring-1 ring-line">
              <img src={v.image} alt="" className="h-36 w-full object-cover" />
              <div className="flex flex-1 flex-col p-4">
                <p className="font-bold">{v.name}</p>
                <p className="text-xs text-muted">
                  {v.kind} · ★ {v.rating} · {inrCompact(v.rate)} / day
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Badge tone={fits ? 'green' : 'red'}>Up to {num(v.capacity)}</Badge>
                  <Badge tone={clash ? 'red' : 'green'}>{clash ? 'Dates taken' : 'Dates free'}</Badge>
                  {v.id === ev.venueId && <Badge tone="brand">Current</Badge>}
                </div>
                <Button size="sm" className="mt-4" disabled={clash || !fits || v.id === ev.venueId} onClick={() => choose(v)}>
                  Hold this venue
                </Button>
              </div>
            </article>
          )
        })}
      </div>
    </Card>
  )
}
