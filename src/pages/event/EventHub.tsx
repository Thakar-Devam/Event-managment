import { ArrowLeft, CalendarDays, Check, Clock, IndianRupee, Lock, PartyPopper, Users, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '../../components/layout/PageHeader'
import { Gate } from '../../components/shared/Gate'
import { Badge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/misc'
import { stageTone } from '../../components/ui/tones'
import type { EventItem } from '../../data'
import { LIFECYCLE } from '../../data/planning'
import { cn } from '../../lib/cn'
import { clientLabel, daysUntil, fmtDate, fmtDay, inrCompact, plural, relDays } from '../../lib/format'
import { invoicePaid, withGst } from '../../lib/money'
import { useDemo } from '../../store'
import Budget from './Budget'
import CateringTab from './CateringTab'
import Closure from './Closure'
import DesignTab from './DesignTab'
import Logistics from './Logistics'
import Overview from './Overview'
import Payments from './Payments'
import Planning from './Planning'
import RentalsTab from './RentalsTab'
import Review from './Review'
import RunSheet from './RunSheet'
import StaffTab from './StaffTab'
import VendorsTab from './VendorsTab'
import VenueTab from './VenueTab'

const HUB: { phase: string; tabs: { id: string; label: string }[] }[] = [
  {
    phase: 'Plan',
    tabs: [
      { id: 'overview', label: 'Overview' },
      { id: 'planning', label: 'Planning' },
      { id: 'design', label: 'Design' },
      { id: 'review', label: 'Client review' },
      { id: 'quote', label: 'Budget & quote' },
    ],
  },
  {
    phase: 'Arrange',
    tabs: [
      { id: 'vendors', label: 'Vendors' },
      { id: 'venue', label: 'Venue' },
      { id: 'catering', label: 'Catering' },
      { id: 'rentals', label: 'Rentals' },
      { id: 'staff', label: 'Staff' },
    ],
  },
  {
    phase: 'Execute',
    tabs: [
      { id: 'logistics', label: 'Logistics' },
      { id: 'runsheet', label: 'Run sheet' },
      { id: 'payments', label: 'Payments' },
      { id: 'closure', label: 'Closure' },
    ],
  },
]

export default function EventHub() {
  const { id, tab } = useParams()
  const { db } = useDemo()
  const ev = db.events.find((e) => e.id === id)

  if (!ev) {
    return (
      <>
        <PageHeader title="Event" />
        <Card>
          <EmptyState icon={PartyPopper} title="Event not found" action={<ButtonLink to="/events">All events</ButtonLink>}>
            Demo data resets on refresh, so events created earlier are gone.
          </EmptyState>
        </Card>
      </>
    )
  }

  const current = tab && HUB.some((g) => g.tabs.some((t) => t.id === tab)) ? tab : 'overview'
  const client = db.clients.find((c) => c.id === ev.clientId)
  const quoteApproved = db.quotes.some((q) => q.eventId === ev.id && q.status === 'Approved')
  const advance = db.invoices.find((i) => i.eventId === ev.id && i.title.startsWith('Advance'))
  const advancePaid = !!advance && invoicePaid(advance) > 0
  const locked = ev.stage === 'Plan'

  const content: Record<string, ReactNode> = {
    overview: <Overview ev={ev} />,
    planning: <Planning ev={ev} />,
    design: <DesignTab ev={ev} />,
    review: <Review ev={ev} />,
    quote: <Budget ev={ev} />,
    vendors: <VendorsTab ev={ev} />,
    venue: <VenueTab ev={ev} />,
    catering: <CateringTab ev={ev} />,
    rentals: <RentalsTab ev={ev} />,
    staff: <StaffTab ev={ev} />,
    logistics: <Logistics ev={ev} />,
    runsheet: <RunSheet ev={ev} />,
    payments: <Payments ev={ev} />,
    closure: <Closure ev={ev} />,
  }

  return (
    <>
      <PageHeader
        title={ev.name}
        subtitle={`${client ? clientLabel(client) : ''} · ${ev.venue}, ${ev.city}`}
        actions={
          <ButtonLink to="/events" variant="secondary" size="sm">
            <ArrowLeft className="size-4" /> Events
          </ButtonLink>
        }
      />
      <Banner ev={ev} />

      <Card className="mt-5" title="Event lifecycle" subtitle={`Step ${ev.step} of 11 · ${LIFECYCLE[ev.step - 1]?.label}`} action={<Badge tone={stageTone[ev.stage]}>{ev.stage}</Badge>}>
        <Stepper step={ev.step} locked={locked} />
        {locked && (
          <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            <Lock className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 basis-60">Vendor booking unlocks once the client approves the quote and the advance is paid.</span>
            <Gate ok={quoteApproved} label="Quote approved" to={`/events/${ev.id}/quote`} />
            <Gate ok={advancePaid} label="Advance paid" to={`/events/${ev.id}/payments`} />
          </div>
        )}
      </Card>

      <nav aria-label="Event sections" className="scroll-thin no-print mt-5 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5">
        {HUB.map((g, gi) => (
          <div key={g.phase} className={cn('flex shrink-0 items-center gap-1', gi > 0 && 'ml-1 border-l border-line pl-2')}>
            <span className="px-2 text-[10px] font-bold uppercase tracking-wider text-muted">{g.phase}</span>
            {g.tabs.map((t) => (
              <Link
                key={t.id}
                to={`/events/${ev.id}/${t.id}`}
                aria-current={current === t.id ? 'page' : undefined}
                className={cn('flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition', current === t.id ? 'bg-brand-600 text-white shadow-brand' : 'text-ink/70 hover:bg-canvas')}
              >
                {locked && g.phase === 'Arrange' && <Lock className="size-3" />}
                {t.label}
              </Link>
            ))}
          </div>
        ))}
      </nav>

      <div className="mt-5">{content[current]}</div>
    </>
  )
}

function Banner({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const owner = db.staff.find((s) => s.id === ev.ownerId)
  const live = daysUntil(ev.start) <= 0 && daysUntil(ev.end) >= 0
  const multiDay = ev.end.slice(0, 10) !== ev.start.slice(0, 10)
  const facts: [LucideIcon, string, string][] = [
    [CalendarDays, 'Dates', multiDay ? `${fmtDay(ev.start)} – ${fmtDate(ev.end)}` : fmtDate(ev.start)],
    [Clock, 'Countdown', ev.stage === 'Completed' ? 'Completed' : live ? 'Live now' : relDays(ev.start)],
    [Users, 'Guests', `${ev.guests} · ${plural(ev.subEvents.length, 'function')}`],
    [IndianRupee, 'Contract value', ev.taxable ? `${inrCompact(withGst(ev.taxable, ev.interState).total)} incl. GST` : 'Quote pending'],
  ]
  return (
    <section className="relative overflow-hidden rounded-3xl bg-ink text-white">
      <img src={ev.cover} alt="" className="absolute inset-0 size-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-linear-to-r from-black/75 via-black/45 to-black/10" />
      <div className="relative flex min-h-56 flex-col justify-between gap-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={live ? 'solid' : stageTone[ev.stage]} dot>
            {live ? 'Live now' : ev.stage}
          </Badge>
          <Badge tone="white">{ev.type}</Badge>
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold backdrop-blur">{ev.theme}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {facts.map(([Icon, label, value]) => (
            <div key={label} className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs text-white/70">
                <Icon className="size-3.5" /> {label}
              </p>
              <p className="mt-1 text-[15px] font-semibold sm:text-base">{value}</p>
            </div>
          ))}
          {owner && (
            <div className="col-span-2 min-w-0 lg:col-span-1">
              <p className="text-xs text-white/70">Lead planner</p>
              <p className="mt-1 text-[15px] font-semibold sm:text-base">{owner.name}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function Stepper({ step, locked }: { step: number; locked: boolean }) {
  const phases = [
    { label: 'Plan', span: 'col-span-6', bar: 'bg-violet-200' },
    { label: 'Arrange', span: 'col-span-3', bar: 'bg-amber-200' },
    { label: 'Execute', span: 'col-span-2', bar: 'bg-brand-200' },
  ]
  const scroller = useRef<HTMLDivElement>(null)
  // on narrow screens, bring the current step into view inside the scroller (not the page)
  useEffect(() => {
    const box = scroller.current
    const now = box?.querySelector<HTMLElement>('[data-current]')
    if (box && now) box.scrollLeft = now.offsetLeft - box.clientWidth / 2 + now.offsetWidth / 2
  }, [step])
  return (
    <div ref={scroller} className="scroll-thin relative -mx-5 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6">
      <div className="grid min-w-[52rem] grid-cols-11 gap-y-3">
        {phases.map((p) => (
          <div key={p.label} className={cn(p.span, 'px-1')}>
            <div className={cn('h-1.5 rounded-full', p.bar)} />
            <p className="mt-1.5 text-xs font-bold uppercase tracking-wider text-muted">{p.label}</p>
          </div>
        ))}
        {LIFECYCLE.map((s) => {
          const done = s.n < step || step === 11
          const now = s.n === step && step !== 11
          const isLocked = locked && s.n >= 7
          return (
            <div key={s.n} data-current={s.n === step || undefined} className="relative flex flex-col items-center px-1 text-center">
              {s.n > 1 && <span className={cn('absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2', s.n <= step ? 'bg-brand-500' : 'bg-line')} />}
              <span
                className={cn(
                  'relative z-10 grid size-8 place-items-center rounded-full text-xs font-bold', // above the next step's connector line
                  done && 'bg-brand-600 text-white',
                  now && 'bg-white text-brand-700 ring-4 ring-brand-200 outline-2 outline-brand-600',
                  !done && !now && 'bg-canvas text-muted',
                )}
              >
                {done ? <Check className="size-4" /> : isLocked ? <Lock className="size-3.5" /> : s.n}
              </span>
              <span className={cn('mt-2 text-xs leading-tight', now ? 'font-bold text-ink' : done ? 'font-medium text-ink/80' : 'text-muted')}>{s.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
