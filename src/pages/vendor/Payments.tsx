import { FileCheck2, FileUp, HandCoins, IndianRupee, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { notify, uploadVendorBill } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { Card } from '../../components/ui/Card'
import { MiniStat, ProgressBar } from '../../components/ui/misc'
import type { Booking } from '../../data'
import { fmtDate, inr, inrCompact, plural } from '../../lib/format'
import { useDemo } from '../../store'
import { useVendorPortal } from './useVendorPortal'

export default function VendorPayments() {
  const { vendor, bookings, eventOf, paidOn } = useVendorPortal()
  const confirmed = bookings.filter((b) => b.status === 'Confirmed').toSorted((a, b) => eventOf(b.eventId).start.localeCompare(eventOf(a.eventId).start))
  const booked = confirmed.reduce((s, b) => s + b.amount, 0)
  const received = confirmed.reduce((s, b) => s + paidOn(b), 0)
  const payouts = confirmed.flatMap((b) => b.payouts.map((p) => ({ p, b }))).toSorted((x, y) => y.p.date.localeCompare(x.p.date))
  const missing = confirmed.filter((b) => !b.bill).length

  return (
    <>
      <PageHeader title="Invoices & payouts" subtitle={`${vendor.name} · amounts are before GST; add GST on your invoice`} />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={HandCoins} label="Confirmed work" value={inrCompact(booked)} />
        <MiniStat icon={Wallet} label="Received" value={inrCompact(received)} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={IndianRupee} label="Still to be paid" value={inrCompact(booked - received)} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={FileUp} label="Invoices to upload" value={missing} tone={missing ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'} />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="By booking" subtitle="40% is paid when a booking is confirmed and the rest after the event, once your invoice is in" className="xl:col-span-2">
          <ul className="divide-y divide-line">
            {confirmed.map((b) => (
              <BookingRow key={b.id} booking={b} />
            ))}
          </ul>
        </Card>
        <Card title="Payouts received" subtitle={plural(payouts.length, 'bank transfer')}>
          <ul className="divide-y divide-line">
            {payouts.map(({ p, b }) => (
              <li key={b.id + p.ref} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{eventOf(b.eventId).name}</p>
                  <p className="truncate text-xs text-muted">
                    {fmtDate(p.date)} · {p.ref}
                  </p>
                </div>
                <p className="text-sm font-bold tabular-nums text-emerald-700">{inr(p.amount)}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  )
}

function BookingRow({ booking: b }: { booking: Booking }) {
  const { update } = useDemo()
  const { vendor, eventOf, paidOn } = useVendorPortal()
  const ev = eventOf(b.eventId)
  const paid = paidOn(b)
  const upload = (file?: File) => {
    if (!file) return
    update((d) => {
      uploadVendorBill(d, b.id, file.name)
      notify(d, { role: 'staff', kind: 'payment', title: `${vendor.name} uploaded invoice ${file.name} for ${ev.name}`, link: '/billing' })
    })
    toast.success('Invoice uploaded', { description: `${file.name} is with the accounts team (the demo keeps the file name only).` })
  }
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <div className="min-w-0 flex-1 basis-52">
        <p className="truncate text-sm font-semibold">{ev.name}</p>
        <p className="truncate text-xs text-muted">
          {b.service} · {fmtDate(ev.start)}
        </p>
      </div>
      <div className="w-36">
        <p className="text-right text-sm font-bold tabular-nums">{inr(b.amount)}</p>
        <ProgressBar value={(paid / b.amount) * 100} className="mt-1" barClassName="bg-emerald-500" />
        <p className="mt-0.5 text-right text-[11px] text-muted">{paid >= b.amount ? 'Paid in full' : `${inr(b.amount - paid)} to come`}</p>
      </div>
      <div className="flex w-full justify-end sm:w-52">
        {b.bill ? (
          <p className="flex min-w-0 items-center gap-2 text-xs">
            <FileCheck2 className="size-4 shrink-0 text-emerald-600" />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{b.bill.file}</span>
              <span className="block text-muted">Uploaded {fmtDate(b.bill.at)}</span>
            </span>
          </p>
        ) : (
          <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-semibold ring-1 ring-line transition focus-within:ring-2 focus-within:ring-brand-500 hover:bg-panel">
            <FileUp className="size-4" /> Upload invoice
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
          </label>
        )}
      </div>
    </li>
  )
}
