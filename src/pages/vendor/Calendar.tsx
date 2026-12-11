import { Ban, CalendarCheck, CalendarClock, IndianRupee, Lock, LockOpen } from 'lucide-react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import { blockVendorDay, bookedFunctions, notify, unblockVendorDay } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { MonthCalendar, type CalEntry, type CalKind } from '../../components/shared/MonthCalendar'
import { Button } from '../../components/ui/Button'
import { inputSmClass } from '../../components/ui/form'
import { addHours, dayKey, daysUntil, fmtDate, fmtTime, inputDate, inrCompact } from '../../lib/format'
import { cn } from '../../lib/cn'
import { LOAD_IN_HOURS } from './Schedule'
import { useDemo } from '../../store'
import { useVendorPortal } from './useVendorPortal'

type Kind = 'job' | 'request' | 'payout' | 'blocked'

const KINDS: Record<Kind, CalKind> = {
  job: { label: 'Confirmed', icon: CalendarCheck, chip: 'bg-brand-100 text-brand-800', dot: 'bg-brand-500' },
  request: { label: 'Tentative', icon: CalendarClock, chip: 'bg-sky-100 text-sky-800', dot: 'bg-sky-500' },
  payout: { label: 'Payouts received', icon: IndianRupee, chip: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  blocked: { label: 'Blocked', icon: Ban, chip: 'bg-rose-100 text-rose-800', dot: 'bg-rose-500' },
}

export default function VendorCalendar() {
  const { update } = useDemo()
  const { db, vendor, bookings, eventOf } = useVendorPortal()
  const today = inputDate(0)

  const entries: CalEntry<Kind>[] = [
    ...bookings
      .filter((b) => b.status === 'Confirmed' || b.status === 'Requested')
      .flatMap((b) => {
        const ev = eventOf(b.eventId)
        const job = b.status === 'Confirmed'
        return bookedFunctions(ev, b.service).map((f, i) => ({
          key: `${b.id}-${i}`,
          day: dayKey(f.date),
          kind: job ? ('job' as const) : ('request' as const),
          title: f.name,
          sub: job ? `Load-in ${fmtTime(addHours(f.date, -LOAD_IN_HOURS))} · starts ${fmtTime(f.date)} · ${ev.name}` : `Awaiting your reply · ${b.service} · ${ev.name}`,
          // Schedule lists only events that haven't ended yet
          to: !job ? '/vendor' : daysUntil(ev.end) >= 0 ? '/vendor/schedule' : undefined,
        }))
      }),
    ...bookings.flatMap((b) =>
      b.payouts.map((p, i) => ({ key: `${b.id}-p${i}`, day: dayKey(p.date), kind: 'payout' as const, title: `${inrCompact(p.amount)} received`, sub: `${eventOf(b.eventId).name} · ${p.ref}`, to: '/vendor/payments' })),
    ),
    ...(vendor.blocked ?? []).map((x) => ({ key: `blk-${x.day}`, day: x.day, kind: 'blocked' as const, title: 'Unavailable', sub: x.reason })),
  ]

  const block = (day: string) => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const reason = String(new FormData(e.currentTarget).get('reason')).trim() || 'Unavailable'
    update((d) => {
      blockVendorDay(d, vendor.id, day, reason)
      notify(d, { role: 'staff', kind: 'booking', title: `${vendor.name} is unavailable on ${fmtDate(`${day}T12:00`)}: ${reason}`, link: `/vendors?open=${vendor.id}` })
    })
    toast.success('Day blocked', { description: `${db.company.short} can see you’re unavailable on ${fmtDate(`${day}T12:00`)}.` })
  }
  const unblock = (day: string) => {
    update((d) => {
      unblockVendorDay(d, vendor.id, day)
      notify(d, { role: 'staff', kind: 'booking', title: `${vendor.name} is free again on ${fmtDate(`${day}T12:00`)}`, link: `/vendors?open=${vendor.id}` })
    })
    toast.success('Day unblocked')
  }

  const dayExtra = (day: string) => {
    if (day < today) return null
    if (vendor.blocked?.some((x) => x.day === day))
      return (
        <Button size="sm" variant="secondary" className="mt-4 w-full" onClick={() => unblock(day)}>
          <LockOpen className="size-4" /> Unblock this day
        </Button>
      )
    if (entries.some((e) => e.day === day && e.kind === 'job')) return null
    return (
      <form key={day} onSubmit={block(day)} className="mt-4 flex gap-2 border-t border-line pt-4">
        <input name="reason" aria-label="Reason for blocking" placeholder="Reason, e.g. another client" className={cn(inputSmClass, 'min-w-0 flex-1')} />
        <Button type="submit" size="sm" variant="secondary">
          <Lock className="size-4" /> Block
        </Button>
      </form>
    )
  }

  return (
    <>
      <PageHeader title="Calendar" subtitle="Your confirmed functions, open requests, payouts and blocked days" />
      <MonthCalendar kinds={KINDS} entries={entries} dayExtra={dayExtra} />
    </>
  )
}
