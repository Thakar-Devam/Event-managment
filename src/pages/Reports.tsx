import { IdCard, Percent, Trophy, Wallet } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { eventCosts, payslipFor } from '../actions'
import { DarkTooltip } from '../components/charts/DarkTooltip'
import { PageHeader } from '../components/layout/PageHeader'
import { Card } from '../components/ui/Card'
import { MiniStat } from '../components/ui/misc'
import { LEAD_SOURCES, LEAD_STAGES } from '../data'
import { addMonths, fmtMonthYear, fyLabel, inputDate, inr, inrCompact, plural } from '../lib/format'
import { estimateBudget, suggestTier } from '../lib/money'
import { useDemo } from '../store'

const DARK = '#4a4ee2' // brand-600
const LIGHT = '#a4a7f7' // brand-300
const axis = { axisLine: false, tickLine: false, tick: { fill: '#8a8ea0', fontSize: 12 } } as const
const short = (name: string) => (name.length > 22 ? `${name.slice(0, 21).trimEnd()}…` : name)
// one line per event name: Recharts' default tick wraps long names onto two lines
const nameTick = ({ x, y, payload }: { x?: number | string; y?: number | string; payload?: { value?: string } }) => (
  <text x={x} y={y} dy={4} textAnchor="end" fill="#16171c" fontSize={12}>
    {payload?.value}
  </text>
)

function Legend({ items }: { items: [label: string, color: string][] }) {
  return (
    <p className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
      {items.map(([label, color]) => (
        <span key={label} className="flex items-center gap-2">
          <span className="size-2.5 rounded-full" style={{ background: color }} /> {label}
        </span>
      ))}
    </p>
  )
}

export default function Reports() {
  const { db } = useDemo()
  const fy = fyLabel()
  const collected = db.invoices.flatMap((i) => i.payments).filter((p) => fyLabel(new Date(p.date)) === fy)
  const priced = db.events.filter((e) => e.taxable > 0).toSorted((a, b) => a.start.localeCompare(b.start))
  const profit = priced
    .filter((e) => e.stage !== 'Plan')
    .map((ev) => {
      const margin = Math.round(((ev.taxable - eventCosts(db, ev.id).total) / ev.taxable) * 100)
      return { name: short(ev.name), final: ev.stage === 'Completed' ? margin : null, projected: ev.stage === 'Completed' ? null : margin }
    })
  const finals = profit.flatMap((r) => (r.final === null ? [] : [r.final]))
  const estimates = priced.map((ev) => ({ name: short(ev.name), estimate: estimateBudget(ev.guests, suggestTier(ev.budget, ev.guests)).total, contract: ev.taxable }))

  const won = db.leads.filter((l) => l.stage === 'Won').length
  const lost = db.leads.filter((l) => l.stage === 'Lost').length
  const stages = LEAD_STAGES.filter((s) => s !== 'Lost').map((stage) => {
    const leads = db.leads.filter((l) => l.stage === stage)
    return { stage, count: leads.length, value: leads.reduce((s, l) => s + l.budget, 0) }
  })
  const sources = LEAD_SOURCES.map((source) => {
    const leads = db.leads.filter((l) => l.source === source)
    return { source, total: leads.length, won: leads.filter((l) => l.stage === 'Won').length }
  }).toSorted((a, b) => b.total - a.total)
  const maxStage = Math.max(1, ...stages.map((s) => s.count))
  const maxSource = Math.max(1, ...sources.map((s) => s.total))

  const vendors = db.vendors
    .map((v) => {
      const booked = db.bookings.filter((b) => b.vendorId === v.id && b.status === 'Confirmed')
      return { v, jobs: booked.length, paid: booked.reduce((s, b) => s + b.payouts.reduce((t, p) => t + p.amount, 0), 0) }
    })
    .filter((r) => r.jobs > 0)
    .toSorted((a, b) => b.jobs - a.jobs || b.v.rating - a.v.rating)
    .slice(0, 8)

  const month = addMonths(inputDate(0).slice(0, 7), -1)
  const slips = db.staff.map((s) => ({ s, p: payslipFor(db, s.id, month) }))
  const depts = [...new Set(db.staff.map((s) => s.dept))].map((dept) => {
    const rows = slips.filter((r) => r.s.dept === dept)
    return { dept, people: rows.length, eventDays: rows.reduce((t, r) => t + r.p.eventDays, 0), lop: rows.reduce((t, r) => t + r.p.lopDays, 0), cost: rows.reduce((t, r) => t + r.p.gross - r.p.lop, 0) }
  })
  const staffCost = depts.reduce((t, d) => t + d.cost, 0)

  return (
    <>
      <PageHeader title="Reports" />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Wallet} label={`Collected in ${fy}`} value={inrCompact(collected.reduce((s, p) => s + p.amount, 0))} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={Percent} label="Average margin, completed events" value={finals.length ? `${Math.round(finals.reduce((s, m) => s + m, 0) / finals.length)}%` : '–'} tone="bg-violet-100 text-violet-700" />
        <MiniStat icon={Trophy} label="Enquiries won, of those closed" value={won + lost ? `${Math.round((won / (won + lost)) * 100)}%` : '–'} />
        <MiniStat icon={IdCard} label={`Staff cost, ${fmtMonthYear(month)}`} value={inrCompact(staffCost)} tone="bg-amber-100 text-amber-800" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Pipeline by stage" subtitle={`Open enquiries and their budgets. ${plural(lost, 'enquiry', 'enquiries')} lost.`}>
          <ul className="space-y-3">
            {stages.map((s) => (
              <li key={s.stage} className="grid grid-cols-[6rem_minmax(0,1fr)_5rem] items-center gap-3 text-sm">
                <span className="font-medium">{s.stage}</span>
                <span className="h-6 rounded-md bg-canvas">
                  <span className="flex h-full items-center rounded-md bg-brand-500 px-2 text-xs font-bold text-white" style={{ width: `${Math.max(8, (s.count / maxStage) * 100)}%` }}>
                    {s.count}
                  </span>
                </span>
                <span className="text-right tabular-nums text-muted">{inrCompact(s.value)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Where enquiries come from" subtitle="All enquiries by source, and how many we won">
          <Legend items={[['Won', DARK], ['Not won (yet)', '#d9dbe5']]} />
          <ul className="space-y-3">
            {sources.map((s) => (
              <li key={s.source} className="grid grid-cols-[7rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-sm">
                <span className="truncate font-medium">{s.source}</span>
                <span className="flex h-3 gap-0.5" style={{ width: `${Math.max(4, (s.total / maxSource) * 100)}%` }}>
                  {s.won > 0 && <span className="rounded-l-sm" style={{ width: `${(s.won / s.total) * 100}%`, background: DARK }} />}
                  <span className="flex-1 rounded-r-sm" style={{ background: '#d9dbe5' }} />
                </span>
                <span className="text-right tabular-nums text-muted">
                  {s.won} of {s.total}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Profit per event" subtitle="Margin on the contract value before GST. Upcoming events count only the costs booked so far.">
          <Legend items={[['Completed', DARK], ['Upcoming, costs so far', LIGHT]]} />
          <div style={{ height: profit.length * 34 + 30 }}>
            <ResponsiveContainer>
              <BarChart data={profit} layout="vertical" margin={{ left: 0, right: 24 }} barCategoryGap="28%">
                <CartesianGrid horizontal={false} strokeDasharray="4 6" stroke="#e8eaf1" />
                <XAxis type="number" {...axis} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={nameTick} width={150} />
                <Tooltip cursor={{ fill: 'rgb(74 78 226 / 0.05)' }} content={(p) => <DarkTooltip {...p} format={(v) => `${v}% margin`} />} />
                <Bar dataKey="final" name="Completed" stackId="m" fill={DARK} radius={[0, 4, 4, 0]} maxBarSize={14} />
                <Bar dataKey="projected" name="Upcoming (so far)" stackId="m" fill={LIGHT} radius={[0, 4, 4, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Estimate vs contract" subtitle="The auto-estimate at enquiry against the final contract value, before GST">
          <Legend items={[['Auto-estimate', LIGHT], ['Contract value', DARK]]} />
          <div style={{ height: estimates.length * 44 + 30 }}>
            <ResponsiveContainer>
              <BarChart data={estimates} layout="vertical" margin={{ left: 0, right: 24 }} barGap={2} barCategoryGap="22%">
                <CartesianGrid horizontal={false} strokeDasharray="4 6" stroke="#e8eaf1" />
                <XAxis type="number" {...axis} tickFormatter={inrCompact} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={nameTick} width={150} />
                <Tooltip cursor={{ fill: 'rgb(74 78 226 / 0.05)' }} content={(p) => <DarkTooltip {...p} format={inrCompact} />} />
                <Bar dataKey="estimate" name="Auto-estimate" fill={LIGHT} radius={[0, 4, 4, 0]} maxBarSize={10} />
                <Bar dataKey="contract" name="Contract value" fill={DARK} radius={[0, 4, 4, 0]} maxBarSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Vendor performance" subtitle="Vendors we booked most, with what we have paid them">
          <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2 font-semibold">Vendor</th>
                  <th className="py-2 text-right font-semibold">Bookings</th>
                  <th className="py-2 text-right font-semibold">Paid</th>
                  <th className="py-2 text-right font-semibold">On time</th>
                  <th className="py-2 text-right font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {vendors.map(({ v, jobs, paid }) => (
                  <tr key={v.id}>
                    <td className="py-2.5 pr-3">
                      <p className="font-semibold">{v.name}</p>
                      <p className="text-xs text-muted">{v.category}</p>
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{jobs}</td>
                    <td className="py-2.5 text-right tabular-nums">{inrCompact(paid)}</td>
                    <td className="py-2.5 text-right tabular-nums">{v.onTime}%</td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">★ {v.rating}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Staff attendance and cost" subtitle={`${fmtMonthYear(month)}, by department: event days, loss-of-pay days and payroll`}>
          <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
            <table className="w-full min-w-[32rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2 font-semibold">Department</th>
                  <th className="py-2 text-right font-semibold">People</th>
                  <th className="py-2 text-right font-semibold">Event days</th>
                  <th className="py-2 text-right font-semibold">Loss-of-pay days</th>
                  <th className="py-2 text-right font-semibold">Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {depts.map((d) => (
                  <tr key={d.dept}>
                    <td className="py-2.5 pr-3 font-semibold">{d.dept}</td>
                    <td className="py-2.5 text-right tabular-nums">{d.people}</td>
                    <td className="py-2.5 text-right tabular-nums">{d.eventDays}</td>
                    <td className="py-2.5 text-right tabular-nums">{d.lop}</td>
                    <td className="py-2.5 text-right tabular-nums">{inr(d.cost)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-line font-bold">
                  <td className="py-2.5">Total</td>
                  <td className="py-2.5 text-right tabular-nums">{db.staff.length}</td>
                  <td className="py-2.5 text-right tabular-nums">{depts.reduce((t, d) => t + d.eventDays, 0)}</td>
                  <td className="py-2.5 text-right tabular-nums">{depts.reduce((t, d) => t + d.lop, 0)}</td>
                  <td className="py-2.5 text-right tabular-nums">{inr(staffCost)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </Card>
      </div>
    </>
  )
}
