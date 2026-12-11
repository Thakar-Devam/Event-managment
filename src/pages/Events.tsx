import { CalendarDays, MapPin, PartyPopper, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { ButtonLink } from '../components/ui/Button'
import { SearchInput } from '../components/ui/form'
import { EmptyState, ProgressBar, SelectPill, Tabs } from '../components/ui/misc'
import { stageTone } from '../components/ui/tones'
import { EVENT_TYPES, STAGES, type Stage } from '../data'
import { LIFECYCLE } from '../data/planning'
import { clientLabel, daysUntil, fmtDate, fmtDay, inrCompact, plural, relDays } from '../lib/format'
import { useDemo } from '../store'

const ALL = 'All types'

export default function Events() {
  const { db } = useDemo()
  const [stage, setStage] = useState<Stage | 'All'>('All')
  const [type, setType] = useState(ALL)
  const [q, setQ] = useState('')

  const term = q.trim().toLowerCase()
  const matches = db.events.filter((e) => (type === ALL || e.type === type) && (!term || [e.name, e.city, e.venue].some((v) => v.toLowerCase().includes(term))))
  const shown = matches
    .filter((e) => stage === 'All' || e.stage === stage)
    // upcoming first (soonest on top), completed last (most recent on top)
    .toSorted((a, b) => (a.stage === 'Completed') === (b.stage === 'Completed') ? (a.stage === 'Completed' ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)) : a.stage === 'Completed' ? 1 : -1)

  return (
    <>
      <PageHeader
        title="Events"
        actions={
          <ButtonLink to="/calendar" variant="secondary">
            <CalendarDays className="size-4" /> Calendar
          </ButtonLink>
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs value={stage} onChange={setStage} tabs={[{ id: 'All', label: 'All', count: matches.length }, ...STAGES.map((s) => ({ id: s, label: s, count: matches.filter((e) => e.stage === s).length }))]} />
        <SearchInput value={q} onChange={setQ} placeholder="Search event, city, venue…" className="w-full sm:w-72" />
        <SelectPill label="Event type" value={type} onChange={setType} options={[ALL, ...EVENT_TYPES]} />
      </div>

      {shown.length === 0 ? (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={PartyPopper} title="No events here">
            Events are created when a lead is marked won.
          </EmptyState>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((e) => {
            const client = db.clients.find((c) => c.id === e.clientId)
            const live = daysUntil(e.start) <= 0 && daysUntil(e.end) >= 0
            const step = LIFECYCLE[e.step - 1]
            return (
              <Link key={e.id} to={`/events/${e.id}`} className="group flex flex-col overflow-hidden rounded-3xl bg-white transition hover:-translate-y-0.5 hover:shadow-pop">
                <div className="relative aspect-[16/8] overflow-hidden">
                  <img src={e.cover} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-linear-to-t from-black/55 via-black/0 to-black/0" />
                  <div className="absolute left-4 top-4 flex gap-2">
                    <Badge tone={live ? 'solid' : stageTone[e.stage]} dot>
                      {live ? 'Live now' : e.stage}
                    </Badge>
                    <Badge tone="white">{e.type}</Badge>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3 text-white">
                    <span className="flex items-center gap-1 text-sm font-medium">
                      <MapPin className="size-4" /> {e.city}
                    </span>
                    <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur">{live ? `Day ${1 - daysUntil(e.start)} of ${daysUntil(e.end) - daysUntil(e.start) + 1}` : e.stage === 'Completed' ? fmtDate(e.start) : relDays(e.start)}</span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="font-bold group-hover:text-brand-600">{e.name}</p>
                  <p className="mt-0.5 truncate text-sm text-muted">{client && clientLabel(client)}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-ink/70">
                    <span className="flex items-center gap-1">
                      <CalendarDays className="size-3.5 text-muted" /> {fmtDay(e.start)}
                      {e.end.slice(0, 10) !== e.start.slice(0, 10) && ` – ${fmtDay(e.end)}`}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3.5 text-muted" /> {e.guests} guests
                    </span>
                    <span>{plural(e.subEvents.length, 'function')}</span>
                  </div>
                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs">
                      <span className="font-medium">
                        Step {e.step}/11 · {step?.label}
                      </span>
                      <span className="text-muted">{Math.round((e.step / 11) * 100)}%</span>
                    </div>
                    <ProgressBar value={(e.step / 11) * 100} />
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="flex -space-x-1.5">
                      {e.team.slice(0, 4).map((id) => (
                        <Avatar key={id} name={db.staff.find((s) => s.id === id)?.name ?? id} size="xs" className="ring-2 ring-white" />
                      ))}
                      {e.team.length > 4 && <span className="grid size-7 place-items-center rounded-full bg-canvas text-[10px] font-bold ring-2 ring-white">+{e.team.length - 4}</span>}
                    </div>
                    <span className="text-sm font-bold">{e.taxable ? inrCompact(e.taxable) : <span className="font-medium text-muted">Quote pending</span>}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
