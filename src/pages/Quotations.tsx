import { CheckCircle2, FilePen, FileText, Hourglass, Percent, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { createQuote, estimateLines } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState, MiniStat, Tabs } from '../components/ui/misc'
import { quoteTone } from '../components/ui/tones'
import type { EventItem, Quote, QuoteStatus } from '../data'
import { clientLabel, daysUntil, fmtDate, inr, inrCompact, relDays } from '../lib/format'
import { quoteTotals, suggestTier } from '../lib/money'
import { useDemo } from '../store'

const FILTERS: (QuoteStatus | 'All')[] = ['All', 'Draft', 'Sent', 'Approved']

export default function Quotations() {
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<QuoteStatus | 'All'>('All')

  // one row per event: its latest version
  const latest = new Map<string, Quote>()
  db.quotes.forEach((q) => {
    const cur = latest.get(q.eventId)
    if (!cur || q.version > cur.version) latest.set(q.eventId, q)
  })
  const rows = [...latest.values()].toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
  const shown = rows.filter((q) => filter === 'All' || q.status === filter)
  const total = (q: Quote) => quoteTotals(q.lines, q.discountPct, q.interState)
  const sent = rows.filter((q) => q.status === 'Sent')
  const approved = db.quotes.filter((q) => q.status === 'Approved')
  const needsQuote = db.events.filter((e) => e.stage !== 'Completed' && !latest.has(e.id))

  const start = (ev: EventItem) => {
    const tier = suggestTier(ev.budget, ev.guests)
    update((d) => createQuote(d, ev.id, estimateLines(ev.guests, tier), d.company.currentStaffId))
    navigate(`/quotations/q-${ev.id}-v1`)
    toast.success('Draft quote v1 created', { description: `From the ${tier} estimate for ${ev.guests} guests.` })
  }

  return (
    <>
      <PageHeader title="Quotations" />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Hourglass} label="Waiting on clients" value={`${sent.length} · ${inrCompact(sent.reduce((s, q) => s + total(q).total, 0))}`} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={FilePen} label="Drafts in progress" value={rows.filter((q) => q.status === 'Draft').length} tone="bg-amber-100 text-amber-700" />
        <MiniStat icon={CheckCircle2} label="Approved value (before GST)" value={inrCompact(approved.reduce((s, q) => s + total(q).taxable, 0))} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={Percent} label="Quotes accepted" value={`${Math.round((rows.filter((q) => q.status === 'Approved').length / Math.max(1, rows.filter((q) => q.status !== 'Draft').length)) * 100)}%`} />
      </div>

      {needsQuote.length > 0 && (
        <Card title="Needs a quote" subtitle="Won events without a quote yet" className="mb-5">
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {needsQuote.map((ev) => (
              <li key={ev.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-panel p-3">
                <div className="min-w-0 flex-1">
                  <Link to={`/events/${ev.id}`} className="block truncate font-semibold hover:text-brand-600">
                    {ev.name}
                  </Link>
                  <p className="truncate text-xs text-muted">
                    {ev.guests} guests · budget {inrCompact(ev.budget)} · {suggestTier(ev.budget, ev.guests)} tier
                  </p>
                </div>
                <Button size="sm" onClick={() => start(ev)}>
                  <Sparkles className="size-4" /> Create from estimate
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Tabs value={filter} onChange={setFilter} className="mb-5 w-fit max-w-full" tabs={FILTERS.map((f) => ({ id: f, label: f === 'Sent' ? 'Sent to client' : f, count: f === 'All' ? rows.length : rows.filter((q) => q.status === f).length }))} />

      <Card className="p-0 sm:p-0">
        {shown.length === 0 ? (
          <EmptyState icon={FileText} title="No quotes here" />
        ) : (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[60rem] text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr className="border-b border-line">
                  <th className="px-6 py-4 font-semibold">Quote</th>
                  <th className="px-3 py-4 font-semibold">Event</th>
                  <th className="px-3 py-4 font-semibold">Version</th>
                  <th className="px-3 py-4 font-semibold">Valid till</th>
                  <th className="px-3 py-4 text-right font-semibold">Total incl. GST</th>
                  <th className="px-3 py-4 font-semibold">Prepared by</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((q) => {
                  const ev = db.events.find((e) => e.id === q.eventId)
                  const client = db.clients.find((c) => c.id === ev?.clientId)
                  const open = q.status === 'Draft' || q.status === 'Sent'
                  const left = daysUntil(q.validTill)
                  return (
                    <tr key={q.id} className="transition hover:bg-panel">
                      <td className="whitespace-nowrap px-6 py-3.5">
                        <Link to={`/quotations/${q.id}`} className="font-semibold text-brand-700 hover:underline">
                          {q.no}
                        </Link>
                        <p className="text-xs text-muted">{fmtDate(q.createdAt)}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="font-medium">{ev?.name}</p>
                        <p className="text-xs text-muted">{client && clientLabel(client)}</p>
                      </td>
                      <td className="px-3 py-3.5">v{q.version}</td>
                      <td className="whitespace-nowrap px-3 py-3.5">{open ? <span className={left < 3 ? 'font-semibold text-rose-600' : ''}>{left < 0 ? 'Expired' : relDays(q.validTill)}</span> : <span className="text-muted">–</span>}</td>
                      <td className="whitespace-nowrap px-3 py-3.5 text-right font-bold">{inr(total(q).total)}</td>
                      <td className="whitespace-nowrap px-3 py-3.5">{db.staff.find((s) => s.id === q.createdBy)?.name}</td>
                      <td className="px-6 py-3.5">
                        <Badge tone={quoteTone[q.status]}>{q.status}</Badge>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
