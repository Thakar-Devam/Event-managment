import { CalendarClock, ChefHat, Soup, Users } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { MiniStat, SelectPill, VegMark } from '../components/ui/misc'
import { daysUntil, fmtDate, fmtTime, inr, inrCompact, num, plural, relDays } from '../lib/format'
import { cateringCost } from '../lib/money'
import { useDemo } from '../store'

const ALL = 'All caterers'
/** Caterers need the final headcount this many days before the first function. */
const FINAL_DAYS = 3

export default function Catering() {
  const { db } = useDemo()
  const [caterer, setCaterer] = useState(ALL)
  const caterers = db.vendors.filter((v) => v.category === 'Catering')

  const upcoming = db.events
    .filter((e) => daysUntil(e.end) >= 0 && db.catering.some((c) => c.eventId === e.id))
    .toSorted((a, b) => a.start.localeCompare(b.start))
    .map((ev) => {
      const plans = db.catering.filter((c) => c.eventId === ev.id)
      const vendor = db.vendors.find((v) => v.id === db.menus.find((m) => m.id === plans[0].menuId)?.vendorId)
      const first = ev.subEvents.map((f) => f.date).sort()[0] ?? ev.start
      return { ev, plans, vendor, plates: plans.reduce((s, p) => s + p.plates, 0), cost: cateringCost(plans, db.menus), final: plans.every((p) => p.final), dueIn: daysUntil(first) - FINAL_DAYS }
    })
  const soon = upcoming.filter((u) => daysUntil(u.ev.start) <= 30)
  const tastings = db.tastings.toSorted((a, b) => Number(a.done) - Number(b.done) || (a.done ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)))
  const menus = db.menus.filter((m) => caterer === ALL || db.vendors.find((v) => v.id === m.vendorId)?.name === caterer)

  return (
    <>
      <PageHeader title="Catering" />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Soup} label="Menus from our caterers" value={db.menus.length} />
        <MiniStat icon={Users} label="Plates in the next 30 days" value={num(soon.reduce((s, u) => s + u.plates, 0))} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={ChefHat} label="Tastings coming up" value={db.tastings.filter((t) => !t.done).length} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={CalendarClock} label="Final headcounts due this week" value={upcoming.filter((u) => !u.final && u.dueIn <= 7).length} tone="bg-rose-100 text-rose-700" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Headcount by event" subtitle={`The caterer needs the final count ${FINAL_DAYS} days before the first function`} className="xl:col-span-2">
          <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
            <table className="w-full min-w-[38rem] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2 font-semibold">Event</th>
                  <th className="py-2 font-semibold">Caterer</th>
                  <th className="py-2 text-right font-semibold">Plates</th>
                  <th className="py-2 text-right font-semibold">Cost</th>
                  <th className="py-2 pl-4 font-semibold">Final headcount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {upcoming.map(({ ev, plans, vendor, plates, cost, final, dueIn }) => (
                  <tr key={ev.id}>
                    <td className="py-3 pr-3">
                      <Link to={`/events/${ev.id}/catering`} className="font-semibold hover:text-brand-700">
                        {ev.name}
                      </Link>
                      <p className="text-xs text-muted">
                        {fmtDate(ev.start)} · {plural(plans.length, 'function')}
                      </p>
                    </td>
                    <td className="py-3 pr-3">{vendor?.name}</td>
                    <td className="py-3 text-right tabular-nums">{num(plates)}</td>
                    <td className="py-3 text-right tabular-nums">{inrCompact(cost)}</td>
                    <td className="py-3 pl-4">{final ? <Badge tone="green">Sent</Badge> : <Badge tone={dueIn <= 7 ? 'red' : 'amber'}>{dueIn < 0 ? 'Overdue' : dueIn === 0 ? 'Due today' : `Due in ${dueIn} days`}</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Tastings">
          <ul className="space-y-3">
            {tastings.map((t) => {
              const ev = db.events.find((e) => e.id === t.eventId)
              return (
                <li key={t.id}>
                  <Link to={`/events/${t.eventId}/catering`} className="block rounded-2xl bg-panel p-4 hover:bg-brand-50">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                      <span className="min-w-0 flex-1">{ev?.name}</span>
                      {t.done ? <Badge tone="green">Done</Badge> : <Badge tone="sky">{relDays(t.date)}</Badge>}
                    </p>
                    <p className="text-xs text-muted">
                      {db.vendors.find((v) => v.id === t.vendorId)?.name} · {fmtDate(t.date)}, {fmtTime(t.date)}
                    </p>
                    {t.notes && <p className="mt-2 text-sm text-ink/80">{t.notes}</p>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>

      <div className="mb-4 mt-8 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">Menu library</h2>
        <SelectPill label="Caterer" value={caterer} onChange={setCaterer} options={[ALL, ...caterers.map((c) => c.name)]} />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {menus.map((m) => {
          const used = db.catering.filter((c) => c.menuId === m.id).length
          return (
            <article key={m.id} className="flex flex-col rounded-3xl bg-white p-5">
              <div className="flex items-start gap-3">
                <VegMark veg={m.veg} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold leading-tight">{m.name}</p>
                  <p className="text-xs text-muted">
                    {db.vendors.find((v) => v.id === m.vendorId)?.name} · {m.style}
                  </p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="block font-bold">{inr(m.perPlate)}</span>
                  <span className="text-[11px] text-muted">per plate</span>
                </p>
              </div>
              <dl className="mt-4 flex-1 space-y-1.5 text-sm">
                {m.courses.map(([course, dishes]) => (
                  <div key={course}>
                    <dt className="text-xs font-semibold text-muted">{course}</dt>
                    <dd>{dishes}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 border-t border-line pt-3 text-xs text-muted">{m.veg ? 'Pure veg' : 'Veg and non-veg'} · used at {plural(used, 'function')}</p>
            </article>
          )
        })}
      </div>
    </>
  )
}
