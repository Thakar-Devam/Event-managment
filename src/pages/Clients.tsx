import { Briefcase, Heart, IndianRupee, MapPin, Phone, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { SearchInput } from '../components/ui/form'
import { EmptyState, MiniStat, SelectPill } from '../components/ui/misc'
import { stageTone } from '../components/ui/tones'
import { EVENT_TYPES } from '../data'
import { clientLabel, fmtDate, inrCompact } from '../lib/format'
import { invoicePaid, invoiceTotal } from '../lib/money'
import { useDemo } from '../store'

const ALL = 'All types'

export default function Clients() {
  const { db } = useDemo()
  const [q, setQ] = useState('')
  const [type, setType] = useState(ALL)

  const term = q.trim().toLowerCase()
  const rows = db.clients
    .filter((c) => (type === ALL || c.type === type) && (!term || [c.name, c.partner, c.org, c.city, c.phone].some((v) => v?.toLowerCase().includes(term))))
    .map((c) => {
      const events = db.events.filter((e) => e.clientId === c.id)
      const invoices = db.invoices.filter((i) => events.some((e) => e.id === i.eventId))
      return { c, events, billed: invoices.reduce((s, i) => s + invoiceTotal(i), 0), paid: invoices.reduce((s, i) => s + invoicePaid(i), 0) }
    })
    .sort((a, b) => b.c.since.localeCompare(a.c.since))

  const lifetime = db.invoices.reduce((s, i) => s + invoicePaid(i), 0)

  return (
    <>
      <PageHeader title="Clients" />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Users} label="Total clients" value={db.clients.length} />
        <MiniStat icon={Heart} label="Wedding couples" value={db.clients.filter((c) => c.type === 'Wedding').length} tone="bg-pink-100 text-pink-700" />
        <MiniStat icon={Briefcase} label="Corporate accounts" value={db.clients.filter((c) => c.org).length} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={IndianRupee} label="Collected from clients" value={inrCompact(lifetime)} tone="bg-emerald-100 text-emerald-700" />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search name, company, city…" className="w-full sm:w-80" />
        <SelectPill label="Event type" value={type} onChange={setType} options={[ALL, ...EVENT_TYPES]} />
        <p className="ml-auto text-sm text-muted">New clients are created when a lead is marked won.</p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={Users} title="No clients match">
            Try a different search or type.
          </EmptyState>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {rows.map(({ c, events, billed, paid }) => {
            const latest = events.toSorted((a, b) => b.start.localeCompare(a.start))[0]
            return (
              <Link key={c.id} to={`/clients/${c.id}`} className="group flex flex-col rounded-3xl bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-pop sm:p-6">
                <div className="flex items-start gap-4">
                  <Avatar name={c.org ?? c.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold group-hover:text-brand-600">{clientLabel(c)}</p>
                    <p className="truncate text-sm text-muted">{c.org ? `${c.name} · contact` : `${c.type} · client since ${fmtDate(c.since)}`}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <Badge tone={c.org ? 'sky' : 'pink'}>{c.type}</Badge>
                      <Badge>{c.source}</Badge>
                    </div>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-panel p-3 text-center">
                  <div>
                    <p className="text-xs text-muted">Events</p>
                    <p className="font-bold">{events.length}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Billed</p>
                    <p className="font-bold">{inrCompact(billed)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted">Paid</p>
                    <p className="font-bold text-emerald-700">{inrCompact(paid)}</p>
                  </div>
                </div>
                {latest && (
                  <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate font-medium">{latest.name}</span>
                    <Badge tone={stageTone[latest.stage]}>{latest.stage}</Badge>
                  </div>
                )}
                <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <MapPin className="size-3.5" /> {c.city}
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="size-3.5" /> {c.phone}
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
