import { Calculator, FileText, IndianRupee, ReceiptText, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { createQuote, estimateLines } from '../../actions'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DarkTooltip } from '../../components/charts/DarkTooltip'
import { PaymentSchedule } from '../../components/shared/QuoteSummary'
import { Badge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState, MiniStat, SelectPill } from '../../components/ui/misc'
import { quoteTone } from '../../components/ui/tones'
import type { EventItem } from '../../data'
import { cn } from '../../lib/cn'
import { fmtDate, inr, inrCompact } from '../../lib/format'
import { estimateBudget, quoteTotals, suggestTier, TIERS, type Tier } from '../../lib/money'
import { useDemo } from '../../store'

const ESTIMATE_COLOR = '#a4a7f7' // brand-300
const QUOTE_COLOR = '#4a4ee2' // brand-600

export default function Budget({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const [tier, setTier] = useState<Tier>(suggestTier(ev.budget, ev.guests))
  const quotes = db.quotes.filter((q) => q.eventId === ev.id).toSorted((a, b) => b.version - a.version)
  const current = quotes.find((q) => q.status === 'Approved') ?? quotes[0]
  const estimate = estimateBudget(ev.guests, tier)
  const totals = current && quoteTotals(current.lines, current.discountPct, current.interState)

  const byCategory = new Map<string, number>()
  current?.lines.forEach((l) => byCategory.set(l.category, (byCategory.get(l.category) ?? 0) + l.qty * l.rate))
  const categories = [...new Set([...estimate.lines.map((l) => l.category), ...byCategory.keys()])]
  const startQuote = () => {
    update((d) => createQuote(d, ev.id, estimateLines(ev.guests, tier), d.company.currentStaffId))
    navigate(`/quotations/q-${ev.id}-v1`) // first version of a quote-less event
    toast.success('Draft quote v1 created', { description: `From the ${tier} estimate. Adjust the lines, then send it to the client.` })
  }

  const rows = categories.map((category) => ({
    category,
    estimate: estimate.lines.find((l) => l.category === category)?.amount ?? 0,
    quote: byCategory.get(category) ?? 0,
  }))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Wallet} label="Client budget" value={inrCompact(ev.budget)} />
        <MiniStat icon={Calculator} label={`Auto-estimate (${tier})`} value={inrCompact(estimate.total)} tone="bg-violet-100 text-violet-700" />
        <MiniStat icon={ReceiptText} label={current ? `Quote v${current.version} (before GST)` : 'Quote'} value={totals ? inrCompact(totals.taxable) : 'Not started'} tone="bg-sky-100 text-sky-700" />
        <MiniStat
          icon={IndianRupee}
          label={totals && totals.taxable > ev.budget ? 'Over budget by' : 'Under budget by'}
          value={totals ? inrCompact(Math.abs(ev.budget - totals.taxable)) : '–'}
          tone={totals && totals.taxable > ev.budget ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card
          title="Estimate vs quote by category"
          subtitle={`Estimate: ${ev.guests} guests × ${inr(TIERS[tier])} per guest (${tier}). Quote amounts are before discount and GST.`}
          className="xl:col-span-2"
          action={<SelectPill label="Package tier" value={tier} onChange={(v) => setTier(v as Tier)} options={Object.keys(TIERS)} />}
        >
          <div className="mb-3 flex gap-5 text-sm text-muted">
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: ESTIMATE_COLOR }} /> Auto-estimate
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ background: QUOTE_COLOR }} /> {current ? `Quote v${current.version}` : 'Quote'}
            </span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} layout="vertical" barGap={2} barCategoryGap="22%" margin={{ left: 8, right: 8 }}>
                <CartesianGrid horizontal={false} strokeDasharray="4 6" stroke="#e8eaf1" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#8a8ea0', fontSize: 12 }} tickFormatter={inrCompact} />
                <YAxis type="category" dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#16171c', fontSize: 12 }} width={128} />
                <Tooltip cursor={{ fill: 'rgb(74 78 226 / 0.05)' }} content={(p) => <DarkTooltip {...p} format={inr} />} />
                <Bar dataKey="estimate" name="Auto-estimate" fill={ESTIMATE_COLOR} radius={[0, 8, 8, 0]} maxBarSize={14} />
                <Bar dataKey="quote" name={current ? `Quote v${current.version}` : 'Quote'} fill={QUOTE_COLOR} radius={[0, 8, 8, 0]} maxBarSize={14} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {/* the same numbers as a table, so the chart is never the only way to read them */}
          <div className="scroll-thin -mx-5 mt-4 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[32rem] text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr className="border-y border-line">
                  <th className="px-5 py-2.5 text-left font-semibold sm:px-6">Category</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Estimate</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Quote</th>
                  <th className="px-5 py-2.5 text-right font-semibold sm:px-6">Difference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => {
                  const diff = r.quote - r.estimate
                  return (
                    <tr key={r.category}>
                      <td className="px-5 py-2.5 font-medium sm:px-6">{r.category}</td>
                      <td className="px-3 py-2.5 text-right">{inr(r.estimate)}</td>
                      <td className="px-3 py-2.5 text-right">{inr(r.quote)}</td>
                      <td className={cn('px-5 py-2.5 text-right font-semibold sm:px-6', diff > 0 ? 'text-rose-600' : 'text-emerald-700')}>
                        {diff > 0 ? '+' : diff < 0 ? '−' : ''}
                        {inr(Math.abs(diff))}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid grid-cols-1 content-start gap-5">
          <Card
            title="Quote versions"
            subtitle="Every revision is kept"
            action={
              current && (
                <ButtonLink to={`/quotations/${quotes[0].id}`} size="sm">
                  Open builder
                </ButtonLink>
              )
            }
          >
            {quotes.length ? (
              <ul className="space-y-2">
                {quotes.map((q) => {
                  const t = quoteTotals(q.lines, q.discountPct, q.interState)
                  return (
                    <li key={q.id}>
                      <Link to={`/quotations/${q.id}`} className="flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-panel">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-canvas text-sm font-bold">v{q.version}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold">{inr(t.total)}</p>
                          <p className="truncate text-xs text-muted">
                            {q.no} · {fmtDate(q.createdAt)}
                          </p>
                        </div>
                        <Badge tone={quoteTone[q.status]}>{q.status}</Badge>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <EmptyState icon={FileText} title="No quote yet" action={<Button onClick={startQuote}>Create v1 from the estimate</Button>}>
                Starts a draft from the {tier} estimate for {ev.guests} guests. Edit it in the quote builder.
              </EmptyState>
            )}
          </Card>
          {totals && (
            <Card title="Payment schedule" subtitle={`On ${inr(totals.total)} incl. GST`}>
              <PaymentSchedule total={totals.total} />
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
