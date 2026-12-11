import { ArrowLeft, CheckCircle2, Copy, FileText, Plus, Printer, Send, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { addQuoteLine, approveQuote, estimateLines, newQuoteVersion, removeQuoteLine, setQuoteField, updateQuoteLine } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { PaymentSchedule, QuoteSummary } from '../components/shared/QuoteSummary'
import { Badge } from '../components/ui/Badge'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, inputClass, inputSmClass } from '../components/ui/form'
import { EmptyState } from '../components/ui/misc'
import { quoteTone } from '../components/ui/tones'
import type { Client, EventItem, Quote } from '../data'
import { cn } from '../lib/cn'
import { clientLabel, fmtDate, inr, num } from '../lib/format'
import { ESTIMATE_SPLIT, estimateBudget, quoteTotals, suggestTier, TIERS, type Tier } from '../lib/money'
import { useDemo } from '../store'

const CATEGORIES = [...ESTIMATE_SPLIT.map(([c]) => c), 'Other']
const cell = 'h-9 w-full rounded-lg bg-transparent px-2 outline-none ring-1 ring-transparent hover:ring-line focus:bg-white focus:ring-brand-400'

export default function QuoteBuilder() {
  const { id } = useParams()
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const q = db.quotes.find((x) => x.id === id)
  const ev = db.events.find((e) => e.id === q?.eventId)
  const [tier, setTier] = useState<Tier>(() => (ev ? suggestTier(ev.budget, ev.guests) : 'Premium'))
  const [guests, setGuests] = useState(ev?.guests ?? 200)
  const [newCategory, setNewCategory] = useState(CATEGORIES[0])

  if (!q || !ev) {
    return (
      <>
        <PageHeader title="Quotation" />
        <Card>
          <EmptyState icon={FileText} title="Quote not found" action={<ButtonLink to="/quotations">All quotations</ButtonLink>}>
            Demo data resets on refresh, so quotes created earlier are gone.
          </EmptyState>
        </Card>
      </>
    )
  }

  const client = db.clients.find((c) => c.id === ev.clientId)
  const versions = db.quotes.filter((x) => x.eventId === q.eventId).toSorted((a, b) => a.version - b.version)
  const nextVersionId = `q-${ev.id}-v${Math.max(...versions.map((v) => v.version)) + 1}`
  const editable = q.status === 'Draft'
  const totals = quoteTotals(q.lines, q.discountPct, q.interState)
  const categories = [...new Set(q.lines.map((l) => l.category))]
  const estimate = estimateBudget(guests, tier)

  const newVersion = (fromEstimate: boolean) => {
    update((d) => newQuoteVersion(d, q.id, fromEstimate ? estimateLines(guests, tier) : undefined))
    navigate(`/quotations/${nextVersionId}`)
    toast.success(`Draft ${nextVersionId.split('-').pop()} created`, { description: fromEstimate ? `From the ${tier} estimate for ${guests} guests.` : `Copied from v${q.version}.` })
  }
  const send = () => {
    update((d) => setQuoteField(d, q.id, { status: 'Sent' }))
    toast.success(`Quote v${q.version} sent to ${client?.name}`, { description: 'Shared by email and WhatsApp, and visible in the client portal.' })
  }
  const approve = () => {
    update((d) => approveQuote(d, q.id))
    toast.success(`Quote v${q.version} approved`, { description: `Contract value is now ${inr(totals.taxable)} + GST. Advance invoice updated.` })
  }

  return (
    <>
      <PageHeader
        title={`Quote ${q.no}`}
        subtitle={`${ev.name} · v${q.version}, prepared by ${db.staff.find((s) => s.id === q.createdBy)?.name}`}
        actions={
          <>
            <ButtonLink to="/quotations" variant="secondary" size="sm">
              <ArrowLeft className="size-4" /> Quotations
            </ButtonLink>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="size-4" /> Print / PDF
            </Button>
          </>
        }
      />

      <div className="print:hidden">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <nav aria-label="Versions" className="flex flex-wrap gap-1 rounded-2xl bg-white p-1.5">
            {versions.map((v) => (
              <Link
                key={v.id}
                to={`/quotations/${v.id}`}
                aria-current={v.id === q.id ? 'page' : undefined}
                className={cn('flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition', v.id === q.id ? 'bg-brand-600 text-white shadow-brand' : 'text-ink/70 hover:bg-canvas')}
              >
                v{v.version}
                <span className={cn('size-2 rounded-full', { Draft: 'bg-amber-400', Sent: 'bg-sky-400', Approved: 'bg-emerald-400', Rejected: 'bg-rose-400', Superseded: 'bg-gray-300' }[v.status])} />
              </Link>
            ))}
          </nav>
          <Badge tone={quoteTone[q.status]} dot>
            {q.status}
          </Badge>
          {q.note && <p className="min-w-0 flex-1 text-sm text-muted">{q.note}</p>}
          <div className="ml-auto flex flex-wrap gap-2">
            {q.status === 'Draft' && (
              <Button onClick={send} disabled={!q.lines.length}>
                <Send className="size-4" /> Send to client
              </Button>
            )}
            {q.status === 'Sent' && (
              <Button onClick={approve}>
                <CheckCircle2 className="size-4" /> Mark approved
              </Button>
            )}
            <Button variant="secondary" onClick={() => newVersion(false)}>
              <Copy className="size-4" /> New version
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <Card title="Line items" subtitle={editable ? 'Draft: click any cell to edit' : `${q.status}: create a new version to make changes`} className="xl:col-span-2">
            <div className="scroll-thin -mx-5 overflow-x-auto sm:-mx-6">
              <table className="w-full min-w-[44rem] text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr className="border-b border-line">
                    <th className="px-5 py-2.5 text-left font-semibold sm:px-6">Item</th>
                    <th className="w-20 px-2 py-2.5 text-right font-semibold">Qty</th>
                    <th className="w-24 px-2 py-2.5 text-left font-semibold">Unit</th>
                    <th className="w-32 px-2 py-2.5 text-right font-semibold">Rate (₹)</th>
                    <th className="w-32 px-2 py-2.5 text-right font-semibold">Amount</th>
                    {editable && <th className="w-12 pr-4" aria-label="Remove" />}
                  </tr>
                </thead>
                {categories.map((cat) => {
                  const lines = q.lines.filter((l) => l.category === cat)
                  return (
                    <tbody key={cat} className="border-b border-line">
                      <tr className="bg-panel">
                        <th colSpan={4} className="px-5 py-2 text-left text-xs font-bold uppercase tracking-wide text-ink/70 sm:px-6">
                          {cat}
                        </th>
                        <td className="px-2 py-2 text-right text-xs font-bold">{inr(lines.reduce((s, l) => s + l.qty * l.rate, 0))}</td>
                        {editable && (
                          <td className="pr-4 text-right">
                            <button type="button" aria-label={`Add a line to ${cat}`} onClick={() => update((d) => addQuoteLine(d, q.id, cat))} className="grid size-7 place-items-center rounded-lg text-brand-600 hover:bg-brand-50">
                              <Plus className="size-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                      {lines.map((l) => (
                        <tr key={l.id}>
                          {editable ? (
                            <>
                              <td className="px-3 py-1 sm:px-4">
                                <input aria-label="Item" value={l.item} onChange={(e) => update((d) => updateQuoteLine(d, q.id, l.id, { item: e.target.value }))} className={cell} />
                              </td>
                              <td className="px-1 py-1">
                                <input aria-label="Quantity" type="number" min={0} value={l.qty} onChange={(e) => update((d) => updateQuoteLine(d, q.id, l.id, { qty: Math.max(0, Number(e.target.value) || 0) }))} className={cn(cell, 'text-right')} />
                              </td>
                              <td className="px-1 py-1">
                                <input aria-label="Unit" value={l.unit} onChange={(e) => update((d) => updateQuoteLine(d, q.id, l.id, { unit: e.target.value }))} className={cell} />
                              </td>
                              <td className="px-1 py-1">
                                <input aria-label="Rate" type="number" min={0} step={500} value={l.rate} onChange={(e) => update((d) => updateQuoteLine(d, q.id, l.id, { rate: Math.max(0, Number(e.target.value) || 0) }))} className={cn(cell, 'text-right')} />
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="px-5 py-2.5 sm:px-6">{l.item}</td>
                              <td className="px-2 py-2.5 text-right">{num(l.qty)}</td>
                              <td className="px-2 py-2.5">{l.unit}</td>
                              <td className="px-2 py-2.5 text-right">{num(l.rate)}</td>
                            </>
                          )}
                          <td className="px-2 py-2.5 text-right font-semibold">{inr(l.qty * l.rate)}</td>
                          {editable && (
                            <td className="pr-4 text-right">
                              <button type="button" aria-label={`Remove ${l.item}`} onClick={() => update((d) => removeQuoteLine(d, q.id, l.id))} className="grid size-7 place-items-center rounded-lg text-muted hover:bg-rose-50 hover:text-rose-600">
                                <Trash2 className="size-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  )
                })}
              </table>
            </div>
            {editable && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <label className="sr-only" htmlFor="new-cat">
                  Category for the new line
                </label>
                <select id="new-cat" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className={cn(inputSmClass, 'w-auto')}>
                  {CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <Button size="sm" variant="secondary" onClick={() => update((d) => addQuoteLine(d, q.id, newCategory))}>
                  <Plus className="size-4" /> Add line
                </Button>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 content-start gap-5">
            <Card title="Summary" subtitle={`Valid till ${fmtDate(q.validTill)}`}>
              <QuoteSummary quote={q} editable={editable} />
            </Card>
            <Card title="Payment schedule">
              <PaymentSchedule total={totals.total} />
            </Card>
            <Card title="Auto-estimate" subtitle="Guests × average spend per guest from past events">
              <div className="grid grid-cols-2 gap-3">
                <Field label="Guests">
                  <input type="number" min={10} max={5000} value={guests} onChange={(e) => setGuests(Math.max(0, Number(e.target.value) || 0))} className={inputClass} />
                </Field>
                <Field label="Package" hint={`${inr(TIERS[tier])} per guest`}>
                  <select value={tier} onChange={(e) => setTier(e.target.value as Tier)} className={inputClass}>
                    {(Object.keys(TIERS) as Tier[]).map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <p className="mt-4 text-sm text-muted">Estimated before GST</p>
              <p className="text-2xl font-bold tracking-tight">{inr(estimate.total)}</p>
              <p className="mt-1 text-xs text-muted">This quote: {inr(totals.taxable)} before GST</p>
              <Button variant="dark" className="mt-4 w-full" onClick={() => newVersion(true)} disabled={guests < 10}>
                <Sparkles className="size-4" /> Create {nextVersionId.split('-').pop()} from estimate
              </Button>
            </Card>
          </div>
        </div>
      </div>

      <QuotePrint quote={q} ev={ev} client={client} />
    </>
  )
}

/** Clean document version of the quote, shown only when printing (Print → Save as PDF). */
function QuotePrint({ quote: q, ev, client }: { quote: Quote; ev: EventItem; client?: Client }) {
  const { db } = useDemo()
  const c = db.company
  const t = quoteTotals(q.lines, q.discountPct, q.interState)
  return (
    <article className="hidden text-[12px] leading-relaxed text-black print:block">
      <header className="flex items-start justify-between border-b border-gray-300 pb-4">
        <div>
          <p className="text-lg font-bold">{c.name}</p>
          <p>{c.address}</p>
          <p>
            GSTIN {c.gstin} · PAN {c.pan} · {c.phone}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold">QUOTATION</p>
          <p>{q.no}</p>
          <p>Version {q.version}</p>
          <p>Date {fmtDate(q.createdAt)}</p>
          <p>Valid till {fmtDate(q.validTill)}</p>
        </div>
      </header>
      <section className="grid grid-cols-2 gap-6 py-4">
        <div>
          <p className="text-[10px] font-bold uppercase text-gray-500">Prepared for</p>
          <p className="font-semibold">{client ? clientLabel(client) : ''}</p>
          <p>
            {client?.phone} · {client?.city}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold uppercase text-gray-500">Event</p>
          <p className="font-semibold">{ev.name}</p>
          <p>
            {ev.venue}, {ev.city} · {fmtDate(ev.start)} · {ev.guests} guests
          </p>
        </div>
      </section>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-y border-gray-300 text-left text-[10px] uppercase text-gray-500">
            <th className="py-1.5">Item (SAC {c.sac})</th>
            <th className="py-1.5 text-right">Qty</th>
            <th className="py-1.5 pl-2">Unit</th>
            <th className="py-1.5 text-right">Rate</th>
            <th className="py-1.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {q.lines.map((l) => (
            <tr key={l.id} className="border-b border-gray-200">
              <td className="py-1">
                <span className="text-gray-500">{l.category}: </span>
                {l.item}
              </td>
              <td className="py-1 text-right">{num(l.qty)}</td>
              <td className="py-1 pl-2">{l.unit}</td>
              <td className="py-1 text-right">{num(l.rate)}</td>
              <td className="py-1 text-right">{inr(l.qty * l.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ml-auto mt-4 w-72 space-y-1">
        <p className="flex justify-between">
          <span>Subtotal</span>
          <span>{inr(t.subtotal)}</span>
        </p>
        {t.discount > 0 && (
          <p className="flex justify-between">
            <span>Discount ({q.discountPct}%)</span>
            <span>− {inr(t.discount)}</span>
          </p>
        )}
        <p className="flex justify-between">
          <span>Taxable value</span>
          <span>{inr(t.taxable)}</span>
        </p>
        {q.interState ? (
          <p className="flex justify-between">
            <span>IGST 18%</span>
            <span>{inr(t.igst)}</span>
          </p>
        ) : (
          <>
            <p className="flex justify-between">
              <span>CGST 9%</span>
              <span>{inr(t.cgst)}</span>
            </p>
            <p className="flex justify-between">
              <span>SGST 9%</span>
              <span>{inr(t.sgst)}</span>
            </p>
          </>
        )}
        <p className="flex justify-between border-t border-gray-400 pt-1 text-sm font-bold">
          <span>Total</span>
          <span>{inr(t.total)}</span>
        </p>
      </div>
      <section className="mt-6">
        <p className="text-[10px] font-bold uppercase text-gray-500">Payment terms</p>
        <p>30% on booking, 50% thirty days before the event, 20% within 7 days after the event. Prices include GST as shown.</p>
        <p className="mt-2 text-[10px] font-bold uppercase text-gray-500">Notes</p>
        <p>Vendors are booked only after this quote is approved and the advance is received. Rates are valid till the date above.</p>
      </section>
    </article>
  )
}
