import { Flag, IndianRupee, PartyPopper } from 'lucide-react'
import { PageHeader } from '../components/layout/PageHeader'
import { MonthCalendar, type CalEntry, type CalKind } from '../components/shared/MonthCalendar'
import { dayKey, fmtTime, inrCompact } from '../lib/format'
import { invoiceBalance } from '../lib/money'
import { useDemo } from '../store'

type Kind = 'event' | 'milestone' | 'payment'

const KINDS: Record<Kind, CalKind> = {
  event: { label: 'Functions', icon: PartyPopper, chip: 'bg-brand-100 text-brand-800', dot: 'bg-brand-500' },
  milestone: { label: 'Milestones', icon: Flag, chip: 'bg-violet-100 text-violet-800', dot: 'bg-violet-500' },
  payment: { label: 'Payments due', icon: IndianRupee, chip: 'bg-amber-100 text-amber-900', dot: 'bg-amber-500' },
}

export default function Calendar() {
  const { db } = useDemo()
  const eventName = (id: string) => db.events.find((e) => e.id === id)?.name ?? ''
  const entries: CalEntry<Kind>[] = [
    ...db.events.flatMap((e) =>
      (e.subEvents.length ? e.subEvents : [{ name: e.name, date: e.start }]).map((s, i) => ({ key: `${e.id}-${i}`, day: dayKey(s.date), kind: 'event' as const, title: s.name, sub: `${fmtTime(s.date)} · ${e.name}`, to: `/events/${e.id}` })),
    ),
    ...db.tasks.filter((t) => t.milestone && !t.done).map((t) => ({ key: t.id, day: dayKey(t.due), kind: 'milestone' as const, title: t.title, sub: eventName(t.eventId), to: `/events/${t.eventId}/planning` })),
    ...db.invoices.filter((i) => invoiceBalance(i) > 0).map((i) => ({ key: i.id, day: dayKey(i.due), kind: 'payment' as const, title: `${i.title} due`, sub: `${inrCompact(invoiceBalance(i))} · ${eventName(i.eventId)}`, to: '/billing' })),
  ]

  return (
    <>
      <PageHeader title="Calendar" subtitle="Functions, milestones and payment due dates across all events" />
      <MonthCalendar kinds={KINDS} entries={entries} />
    </>
  )
}
