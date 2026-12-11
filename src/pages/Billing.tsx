import { AlarmClock, HandCoins, IndianRupee, Printer, ReceiptText, Send, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { eventCosts } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { InvoiceDoc, RecordPaymentModal } from '../components/shared/Invoice'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { SearchInput } from '../components/ui/form'
import { Modal } from '../components/ui/Modal'
import { EmptyState, MiniStat, ProgressBar, SelectPill, Tabs } from '../components/ui/misc'
import { invoiceTone } from '../components/ui/tones'
import type { Invoice } from '../data'
import { cn } from '../lib/cn'
import { clientLabel, fmtDate, fyLabel, inr, inrCompact, plural } from '../lib/format'
import { invoiceBalance, invoiceStatus, invoiceTotal, type InvoiceStatus } from '../lib/money'
import { useDemo } from '../store'
import { PayoutRow } from './event/Payments'

type TabId = 'invoices' | 'received' | 'payouts' | 'profit'
const STATUS_FILTER = ['All statuses', 'Overdue', 'Due', 'Partially paid', 'Paid'] as const

export default function Billing() {
  const { db } = useDemo()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<TabId>('invoices')
  const [paying, setPaying] = useState<Invoice>()
  const open = db.invoices.find((i) => i.id === params.get('invoice'))
  const close = () => params.has('invoice') && setParams({}, { replace: true })
  const view = (id: string) => setParams({ invoice: id })

  const fy = fyLabel()
  const received = db.invoices.flatMap((i) => i.payments).filter((p) => fyLabel(new Date(p.date)) === fy)
  const overdue = db.invoices.filter((i) => invoiceStatus(i) === 'Overdue')
  const payable = db.bookings.filter((b) => b.status === 'Confirmed').reduce((s, b) => s + b.amount - b.payouts.reduce((t, p) => t + p.amount, 0), 0)
  const client = open && db.clients.find((c) => c.id === db.events.find((e) => e.id === open.eventId)?.clientId)

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="Billing & Payments" />
        <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <MiniStat icon={Wallet} label={`Received in ${fy}`} value={inrCompact(received.reduce((s, p) => s + p.amount, 0))} tone="bg-emerald-100 text-emerald-700" />
          <MiniStat icon={IndianRupee} label="Outstanding from clients" value={inrCompact(db.invoices.reduce((s, i) => s + invoiceBalance(i), 0))} />
          <MiniStat icon={AlarmClock} label={`Overdue (${plural(overdue.length, 'invoice')})`} value={inrCompact(overdue.reduce((s, i) => s + invoiceBalance(i), 0))} tone="bg-rose-100 text-rose-700" />
          <MiniStat icon={HandCoins} label="Owed to vendors" value={inrCompact(payable)} tone="bg-amber-100 text-amber-800" />
        </div>
        <Tabs<TabId>
          className="mb-5"
          tabs={[
            { id: 'invoices', label: 'Invoices', count: db.invoices.length },
            { id: 'received', label: 'Payments received' },
            { id: 'payouts', label: 'Vendor payouts' },
            { id: 'profit', label: 'Profit by event' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'invoices' && <Invoices onView={view} onPay={setPaying} />}
        {tab === 'received' && <Received onView={view} />}
        {tab === 'payouts' && <Payouts />}
        {tab === 'profit' && <Profit />}

        <Modal
          open={!!open}
          onClose={close}
          title={open?.no}
          size="lg"
          footer={
            open && (
              <>
                <Button variant="secondary" onClick={() => toast.success(`${open.no} sent to ${client ? clientLabel(client) : 'the client'}`, { description: 'By email and WhatsApp, with a link to pay in the client portal (demo).' })}>
                  <Send className="size-4" /> Send to client
                </Button>
                {invoiceBalance(open) > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setPaying(open)
                      close()
                    }}
                  >
                    <IndianRupee className="size-4" /> Record payment
                  </Button>
                )}
                <Button onClick={() => window.print()}>
                  <Printer className="size-4" /> Print / PDF
                </Button>
              </>
            )
          }
        >
          {open && <InvoiceDoc inv={open} />}
        </Modal>
        <RecordPaymentModal inv={paying} onClose={() => setPaying(undefined)} />
      </div>
      {open && <InvoiceDoc inv={open} className="hidden text-black print:block" />}
    </>
  )
}

function Invoices({ onView, onPay }: { onView: (id: string) => void; onPay: (inv: Invoice) => void }) {
  const { db } = useDemo()
  const [status, setStatus] = useState<string>(STATUS_FILTER[0])
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const rows = db.invoices
    .map((inv) => {
      const ev = db.events.find((e) => e.id === inv.eventId)
      const c = db.clients.find((x) => x.id === ev?.clientId)
      return { inv, ev, client: c ? clientLabel(c) : '', status: invoiceStatus(inv) }
    })
    .filter((r) => (status === STATUS_FILTER[0] || r.status === (status as InvoiceStatus)) && (!term || [r.inv.no, r.inv.title, r.client, r.ev?.name ?? ''].some((x) => x.toLowerCase().includes(term))))
    .toSorted((a, b) => b.inv.issued.localeCompare(a.inv.issued))

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SelectPill label="Status" value={status} options={STATUS_FILTER} onChange={setStatus} />
        <SearchInput value={q} onChange={setQ} placeholder="Search invoice, client, event…" className="w-full sm:ml-auto sm:w-72" />
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={ReceiptText} title="No invoices here">
          Try another status or search.
        </EmptyState>
      ) : (
        <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
          <table className="w-full min-w-[56rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-2 font-semibold">Invoice</th>
                <th className="py-2 font-semibold">Client and event</th>
                <th className="py-2 font-semibold">Issued</th>
                <th className="py-2 font-semibold">Due</th>
                <th className="py-2 pl-4 text-right font-semibold">Amount</th>
                <th className="py-2 pl-4 text-right font-semibold">Balance</th>
                <th className="py-2 pl-4 font-semibold">Status</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map(({ inv, ev, client, status }) => (
                <tr key={inv.id}>
                  <td className="py-3 pr-3">
                    <button onClick={() => onView(inv.id)} className="font-semibold text-brand-700 hover:underline">
                      {inv.no}
                    </button>
                    <p className="text-xs text-muted">{inv.title}</p>
                  </td>
                  <td className="max-w-64 py-3 pr-3">
                    <p className="truncate font-medium">{client}</p>
                    <Link to={`/events/${inv.eventId}/payments`} className="block truncate text-xs text-muted hover:text-brand-700">
                      {ev?.name}
                    </Link>
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap">{fmtDate(inv.issued)}</td>
                  <td className={cn('py-3 pr-3 whitespace-nowrap', status === 'Overdue' && 'font-semibold text-rose-700')}>{fmtDate(inv.due)}</td>
                  <td className="py-3 pl-4 text-right tabular-nums">{inr(invoiceTotal(inv))}</td>
                  <td className="py-3 pl-4 text-right font-semibold tabular-nums">{invoiceBalance(inv) ? inr(invoiceBalance(inv)) : '–'}</td>
                  <td className="py-3 pl-4">
                    <Badge tone={invoiceTone[status]}>{status}</Badge>
                  </td>
                  <td className="py-3 pl-3 text-right">
                    {invoiceBalance(inv) > 0 && (
                      <Button size="sm" variant="secondary" onClick={() => onPay(inv)}>
                        Record payment
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function Received({ onView }: { onView: (id: string) => void }) {
  const { db } = useDemo()
  const rows = db.invoices.flatMap((inv) => inv.payments.map((p) => ({ p, inv }))).toSorted((a, b) => b.p.date.localeCompare(a.p.date))
  const name = (inv: Invoice) => {
    const c = db.clients.find((x) => x.id === db.events.find((e) => e.id === inv.eventId)?.clientId)
    return c ? clientLabel(c) : ''
  }
  return (
    <Card title="Payments received" subtitle={`${plural(rows.length, 'payment')}, ${inr(rows.reduce((s, r) => s + r.p.amount, 0))} in all`}>
      <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[46rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="py-2 font-semibold">Date</th>
              <th className="py-2 font-semibold">Client</th>
              <th className="py-2 font-semibold">Invoice</th>
              <th className="py-2 font-semibold">Mode</th>
              <th className="py-2 font-semibold">Reference</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ p, inv }) => (
              <tr key={p.id}>
                <td className="py-3 pr-3 whitespace-nowrap">{fmtDate(p.date)}</td>
                <td className="max-w-56 truncate py-3 pr-3 font-medium">{name(inv)}</td>
                <td className="py-3 pr-3">
                  <button onClick={() => onView(inv.id)} className="font-semibold text-brand-700 hover:underline">
                    {inv.no}
                  </button>
                </td>
                <td className="py-3 pr-3">
                  <Badge>{p.mode}</Badge>
                </td>
                <td className="py-3 pr-3 font-mono text-xs text-muted">{p.ref}</td>
                <td className="py-3 text-right font-semibold tabular-nums text-emerald-700">{inr(p.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Payouts() {
  const { db } = useDemo()
  const start = (eventId: string) => db.events.find((e) => e.id === eventId)?.start ?? ''
  const due = db.bookings.filter((b) => b.status === 'Confirmed' && b.payouts.reduce((s, p) => s + p.amount, 0) < b.amount).toSorted((a, b) => start(a.eventId).localeCompare(start(b.eventId)))
  const recent = db.bookings
    .flatMap((b) => b.payouts.map((p) => ({ p, b })))
    .toSorted((x, y) => y.p.date.localeCompare(x.p.date))
    .slice(0, 12)
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
      <Card title="To pay" subtitle="Confirmed vendors with a balance, earliest event first: 40% advance on booking, the rest after the event" className="xl:col-span-3">
        <ul className="divide-y divide-line">
          {due.map((b) => (
            <PayoutRow key={b.id} booking={b} showEvent />
          ))}
        </ul>
      </Card>
      <Card title="Recent payouts" subtitle="Bank transfers to vendors" className="xl:col-span-2">
        <ul className="divide-y divide-line">
          {recent.map(({ p, b }) => (
            <li key={b.id + p.ref} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{db.vendors.find((v) => v.id === b.vendorId)?.name}</p>
                <p className="truncate text-xs text-muted">
                  {fmtDate(p.date)} · {p.ref}
                </p>
              </div>
              <p className="text-sm font-bold tabular-nums">{inr(p.amount)}</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function Profit() {
  const { db } = useDemo()
  const rows = db.events
    .filter((e) => e.stage !== 'Plan' && e.taxable > 0)
    .map((ev) => {
      const cost = eventCosts(db, ev.id).total
      return { ev, cost, profit: ev.taxable - cost }
    })
    .toSorted((a, b) => a.ev.start.localeCompare(b.ev.start))
  const revenue = rows.reduce((s, r) => s + r.ev.taxable, 0)
  const profit = rows.reduce((s, r) => s + r.profit, 0)
  const pct = (p: number, of: number) => (of ? Math.round((p / of) * 100) : 0)
  return (
    <Card title="Profit by event" subtitle="Contract value before GST against committed costs: venue, vendors, rentals and staff days. Events still in planning are left out.">
      <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="py-2 font-semibold">Event</th>
              <th className="py-2 font-semibold">Figures</th>
              <th className="py-2 text-right font-semibold">Revenue</th>
              <th className="py-2 text-right font-semibold">Costs</th>
              <th className="py-2 text-right font-semibold">Profit</th>
              <th className="py-2 pl-6 font-semibold">Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map(({ ev, cost, profit }) => {
              const m = pct(profit, ev.taxable)
              return (
                <tr key={ev.id}>
                  <td className="max-w-72 py-3 pr-3">
                    <Link to={`/events/${ev.id}/payments`} className="block truncate font-semibold hover:text-brand-700">
                      {ev.name}
                    </Link>
                    <p className="text-xs text-muted">
                      {ev.city} · {fmtDate(ev.start)}
                    </p>
                  </td>
                  <td className="py-3 pr-3">
                    <Badge tone={ev.stage === 'Completed' ? 'green' : 'gray'}>{ev.stage === 'Completed' ? 'Final' : 'Projected'}</Badge>
                  </td>
                  <td className="py-3 text-right tabular-nums">{inr(ev.taxable)}</td>
                  <td className="py-3 text-right tabular-nums">{inr(cost)}</td>
                  <td className={cn('py-3 text-right font-semibold tabular-nums', profit < 0 && 'text-rose-700')}>{inr(profit)}</td>
                  <td className="py-3 pl-6">
                    <div className="flex items-center gap-3">
                      <ProgressBar value={Math.max(0, m)} className="w-28" barClassName={m >= 20 ? 'bg-emerald-500' : 'bg-amber-400'} />
                      <span className="w-10 text-right font-semibold tabular-nums">{m}%</span>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-line font-bold tabular-nums">
              <td className="py-3" colSpan={2}>
                {plural(rows.length, 'event')}
              </td>
              <td className="py-3 text-right">{inr(revenue)}</td>
              <td className="py-3 text-right">{inr(revenue - profit)}</td>
              <td className="py-3 text-right">{inr(profit)}</td>
              <td className="py-3 pl-6">{pct(profit, revenue)}% overall</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  )
}
