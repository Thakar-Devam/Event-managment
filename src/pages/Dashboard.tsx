import { CalendarCheck, Hourglass, Inbox, IndianRupee, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Bar, BarChart, CartesianGrid, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DarkTooltip } from '../components/charts/DarkTooltip'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge, Trend } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { ProgressBar, SelectPill } from '../components/ui/misc'
import { StatCard } from '../components/ui/StatCard'
import { stageTone } from '../components/ui/tones'
import { eventsByCity, eventsByType, kpiTrends, pipelineByMonth, REVENUE_BEFORE } from '../data/feed'
import { cn } from '../lib/cn'
import { daysUntil, fmtDay, fmtMonth, inr, inrCompact, relDays, relTime } from '../lib/format'
import { invoiceBalance } from '../lib/money'
import { useDemo } from '../store'

export default function Dashboard() {
  const { db } = useDemo()

  const payments = db.invoices.flatMap((inv) => inv.payments.map((p) => ({ ...p, eventId: inv.eventId, invoiceNo: inv.no })))
  const revenue = REVENUE_BEFORE + payments.filter((p) => daysUntil(p.date) >= -365).reduce((s, p) => s + p.amount, 0)
  const active = db.events.filter((e) => e.stage !== 'Completed')
  const soon = active.filter((e) => daysUntil(e.start) >= 0 && daysUntil(e.start) <= 14).length
  const enquiries = db.leads.filter((l) => daysUntil(l.createdAt) >= -30).length
  const open = db.invoices.filter((inv) => invoiceBalance(inv) > 0)
  const pending = open.reduce((s, inv) => s + invoiceBalance(inv), 0)

  return (
    <>
      <PageHeader title="Business Overview" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="grid grid-cols-1 gap-5 xl:col-span-2">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <StatCard highlight icon={IndianRupee} label="Total Revenue" value={inrCompact(revenue)} caption="Collected in the last 12 months" trend={kpiTrends.revenue} />
            <StatCard icon={CalendarCheck} label="Active Events" value={active.length} caption={`${soon} starting in the next 2 weeks`} trend={kpiTrends.active} />
            <StatCard icon={Inbox} label="New Enquiries" value={enquiries} caption="Leads in the last 30 days" trend={kpiTrends.enquiries} />
            <StatCard icon={Hourglass} label="Pending Collections" value={inrCompact(pending)} caption={`Across ${open.length} open invoices`} trend={kpiTrends.pending} />
          </div>
          <PipelineChart />
        </div>
        <div className="grid grid-cols-1 content-start gap-5">
          <EventTypeCard />
          <CityCard />
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Upcoming Events" subtitle="Live and next on the calendar" className="xl:col-span-2" action={<Link to="/events" className="text-sm font-semibold text-brand-600 hover:underline">View all</Link>}>
          <ul className="divide-y divide-line">
            {db.events
              .filter((e) => daysUntil(e.end) >= 0)
              .sort((a, b) => a.start.localeCompare(b.start))
              .slice(0, 5)
              .map((e) => {
                const owner = db.staff.find((s) => s.id === e.ownerId)!
                const live = daysUntil(e.start) <= 0
                return (
                  <li key={e.id}>
                    <Link to={`/events/${e.id}`} className="-mx-2 grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl px-2 py-3 transition hover:bg-panel sm:grid-cols-[auto_1fr_8rem_auto]">
                      <span className={cn('grid w-14 place-items-center rounded-2xl py-2 leading-none', live ? 'bg-brand-600 text-white' : 'bg-canvas')}>
                        <span className="text-lg font-bold">{fmtDay(e.start).split(' ')[0]}</span>
                        <span className={cn('mt-1 text-[11px] font-semibold uppercase', live ? 'text-white/80' : 'text-muted')}>{fmtMonth(e.start)}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{e.name}</span>
                        <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                          <MapPin className="size-3 shrink-0" /> {e.venue}, {e.city} · {e.guests} guests
                        </span>
                      </span>
                      <span className="hidden sm:block">
                        <span className="mb-1.5 flex justify-between text-xs text-muted">
                          <span>Step {e.step}/11</span>
                          <span>{live ? 'Live now' : relDays(e.start)}</span>
                        </span>
                        <ProgressBar value={(e.step / 11) * 100} />
                      </span>
                      <span className="flex items-center gap-3">
                        <Badge tone={live ? 'brand' : stageTone[e.stage]} dot={live}>
                          {live ? 'Live' : e.stage}
                        </Badge>
                        <Avatar name={owner.name} size="sm" />
                      </span>
                    </Link>
                  </li>
                )
              })}
          </ul>
        </Card>

        <Card title="Recent Payments" subtitle="Money in from clients" action={<Link to="/billing" className="text-sm font-semibold text-brand-600 hover:underline">Billing</Link>}>
          <ul className="space-y-1">
            {payments
              .sort((a, b) => b.date.localeCompare(a.date))
              .slice(0, 5)
              .map((p) => {
                const ev = db.events.find((e) => e.id === p.eventId)!
                const client = db.clients.find((c) => c.id === ev.clientId)!
                return (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl py-2">
                    <Avatar name={client.org ?? client.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{client.org ?? client.name}</p>
                      <p className="truncate text-xs text-muted">
                        {p.mode} · {relTime(p.date)}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-emerald-700">+{inr(p.amount)}</p>
                  </li>
                )
              })}
          </ul>
        </Card>
      </div>
    </>
  )
}

function PipelineChart() {
  const [range, setRange] = useState('Last 7 months')
  return (
    <Card title="Sales Pipeline" subtitle="Value quoted to clients vs value won" action={<SelectPill label="Range" value={range} onChange={setRange} options={['Last 7 months', 'This FY', 'Last FY']} />}>
      <div className="mb-3 flex gap-5 text-sm text-muted">
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-[#d9dbe5]" /> Quoted
        </span>
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-brand-600" /> Won
        </span>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={pipelineByMonth} barGap={8} barCategoryGap="24%">
            <CartesianGrid vertical={false} strokeDasharray="4 6" stroke="#e8eaf1" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8a8ea0', fontSize: 12 }} dy={8} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8a8ea0', fontSize: 12 }} tickFormatter={inrCompact} width={58} />
            <Tooltip cursor={{ fill: 'rgb(74 78 226 / 0.05)' }} content={(p) => <DarkTooltip {...p} format={inrCompact} />} />
            <Bar dataKey="quoted" name="Quoted" fill="#d9dbe5" radius={14} maxBarSize={26} />
            <Bar dataKey="won" name="Won" fill="#4a4ee2" radius={14} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

const typeColors = ['#4a4ee2', '#7b7ff3', '#f0525f']

function EventTypeCard() {
  const [range, setRange] = useState('This FY')
  // RadialBarChart draws the first row innermost; the reference has the biggest arc outside
  const data = eventsByType.items.map((it, i) => ({ ...it, fill: typeColors[i] })).reverse()
  return (
    <Card title="Events by Type" subtitle="Delivered this financial year" action={<SelectPill label="Range" value={range} onChange={setRange} options={['This FY', 'Last FY']} />}>
      <div className="relative h-52">
        <div className="absolute left-0 top-0 size-52">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart data={data} innerRadius="38%" outerRadius="100%" startAngle={90} endAngle={360} barSize={12} barCategoryGap={4}>
              <PolarAngleAxis type="number" domain={[0, 56]} tick={false} axisLine={false} />
              <RadialBar dataKey="value" background={{ fill: '#e6e8ef' }} cornerRadius={8} />
            </RadialBarChart>
          </ResponsiveContainer>
        </div>
        <div className="absolute left-[55%] top-1">
          <p className="text-3xl font-bold tracking-tight">{eventsByType.total}</p>
          <p className="mt-1 text-sm text-muted">Events delivered</p>
          <div className="mt-2">
            <Trend {...eventsByType.trend} />
          </div>
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {eventsByType.items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-3">
            <span className="size-3 rounded-full" style={{ background: typeColors[i] }} />
            <span className="flex-1 text-sm font-medium">{it.label}</span>
            <span className="font-bold">{it.value}</span>
            <Trend {...it.trend} />
          </li>
        ))}
      </ul>
    </Card>
  )
}

// hand-placed bubbles (px, inside a 172×190 box), like the reference's overlapping circles
const spots = [
  { x: 64, y: 0, color: 'bg-brand-600' },
  { x: 0, y: 86, color: 'bg-brand-500' },
  { x: 86, y: 100, color: 'bg-brand-400' },
  { x: 0, y: 14, color: 'bg-brand-300' },
]

function CityCard() {
  const [range, setRange] = useState('This FY')
  const max = Math.max(...eventsByCity.map((c) => c.value))
  return (
    <Card title="Events by City" subtitle="Where we delivered this year" action={<SelectPill label="Range" value={range} onChange={setRange} options={['This FY', 'Last FY']} />}>
      <div className="flex items-center gap-5">
        <div className="relative h-[190px] w-[172px] shrink-0">
          {eventsByCity.map((c, i) => {
            const size = 40 + Math.sqrt(c.value / max) * 62
            return (
              <span
                key={c.city}
                className={cn('absolute grid place-items-center rounded-full font-bold text-white ring-4 ring-white', spots[i].color)}
                // smaller bubbles sit on top so every number stays readable
                style={{ left: spots[i].x, top: spots[i].y, width: size, height: size, zIndex: Math.round(200 - size) }}
                title={`${c.city}: ${c.value} events`}
              >
                {c.value}
              </span>
            )
          })}
        </div>
        <ul className="min-w-0 flex-1 space-y-3.5">
          {eventsByCity.map((c, i) => (
            <li key={c.city}>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className={cn('size-2.5 rounded-full', spots[i].color)} />
                {c.city}
                <span className="ml-auto text-xs font-medium text-muted">{c.value}</span>
              </div>
              <ProgressBar value={(c.value / max) * 100} className="mt-1.5" />
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
