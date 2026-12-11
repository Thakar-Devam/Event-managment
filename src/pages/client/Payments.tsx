import { Check, CreditCard, Eye, FileSignature, IndianRupee, Landmark, Lock, MessageSquareText, Printer, ShieldCheck, Smartphone } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { advanceFor, approveQuote, notify, recordPayment, sendMessage } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { InvoiceDoc } from '../../components/shared/Invoice'
import { PaymentSchedule, QuoteSummary } from '../../components/shared/QuoteSummary'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { textareaClass } from '../../components/ui/form'
import { EmptyState } from '../../components/ui/misc'
import { Modal } from '../../components/ui/Modal'
import { invoiceTone, quoteTone } from '../../components/ui/tones'
import type { Invoice } from '../../data'
import { cn } from '../../lib/cn'
import { fmtDate, inr } from '../../lib/format'
import { invoiceBalance, invoicePaid, invoiceStatus, invoiceTotal, quoteTotals, withGst } from '../../lib/money'
import { useDemo } from '../../store'
import { useClientPortal } from './useClientPortal'

export default function ClientPayments() {
  const { update } = useDemo()
  const { db, ev, client, planner, quote, groupThread } = useClientPortal()
  const [paying, setPaying] = useState<Invoice>()
  const [viewing, setViewing] = useState<Invoice>()
  const [confirming, setConfirming] = useState(false)
  const [asking, setAsking] = useState(false)
  const approved = quote?.status === 'Approved'
  const invoices = db.invoices.filter((i) => i.eventId === ev.id).toSorted((a, b) => a.issued.localeCompare(b.issued))
  const totals = quote && quoteTotals(quote.lines, quote.discountPct, quote.interState)
  const categories = quote ? [...new Set(quote.lines.map((l) => l.category))] : []
  const contract = totals?.total ?? withGst(ev.taxable, ev.interState).total
  const paid = invoices.reduce((s, i) => s + invoicePaid(i), 0)
  const first = planner.name.split(' ')[0]
  const advance = totals && advanceFor(db, ev.id, totals.taxable)

  const approve = () => {
    if (!quote) return
    update((d) => {
      approveQuote(d, quote.id)
      notify(d, { role: 'staff', kind: 'review', title: `${client.name} approved Quote v${quote.version} in the client portal`, link: `/quotations/${quote.id}` })
    })
    setConfirming(false)
    toast.success(`Quote v${quote.version} approved`, { description: 'Your advance invoice is ready to pay below.' })
  }

  const askChanges = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = String(new FormData(e.currentTarget).get('text')).trim()
    if (!quote || !groupThread || !text) return
    update((d) => {
      sendMessage(d, groupThread, client.id, `About Quote v${quote.version}: ${text}`)
      notify(d, { role: 'staff', kind: 'review', title: `${client.name} asked for changes to Quote v${quote.version}`, link: '/messages' })
    })
    setAsking(false)
    toast.success(`Sent to ${first}`, { description: 'You’ll get a revised version to review here.' })
  }

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="Quote & payments" />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            {!quote || !totals ? (
              <div className="rounded-3xl bg-white">
                <EmptyState icon={FileSignature} title="Your quote is on its way">
                  {first} will share it here as soon as it’s ready.
                </EmptyState>
              </div>
            ) : (
              <Card
                title={`Quote v${quote.version}`}
                subtitle={`${quote.no} · ${approved ? 'approved' : `valid till ${fmtDate(quote.validTill)}`}`}
                action={
                  <Badge tone={quoteTone[quote.status]} dot>
                    {approved ? 'Approved' : 'Waiting for you'}
                  </Badge>
                }
              >
                {quote.note && (
                  <p className="mb-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm">
                    <span className="font-semibold">Note from {first}:</span> {quote.note}
                  </p>
                )}
                <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
                  <table className="w-full min-w-[30rem] text-left text-sm">
                    <thead>
                      <tr className="border-b border-line text-xs text-muted">
                        <th className="py-2 font-semibold">Item</th>
                        <th className="py-2 text-right font-semibold">Qty</th>
                        <th className="py-2 text-right font-semibold">Rate</th>
                        <th className="py-2 text-right font-semibold">Amount</th>
                      </tr>
                    </thead>
                    {categories.map((cat) => (
                      <tbody key={cat}>
                        <tr>
                          <th colSpan={4} className="pb-1 pt-4 text-xs font-bold uppercase tracking-wider text-brand-700">
                            {cat}
                          </th>
                        </tr>
                        {quote.lines
                          .filter((l) => l.category === cat)
                          .map((l) => (
                            <tr key={l.id} className="border-b border-line">
                              <td className="py-2 pr-3">{l.item}</td>
                              <td className="py-2 text-right tabular-nums">
                                {l.qty} {l.unit}
                              </td>
                              <td className="py-2 text-right tabular-nums">{inr(l.rate)}</td>
                              <td className="py-2 text-right font-semibold tabular-nums">{inr(l.qty * l.rate)}</td>
                            </tr>
                          ))}
                      </tbody>
                    ))}
                  </table>
                </div>
                <div className="ml-auto mt-4 max-w-sm">
                  <QuoteSummary quote={quote} />
                </div>
                {!approved && (
                  <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-line pt-5">
                    <Button variant="secondary" onClick={() => setAsking(true)}>
                      <MessageSquareText className="size-4" /> Ask for changes
                    </Button>
                    <Button onClick={() => setConfirming(true)}>
                      <Check className="size-4" /> Approve quote
                    </Button>
                  </div>
                )}
              </Card>
            )}
          </div>

          <div className="grid min-w-0 grid-cols-1 content-start gap-5">
            <Card title="Invoices" subtitle={`${inr(paid)} paid of ${inr(contract)} incl. GST`}>
              <ul className="divide-y divide-line">
                {invoices.map((inv) => {
                  const status = invoiceStatus(inv)
                  const balance = invoiceBalance(inv)
                  const locked = !approved && inv.title.startsWith('Advance')
                  return (
                    <li key={inv.id} className="py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold">{inv.title}</p>
                          <p className="text-xs text-muted">
                            {inv.no} · due {fmtDate(inv.due)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold tabular-nums">{inr(invoiceTotal(inv))}</p>
                          <Badge tone={invoiceTone[status]}>{status}</Badge>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
                        {locked && balance > 0 && (
                          <span className="mr-auto flex items-center gap-1.5 text-xs text-muted">
                            <Lock className="size-3.5" /> Approve the quote first
                          </span>
                        )}
                        <Button size="sm" variant="ghost" onClick={() => setViewing(inv)}>
                          <Eye className="size-4" /> View
                        </Button>
                        {balance > 0 && (
                          <Button size="sm" disabled={locked} onClick={() => setPaying(inv)}>
                            <IndianRupee className="size-4" /> Pay {inr(balance)}
                          </Button>
                        )}
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>
            <Card title="Payment plan" subtitle="30% to book, 50% a month before, 20% after the wedding">
              <PaymentSchedule total={contract} />
            </Card>
          </div>
        </div>

        <Modal
          open={confirming}
          onClose={() => setConfirming(false)}
          title={`Approve quote v${quote?.version ?? ''}?`}
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirming(false)}>
                Not yet
              </Button>
              <Button onClick={approve}>
                <Check className="size-4" /> Approve
              </Button>
            </>
          }
        >
          {totals && advance && (
            <p className="text-sm leading-relaxed">
              You’re agreeing to {inr(totals.total)} incl. GST. To book your dates you then pay the advance of{' '}
              <span className="font-semibold">{inr(withGst(advance.taxable, quote?.interState).total)}</span>: 30% of the total{advance.booked > 0 && ', less the booking amount you’ve paid'}. Nothing is booked with
              vendors until both are done.
            </p>
          )}
        </Modal>

        <Modal
          open={asking}
          onClose={() => setAsking(false)}
          title="What would you like to change?"
          footer={
            <>
              <Button variant="secondary" onClick={() => setAsking(false)}>
                Cancel
              </Button>
              <Button type="submit" form="ask-changes">
                Send to {first}
              </Button>
            </>
          }
        >
          <form id="ask-changes" onSubmit={askChanges}>
            <textarea name="text" required minLength={5} rows={4} placeholder="e.g. Can we add a live band for the Sangeet and drop the after-party DJ?" className={textareaClass} />
            <p className="mt-2 text-xs text-muted">This goes to your wedding team chat. {first} will share a new version here.</p>
          </form>
        </Modal>

        <Checkout inv={paying} onClose={() => setPaying(undefined)} />

        <Modal
          open={!!viewing}
          onClose={() => setViewing(undefined)}
          title={viewing?.no}
          size="lg"
          footer={
            <Button onClick={() => window.print()}>
              <Printer className="size-4" /> Print / PDF
            </Button>
          }
        >
          {viewing && <InvoiceDoc inv={viewing} />}
        </Modal>
      </div>
      {viewing && <InvoiceDoc inv={viewing} className="hidden text-black print:block" />}
    </>
  )
}

const METHODS = [
  { id: 'UPI', icon: Smartphone, label: 'UPI', sub: 'Any UPI app' },
  { id: 'Card', icon: CreditCard, label: 'Card', sub: 'Debit or credit card' },
  { id: 'Net banking', icon: Landmark, label: 'Net banking', sub: 'All major banks' },
] as const

/** Labelled demo checkout: picks a method, waits a moment, records the payment. No card fields. */
function Checkout({ inv, onClose }: { inv?: Invoice; onClose: () => void }) {
  const { update } = useDemo()
  const { db, client } = useClientPortal()
  const [method, setMethod] = useState<(typeof METHODS)[number]['id']>('UPI')
  const [busy, setBusy] = useState(false)
  const amount = inv ? invoiceBalance(inv) : 0

  const pay = () => {
    if (!inv) return
    setBusy(true)
    // shortcut: a fixed delay stands in for the payment gateway; the real product opens Razorpay's checkout here
    setTimeout(() => {
      const ref = `pay_${inv.no.replaceAll('/', '').replace('-', '')}${inv.payments.length + 1}`
      update((d) => {
        recordPayment(d, inv.id, amount, 'Razorpay', ref)
        notify(d, { role: 'staff', kind: 'payment', title: `${inr(amount)} paid online by ${client.name} (${inv.title})`, link: `/billing?invoice=${inv.id}` })
      })
      setBusy(false)
      onClose()
      toast.success(`${inr(amount)} paid by ${method}`, {
        description: inv.title.startsWith('Advance') ? 'Your dates are booked! Your planner can now confirm vendors.' : 'A receipt is on its way to your email.',
      })
    }, 1400)
  }

  return (
    <Modal
      open={!!inv}
      onClose={() => !busy && onClose()}
      title="Pay online"
      size="sm"
      footer={
        <>
          <Button variant="secondary" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={busy} onClick={pay}>
            {busy ? 'Processing…' : `Pay ${inr(amount)}`}
          </Button>
        </>
      }
    >
      {inv && (
        <div>
          <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
            <ShieldCheck className="size-4 shrink-0" /> Demo checkout: no money moves. The live product opens Razorpay’s secure checkout here.
          </p>
          <p className="mt-4 text-sm text-muted">
            {inv.title} · {inv.no}
          </p>
          <p className="text-3xl font-bold tabular-nums">{inr(amount)}</p>
          <p className="text-xs text-muted">To {db.company.name}</p>
          <fieldset className="mt-4 space-y-2">
            <legend className="mb-2 text-sm font-semibold">Pay with</legend>
            {METHODS.map((m) => (
              <label key={m.id} className={cn('flex cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 ring-1 transition', method === m.id ? 'bg-brand-50 ring-brand-400' : 'ring-line hover:bg-panel')}>
                <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-brand-600" />
                <m.icon className="size-5 text-brand-600" />
                <span>
                  <span className="block text-sm font-semibold">{m.label}</span>
                  <span className="block text-xs text-muted">{m.sub}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </Modal>
  )
}
