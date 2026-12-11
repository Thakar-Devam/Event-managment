import { BedDouble, CalendarCheck, Landmark, MapPin, PartyPopper, Star, Users } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { AvailabilityStrip, ScheduleVisitForm, SiteVisitList } from '../components/shared/VenueBits'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { SearchInput } from '../components/ui/form'
import { Modal } from '../components/ui/Modal'
import { EmptyState, MiniStat, SelectPill } from '../components/ui/misc'
import { stageTone } from '../components/ui/tones'
import type { Venue } from '../data'
import { daysUntil, fmtDate, inrCompact, num } from '../lib/format'
import { useDemo } from '../store'

const ALL_CITIES = 'All cities'
const SIZES = { 'Any size': [0, Infinity], 'Up to 250 guests': [0, 250], '250 to 500 guests': [250, 500], '500+ guests': [500, Infinity] } as const
type Size = keyof typeof SIZES

export default function Venues() {
  const { db } = useDemo()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [city, setCity] = useState(ALL_CITIES)
  const [size, setSize] = useState<Size>('Any size')
  const open = db.venues.find((v) => v.id === params.get('open'))
  const close = () => params.has('open') && setParams({}, { replace: true })

  const term = q.trim().toLowerCase()
  const [min, max] = SIZES[size]
  const list = db.venues.filter((v) => (city === ALL_CITIES || v.city === city) && v.capacity > min && v.capacity <= max && (!term || [v.name, v.city, v.kind, ...v.areas].some((x) => x.toLowerCase().includes(term))))
  const upcoming = db.siteVisits.filter((s) => !s.done)
  const held = db.events.filter((e) => e.venueId && e.stage !== 'Completed').length

  return (
    <>
      <PageHeader title="Venues" />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Landmark} label="Venues on our list" value={db.venues.length} />
        <MiniStat icon={MapPin} label="Cities" value={new Set(db.venues.map((v) => v.city)).size} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={CalendarCheck} label="Site visits coming up" value={upcoming.length} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={PartyPopper} label="Held for upcoming events" value={held} tone="bg-emerald-100 text-emerald-700" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <SearchInput value={q} onChange={setQ} placeholder="Search venue, city, area…" className="w-full sm:w-72" />
            <SelectPill label="City" value={city} onChange={setCity} options={[ALL_CITIES, ...new Set(db.venues.map((v) => v.city).toSorted())]} />
            <SelectPill label="Size" value={size} onChange={(v) => setSize(v as Size)} options={Object.keys(SIZES)} />
          </div>
          {list.length === 0 ? (
            <div className="rounded-3xl bg-white">
              <EmptyState icon={Landmark} title="No venues match">
                Try another city or size.
              </EmptyState>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {list.map((v) => (
                <VenueCard key={v.id} v={v} onOpen={() => setParams({ open: v.id })} />
              ))}
            </div>
          )}
        </div>
        <Card title="Site visits" subtitle="Upcoming first; mark them done after the walk-through" className="content-start self-start">
          <SiteVisitList visits={upcoming} show="venue" />
          <ScheduleVisitForm />
        </Card>
      </div>

      <Modal open={!!open} onClose={close} side="right" title={open?.name}>
        {open && <VenueProfile v={open} />}
      </Modal>
    </>
  )
}

function VenueCard({ v, onOpen }: { v: Venue; onOpen: () => void }) {
  const { db } = useDemo()
  const ours = db.events.filter((e) => e.venueId === v.id && e.stage !== 'Completed').length
  return (
    <button onClick={onOpen} className="flex min-w-0 flex-col overflow-hidden rounded-3xl bg-white text-left transition hover:-translate-y-0.5 hover:shadow-pop">
      <div className="relative h-40 w-full">
        <img src={v.image} alt="" className="size-full object-cover" />
        <Badge tone="white" className="absolute left-3 top-3">
          {v.kind}
        </Badge>
        {ours > 0 && (
          <Badge tone="solid" className="absolute right-3 top-3">
            {ours} upcoming {ours === 1 ? 'event' : 'events'}
          </Badge>
        )}
      </div>
      <div className="w-full p-4">
        <p className="truncate font-bold">{v.name}</p>
        <p className="flex items-center gap-1 text-xs text-muted">
          <MapPin className="size-3" /> {v.city} · <Star className="size-3 fill-amber-400 text-amber-400" /> {v.rating}
        </p>
        <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
          {(
            [
              [Users, 'Capacity', num(v.capacity)],
              [BedDouble, 'Rooms', v.rooms ? `${v.rooms} rooms` : 'No stay'],
              [Landmark, 'Hire', `${inrCompact(v.rate)}/day`],
            ] as const
          ).map(([Icon, label, val]) => (
            <div key={label} className="rounded-xl bg-panel px-1 py-2">
              <dt className="sr-only">{label}</dt>
              <dd className="flex items-center justify-center gap-1 text-xs font-semibold">
                <Icon className="size-3.5 shrink-0 text-muted" /> {val}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </button>
  )
}

function VenueProfile({ v }: { v: Venue }) {
  const { db } = useDemo()
  const events = db.events.filter((e) => e.venueId === v.id).toSorted((a, b) => a.start.localeCompare(b.start))
  return (
    <div className="space-y-6">
      <img src={v.image} alt="" className="h-48 w-full rounded-2xl object-cover" />
      <div className="grid grid-cols-3 gap-2 text-sm">
        <div className="rounded-2xl bg-panel p-3">
          <p className="text-xs text-muted">Capacity</p>
          <p className="font-bold">{num(v.capacity)}</p>
        </div>
        <div className="rounded-2xl bg-panel p-3">
          <p className="text-xs text-muted">Rooms</p>
          <p className="font-bold">{v.rooms || '–'}</p>
        </div>
        <div className="rounded-2xl bg-panel p-3">
          <p className="text-xs text-muted">Hire / day</p>
          <p className="font-bold">{inrCompact(v.rate)}</p>
        </div>
      </div>

      <section>
        <h3 className="text-sm font-bold">Next 4 weeks</h3>
        <div className="mt-2">
          <AvailabilityStrip venue={v} from={0} days={28} />
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold">Areas</h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {v.areas.map((a) => (
            <Badge key={a}>{a}</Badge>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold">Venue rules</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {v.rules.map((r) => (
            <li key={r} className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-500" /> {r}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="text-sm font-bold">Our events here</h3>
        {events.length === 0 ? (
          <p className="mt-1 text-sm text-muted">None yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {events.map((e) => (
              <li key={e.id}>
                <Link to={`/events/${e.id}/venue`} className="flex items-center gap-3 rounded-2xl bg-panel px-4 py-3 hover:bg-brand-50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{e.name}</p>
                    <p className="text-xs text-muted">
                      {fmtDate(e.start)} · {e.guests} guests{daysUntil(e.start) > 0 ? ` · in ${daysUntil(e.start)} days` : ''}
                    </p>
                  </div>
                  <Badge tone={stageTone[e.stage]}>{e.stage}</Badge>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-sm font-bold">Site visits</h3>
        <SiteVisitList visits={db.siteVisits.filter((s) => s.venueId === v.id)} show="event" />
        <ScheduleVisitForm venueId={v.id} />
      </section>
    </div>
  )
}
