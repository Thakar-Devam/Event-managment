import { FilePlus2, HandCoins, IndianRupee, Percent, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { advanceFor, eventCosts, raiseInvoice, releasePayout } from '../../actions'
import { RecordPaymentModal } from '../../components/shared/Invoice'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { MiniStat, ProgressBar } from '../../components/ui/misc'
import { invoiceTone } from '../../components/ui/tones'
import type { Booking, EventItem, Invoice } from '../../data'
import { cn } from '../../lib/cn'
import { fmtDate, inr, inrCompact } from '../../lib/format'
import { invoiceBalance, invoicePaid, invoiceStatus, invoiceTotal, paymentSchedule, withGst } from '../../lib/money'
import { useDemo } from '../../store'

const STEPS = [
  { prefix: 'Advance', title: 'Advance (30%)' },
  { prefix: 'Second', title: 'Second instalment (50%)' },
  { prefix: 'Final', title: 'Final (20%)' },
]

export default function Payments({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const [paying, setPaying] = useState<Invoice>()
  const invoices = db.invoices.filter((i) => i.eventId === ev.id)
  const advance = advanceFor(db, ev.id, ev.taxable)
  const schedule = paymentSchedule(ev.taxable).map((s, i) => ({
    ...s,
    ...STEPS[i],
    ...(i === 0 && { title: advance.title, amount: advance.taxable }),
    inv: invoices.find((x) => x.title.startsWith(STEPS[i].prefix)),
  }))
  const others = invoices.filter((x) => !STEPS.some((s) => x.title.startsWith(s.prefix)))
  const received = invoices.reduce((s, i) => s + invoicePaid(i), 0)
  const contract = withGst(ev.taxable, ev.interState).total
  const costs = eventCosts(db, ev.id)
  const profit = ev.taxable - costs.total
  const margin = ev.taxable ? Math.round((profit / ev.taxable) * 100) : 0
  const vendors = db.bookings.filter((b) => b.eventId === ev.id && b.status === 'Confirmed')

  const raise = (title: string, taxable: number) => {
    update((d) => raiseInvoice(d, ev.id, title, taxable))
    toast.success(`Invoice raised: ${title}`, { description: `${inr(withGst(taxable, ev.interState).total)} incl. GST, due in 7 days. Shared in the client portal.` })
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={IndianRupee} label="Contract value incl. GST" value={ev.taxable ? inrCompact(contract) : 'Quote pending'} />
        <MiniStat icon={Wallet} label="Received from client" value={inrCompact(received)} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={HandCoins} label="Paid out to vendors" value={inrCompact(vendors.reduce((s, b) => s + b.payouts.reduce((t, p) => t + p.amount, 0), 0))} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={Percent} label={ev.stage === 'Completed' ? 'Final margin' : 'Projected margin'} value={ev.taxable ? `${margin}%` : '–'} tone="bg-violet-100 text-violet-700" />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="grid grid-cols-1 content-start gap-5 xl:col-span-2">
          <Card title="Client payment schedule" subtitle="30% on booking, 50% thirty days before, 20% after the event">
            {!ev.taxable ? (
              <p className="text-sm text-muted">The schedule appears once the quote is approved.</p>
            ) : (
              <ul className="divide-y divide-line">
                {schedule.map((s) => (
                  <ScheduleRow key={s.prefix} title={s.inv?.title ?? s.title} amount={s.inv ? invoiceTotal(s.inv) : withGst(s.amount, ev.interState).total} inv={s.inv} onPay={setPaying} onRaise={() => raise(s.title, s.amount)} />
                ))}
                {others.map((inv) => (
                  <ScheduleRow key={inv.id} title={inv.title} amount={invoiceTotal(inv)} inv={inv} onPay={setPaying} />
                ))}
              </ul>
            )}
          </Card>

          <Card title="Vendor payouts" subtitle="Confirmed vendors: 40% advance on booking, balance after the event">
            {vendors.length === 0 ? (
              <p className="text-sm text-muted">No confirmed vendors yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {vendors.map((b) => (
                  <PayoutRow key={b.id} booking={b} />
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card title="Event P&L" subtitle={ev.stage === 'Completed' ? 'Final figures' : 'Projected, on costs committed so far'}>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="font-semibold">Contract value (before GST)</dt>
              <dd className="font-bold tabular-nums">{inr(ev.taxable)}</dd>
            </div>
            {(
              [
                ['Venue hire', costs.venue],
                ['Vendors', costs.vendors],
                ['Rentals and damage', costs.rentals],
                ['Staff days', costs.staff],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">{label}</dt>
                  <dd className="tabular-nums">− {inr(value)}</dd>
                </div>
                <ProgressBar value={ev.taxable ? (value / ev.taxable) * 100 : 0} className="mt-1.5" barClassName="bg-brand-300" />
              </div>
            ))}
            <div className={cn('flex justify-between gap-3 rounded-2xl px-4 py-3 text-base font-bold', profit >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800')}>
              <dt>Profit</dt>
              <dd className="tabular-nums">
                {inr(profit)} {ev.taxable > 0 && <span className="text-sm font-semibold">({margin}%)</span>}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs text-muted">GST is excluded on both sides: output GST goes to the government and vendors' GST is claimed back as input credit.</p>
        </Card>
      </div>
      <RecordPaymentModal inv={paying} onClose={() => setPaying(undefined)} />
    </div>
  )
}

function ScheduleRow({ title, amount, inv, onPay, onRaise }: { title: string; amount: number; inv?: Invoice; onPay: (i: Invoice) => void; onRaise?: () => void }) {
  const status = inv && invoiceStatus(inv)
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <div className="min-w-0 flex-1 basis-48">
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-xs text-muted">
          {inv ? (
            <>
              <Link to={`/billing?invoice=${inv.id}`} className="font-semibold text-brand-700 hover:underline">
                {inv.no}
              </Link>{' '}
              · due {fmtDate(inv.due)}
            </>
          ) : (
            'Not invoiced yet'
          )}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-bold tabular-nums">{inr(amount)}</p>
        {inv && invoicePaid(inv) > 0 && invoiceBalance(inv) > 0 && <p className="text-xs text-muted">{inr(invoiceBalance(inv))} due</p>}
      </div>
      {status ? <Badge tone={invoiceTone[status]}>{status}</Badge> : <Badge>Upcoming</Badge>}
      <div className="flex w-full justify-end sm:w-auto">
        {inv && invoiceBalance(inv) > 0 && (
          <Button size="sm" variant="secondary" onClick={() => onPay(inv)}>
            Record payment
          </Button>
        )}
        {!inv && onRaise && (
          <Button size="sm" variant="secondary" onClick={onRaise}>
            <FilePlus2 className="size-4" /> Raise invoice
          </Button>
        )}
      </div>
    </li>
  )
}

/** A confirmed vendor's payout progress, with the next payment to release. */
export function PayoutRow({ booking: b, showEvent }: { booking: Booking; showEvent?: boolean }) {
  const { db, update } = useDemo()
  const v = db.vendors.find((x) => x.id === b.vendorId)
  const ev = showEvent ? db.events.find((e) => e.id === b.eventId) : undefined
  const paid = b.payouts.reduce((s, p) => s + p.amount, 0)
  const balance = b.amount - paid
  const next = paid === 0 ? Math.round(b.amount * 0.4) : balance
  const release = () => {
    update((d) => releasePayout(d, b.id, next))
    toast.success(`${inr(next)} released to ${v?.name}`, { description: 'Bank transfer initiated (demo).' })
  }
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <Avatar name={v?.name ?? '?'} size="sm" />
      <div className="min-w-0 flex-1 basis-40">
        <p className="truncate text-sm font-semibold">{v?.name}</p>
        <p className="truncate text-xs text-muted">
          {b.service}
          {ev && ` · ${ev.name}`}
        </p>
        {b.bill && <p className="truncate text-xs font-medium text-emerald-700">Bill received: {b.bill.file}</p>}
      </div>
      <div className="w-32 text-right">
        <p className="text-sm font-bold tabular-nums">{inr(b.amount)}</p>
        <ProgressBar value={(paid / b.amount) * 100} className="mt-1" barClassName="bg-emerald-500" />
        <p className="mt-0.5 text-[11px] text-muted">{balance ? `${inrCompact(paid)} paid` : 'Paid in full'}</p>
      </div>
      <div className="flex w-full justify-end sm:w-36">
        {balance > 0 && (
          <Button size="sm" variant="secondary" onClick={release}>
            {paid === 0 ? 'Pay 40% advance' : 'Pay balance'}
          </Button>
        )}
      </div>
    </li>
  )
}
