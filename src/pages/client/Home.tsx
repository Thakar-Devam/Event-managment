import { ArrowRight, Check, FileSignature, IndianRupee, MapPin, MessagesSquare, Palette, Phone, UsersRound, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '../../components/layout/PageHeader'
import { Avatar } from '../../components/ui/Avatar'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ProgressBar } from '../../components/ui/misc'
import { LIFECYCLE } from '../../data/planning'
import { cn } from '../../lib/cn'
import { daysUntil, fmtDate, fmtDay, fmtTime, fmtWeekday, inr, plural } from '../../lib/format'
import { invoiceBalance, invoicePaid, quoteTotals, withGst } from '../../lib/money'
import { useClientPortal } from './useClientPortal'

interface Todo {
  icon: LucideIcon
  title: string
  sub: string
  to: string
}

export default function ClientHome() {
  const { db, ev, client, planner, quote, plannerThread } = useClientPortal()
  const approved = quote?.status === 'Approved'
  const invoices = db.invoices.filter((i) => i.eventId === ev.id)
  const toReview = db.designs.filter((x) => x.eventId === ev.id && x.status === 'Shared')
  const awaiting = db.guests.filter((g) => g.eventId === ev.id && g.rsvp === 'Awaiting')
  const contract = ev.taxable ? withGst(ev.taxable, ev.interState).total : 0
  const paid = invoices.reduce((s, i) => s + invoicePaid(i), 0)
  const days = daysUntil(ev.start)
  const team = ev.team.filter((id) => id !== planner.id).flatMap((id) => db.staff.filter((s) => s.id === id))

  const todo: Todo[] = []
  if (quote?.status === 'Sent') todo.push({ icon: FileSignature, title: `Approve quote v${quote.version}`, sub: `${inr(quoteTotals(quote.lines, quote.discountPct, quote.interState).total)} incl. GST`, to: '/client/payments' })
  // the advance is payable once the quote is approved (spec: nothing is booked before both)
  invoices
    .filter((i) => invoiceBalance(i) > 0 && (approved || !i.title.startsWith('Advance')))
    .forEach((i) => todo.push({ icon: IndianRupee, title: `Pay: ${i.title}`, sub: `${inr(invoiceBalance(i))} · due ${fmtDate(i.due)}`, to: '/client/payments' }))
  if (toReview.length) todo.push({ icon: Palette, title: `Review ${plural(toReview.length, 'design option')}`, sub: [...new Set(toReview.map((x) => x.subEvent))].join(', '), to: '/client/designs' })
  if (awaiting.length) todo.push({ icon: UsersRound, title: `${plural(awaiting.length, 'invitation')} still awaiting a reply`, sub: 'Send reminders from your guest list', to: '/client/guests' })

  return (
    <>
      <PageHeader title={`Welcome back, ${client.name.split(' ')[0]}`} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <section className="relative overflow-hidden rounded-3xl text-white xl:col-span-2">
          <img src={ev.cover} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/5" />
          <div className="relative flex min-h-72 flex-col p-6 sm:p-8">
            <span className="w-fit rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-ink">{days > 0 ? `${plural(days, 'day')} to go` : days === 0 ? 'It’s today!' : 'Thank you for celebrating with us'}</span>
            <div className="mt-auto pt-16">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{ev.name}</h2>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-white/85">
                <MapPin className="size-4 shrink-0" /> {ev.venue}
              </p>
              <p className="mt-0.5 text-sm text-white/85">
                {fmtDate(ev.start)} – {fmtDate(ev.end)} · {ev.guests} guests · {ev.theme}
              </p>
            </div>
          </div>
        </section>

        <Card title="Your planner">
          <div className="flex items-center gap-3">
            <Avatar name={planner.name} size="lg" />
            <div className="min-w-0">
              <p className="font-bold">{planner.name}</p>
              <p className="text-sm text-muted">{planner.role}</p>
              <p className="text-sm tabular-nums">{planner.phone}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ButtonLink to={plannerThread ? `/client/messages?thread=${plannerThread}` : '/client/messages'}>
              <MessagesSquare className="size-4" /> Message
            </ButtonLink>
            <a href={`tel:${planner.phone.replaceAll(' ', '')}`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold ring-1 ring-line transition hover:bg-panel">
              <Phone className="size-4" /> Call
            </a>
          </div>
          {team.length > 0 && (
            <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
              {team.map((s) => (
                <li key={s.id} className="flex items-center gap-3 text-sm">
                  <Avatar name={s.name} size="sm" />
                  <span className="min-w-0">
                    <span className="block font-semibold">{s.name}</span>
                    <span className="block text-xs text-muted">{s.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title="Needs you" subtitle={todo.length ? `${plural(todo.length, 'thing')} waiting on you` : undefined} className="xl:col-span-2">
          {todo.length ? (
            <ul className="divide-y divide-line">
              {todo.map((t) => (
                <li key={t.title}>
                  <Link to={t.to} className="group flex items-center gap-3 py-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                      <t.icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold group-hover:text-brand-700">{t.title}</span>
                      <span className="block truncate text-xs text-muted">{t.sub}</span>
                    </span>
                    <ArrowRight className="size-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Check className="size-4 text-emerald-600" /> You’re all caught up. We’ll let you know when something needs you.
            </p>
          )}
        </Card>

        <Card title="Payments">
          {contract ? (
            <>
              <p className="text-sm text-muted">Paid so far</p>
              <p className="text-2xl font-bold tabular-nums">{inr(paid)}</p>
              <ProgressBar value={(paid / contract) * 100} className="mt-3" barClassName="bg-emerald-500" />
              <p className="mt-2 text-xs text-muted">of {inr(contract)} incl. GST</p>
            </>
          ) : (
            <p className="text-sm text-muted">Your payment plan appears once the quote is approved.</p>
          )}
          <ButtonLink to="/client/payments" variant="secondary" className="mt-4 w-full">
            Quote & payments
          </ButtonLink>
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Your functions">
          <ul className="divide-y divide-line">
            {ev.subEvents.map((f) => (
              <li key={f.name} className="flex items-center gap-4 py-3">
                <span className="grid w-16 shrink-0 rounded-2xl bg-brand-50 py-2 text-center text-brand-700">
                  <span className="text-[11px] font-semibold uppercase">{fmtWeekday(f.date)}</span>
                  <span className="text-sm font-bold">{fmtDay(f.date)}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{f.name}</span>
                  <span className="block text-sm text-muted">
                    {fmtTime(f.date)} · {f.area}
                  </span>
                </span>
                <span className="text-sm text-muted">{f.guests} guests</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Your wedding journey" subtitle={`Step ${ev.step} of ${LIFECYCLE.length}: ${LIFECYCLE[ev.step - 1]?.label}`}>
          <ol className="space-y-2">
            {LIFECYCLE.map((s) => {
              const done = s.n < ev.step
              const now = s.n === ev.step
              return (
                <li key={s.n} className="flex items-center gap-3 text-sm">
                  <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold', done ? 'bg-emerald-100 text-emerald-700' : now ? 'bg-brand-600 text-white' : 'bg-canvas text-muted')}>
                    {done ? <Check className="size-4" /> : s.n}
                  </span>
                  <span className={cn(now ? 'font-bold' : done ? 'text-ink/70' : 'text-muted')}>{s.label}</span>
                  {now && <span className="ml-auto rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">Now</span>}
                </li>
              )
            })}
          </ol>
        </Card>
      </div>
    </>
  )
}
