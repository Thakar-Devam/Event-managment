import { AlertTriangle, Check, IdCard, IndianRupee, PartyPopper, Plane, Printer, Wallet, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { attendanceOn, dutyDays, eventDays, payPayroll, payslipFor, setAttendance, setLeaveStatus } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { MiniStat, Tabs } from '../components/ui/misc'
import { leaveTone } from '../components/ui/tones'
import type { AttendanceStatus } from '../data'
import { cn } from '../lib/cn'
import { addMonths, dayKey, daysUntil, fmtDate, fmtDay, fmtMonthYear, fmtTime, fmtWeekday, inputDate, inr, inrCompact, inrWords, plural } from '../lib/format'
import { EVENT_DAY_ALLOWANCE } from '../lib/money'
import { useDemo } from '../store'

type TabId = 'team' | 'attendance' | 'shifts' | 'leave' | 'payroll'

export default function StaffPayroll() {
  const { db } = useDemo()
  const [tab, setTab] = useState<TabId>('team')
  const [slip, setSlip] = useState<string>()
  const today = inputDate(0)
  const month = addMonths(today.slice(0, 7), -1)
  const pending = db.leaves.filter((l) => l.status === 'Pending').length

  return (
    <>
      <div className="print:hidden">
        <PageHeader title="Staff, Attendance & Payroll" />
        <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <MiniStat icon={IdCard} label="Employees" value={db.staff.length} />
          <MiniStat icon={PartyPopper} label="On an event today" value={db.staff.filter((s) => attendanceOn(db, s.id, today) === 'On event').length} tone="bg-sky-100 text-sky-700" />
          <MiniStat icon={Plane} label="Leave requests to review" value={pending} tone="bg-amber-100 text-amber-800" />
          <MiniStat icon={Wallet} label="Monthly salaries" value={inrCompact(db.staff.reduce((s, x) => s + x.salary, 0))} tone="bg-emerald-100 text-emerald-700" />
        </div>
        <Tabs<TabId>
          className="mb-5"
          tabs={[
            { id: 'team', label: 'Team' },
            { id: 'attendance', label: 'Attendance' },
            { id: 'shifts', label: 'Event shifts' },
            { id: 'leave', label: 'Leave', count: pending },
            { id: 'payroll', label: 'Payroll' },
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'team' && <Team />}
        {tab === 'attendance' && <Attendance />}
        {tab === 'shifts' && <Shifts />}
        {tab === 'leave' && <LeaveRequests />}
        {tab === 'payroll' && <Payroll month={month} onSlip={setSlip} />}
        <Modal
          open={!!slip}
          onClose={() => setSlip(undefined)}
          title={`Payslip · ${fmtMonthYear(month)}`}
          size="lg"
          footer={
            <Button onClick={() => window.print()}>
              <Printer className="size-4" /> Print / PDF
            </Button>
          }
        >
          {slip && <PayslipDoc staffId={slip} month={month} />}
        </Modal>
      </div>
      {slip && <PayslipDoc staffId={slip} month={month} className="hidden text-black print:block" />}
    </>
  )
}

/** Shifts on functions that haven't happened yet. */
function upcomingShifts(db: ReturnType<typeof useDemo>['db'], staffId: string) {
  return db.shifts.filter((s) => s.staffId === staffId && db.events.find((e) => e.id === s.eventId)?.subEvents.some((f) => f.name === s.subEvent && daysUntil(f.date) >= 0)).length
}

function Team() {
  const { db } = useDemo()
  return (
    <Card>
      <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[52rem] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="py-2 font-semibold">Employee</th>
              <th className="py-2 font-semibold">Department</th>
              <th className="py-2 font-semibold">Phone</th>
              <th className="py-2 font-semibold">Joined</th>
              <th className="py-2 text-right font-semibold">Upcoming shifts</th>
              <th className="py-2 text-right font-semibold">Salary / month</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {db.staff.map((s) => (
              <tr key={s.id}>
                <td className="py-3 pr-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} size="sm" />
                    <div className="min-w-0">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-muted">{s.role}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-3">
                  <Badge>{s.dept}</Badge>
                </td>
                <td className="py-3 pr-3 tabular-nums">{s.phone}</td>
                <td className="py-3 pr-3">{fmtDate(s.joined)}</td>
                <td className="py-3 text-right tabular-nums">{upcomingShifts(db, s.id)}</td>
                <td className="py-3 text-right font-semibold tabular-nums">{inr(s.salary)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

const CODES: Record<AttendanceStatus, [code: string, cls: string]> = {
  Present: ['P', 'bg-emerald-50 text-emerald-700'],
  'On event': ['E', 'bg-brand-600 text-white'],
  'Half day': ['H', 'bg-amber-100 text-amber-800'],
  Absent: ['A', 'bg-rose-100 text-rose-700'],
  Leave: ['L', 'bg-violet-100 text-violet-700'],
  'Weekly off': ['–', 'bg-canvas text-muted'],
}
/** Clicking a day cycles through the corrections. */
const NEXT: Record<AttendanceStatus, AttendanceStatus> = { Present: 'Absent', Absent: 'Half day', 'Half day': 'Leave', Leave: 'Present', 'On event': 'Present', 'Weekly off': 'Present' }

function Attendance() {
  const { db, update } = useDemo()
  const days = Array.from({ length: 14 }, (_, i) => inputDate(i - 13))
  return (
    <Card title="Last 14 days" subtitle="Event days come from shifts and leave from approved requests. Click a day to correct it.">
      <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[50rem] text-sm">
          <thead>
            <tr className="text-xs text-muted">
              <th className="py-2 pr-3 text-left font-semibold">Employee</th>
              {days.map((d) => (
                <th key={d} className="px-0.5 py-2 text-center font-semibold">
                  <span className="block text-[10px] uppercase">{fmtWeekday(`${d}T00:00`).slice(0, 2)}</span>
                  {Number(d.slice(8))}
                </th>
              ))}
              <th className="py-2 pl-3 text-right font-semibold">Days worked</th>
            </tr>
          </thead>
          <tbody>
            {db.staff.map((s) => {
              const duty = dutyDays(db, s.id)
              const marks = days.map((d) => attendanceOn(db, s.id, d, duty))
              const worked = marks.filter((m) => m === 'Present' || m === 'On event').length + marks.filter((m) => m === 'Half day').length / 2
              return (
                <tr key={s.id}>
                  <td className="py-1 pr-3">
                    <p className="truncate font-semibold">{s.name}</p>
                  </td>
                  {days.map((d, i) => {
                    const [code, cls] = CODES[marks[i]]
                    return (
                      <td key={d} className="px-0.5 py-1 text-center">
                        <button
                          type="button"
                          aria-label={`${s.name}, ${fmtDay(`${d}T00:00`)}: ${marks[i]}`}
                          title={marks[i]}
                          onClick={() => update((x) => setAttendance(x, s.id, d, NEXT[marks[i]]))}
                          className={cn('grid size-8 place-items-center rounded-lg text-xs font-bold transition hover:ring-2 hover:ring-brand-300', cls)}
                        >
                          {code}
                        </button>
                      </td>
                    )
                  })}
                  <td className="py-1 pl-3 text-right font-semibold tabular-nums">{worked}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
        {(Object.entries(CODES) as [AttendanceStatus, [string, string]][]).map(([label, [code, cls]]) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={cn('grid size-5 place-items-center rounded-md text-[10px] font-bold', cls)}>{code}</span> {label}
          </span>
        ))}
      </p>
    </Card>
  )
}

function Shifts() {
  const { db } = useDemo()
  const fns = db.events
    .filter((e) => e.stage !== 'Completed')
    .flatMap((ev) => ev.subEvents.filter((f) => daysUntil(f.date) >= 0 && daysUntil(f.date) <= 45).map((f) => ({ ev, f })))
    .toSorted((a, b) => a.f.date.localeCompare(b.f.date))
  return (
    <Card title="Upcoming shifts" subtitle="Functions in the next 45 days and who works them">
      <ul className="divide-y divide-line">
        {fns.map(({ ev, f }) => {
          const crew = db.shifts.filter((s) => s.eventId === ev.id && s.subEvent === f.name).flatMap((s) => db.staff.filter((x) => x.id === s.staffId))
          const covered = crew.some((s) => s.dept === 'Operations')
          return (
            <li key={ev.id + f.name} className="flex flex-wrap items-center gap-3 py-3">
              <div className="w-20 shrink-0">
                <p className="text-sm font-bold">{fmtDay(f.date)}</p>
                <p className="text-xs text-muted">{fmtTime(f.date)}</p>
              </div>
              <div className="min-w-0 flex-1 basis-56">
                <Link to={`/events/${ev.id}/staff`} className="block truncate text-sm font-semibold hover:text-brand-700">
                  {f.name} · {ev.name}
                </Link>
                <p className="truncate text-xs text-muted">
                  {f.area}, {ev.venue}
                </p>
              </div>
              <div className="flex -space-x-1.5">
                {crew.slice(0, 5).map((s) => (
                  <Avatar key={s.id} name={s.name} size="xs" className="ring-2 ring-white" />
                ))}
                {crew.length > 5 && <span className="grid size-7 place-items-center rounded-full bg-canvas text-[10px] font-bold ring-2 ring-white">+{crew.length - 5}</span>}
              </div>
              <Badge tone={covered ? 'green' : 'amber'}>{covered ? `${crew.length} staff` : crew.length ? 'Needs crew' : 'Unassigned'}</Badge>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function LeaveRequests() {
  const { db, update } = useDemo()
  const leaves = db.leaves.toSorted((a, b) => Number(b.status === 'Pending') - Number(a.status === 'Pending') || b.from.localeCompare(a.from))
  return (
    <Card title="Leave requests" subtitle="Requests that clash with event shifts are flagged">
      <ul className="divide-y divide-line">
        {leaves.map((l) => {
          const s = db.staff.find((x) => x.id === l.staffId)
          const clashes = db.events.flatMap((e) => {
            const fns = e.subEvents.filter((f) => l.from <= dayKey(f.date) && dayKey(f.date) <= l.to && db.shifts.some((sh) => sh.staffId === l.staffId && sh.eventId === e.id && sh.subEvent === f.name))
            return fns.length ? [`${e.name} (${fns.map((f) => f.name).join(', ')})`] : []
          })
          const decide = (status: 'Approved' | 'Rejected') => {
            update((d) => setLeaveStatus(d, l.id, status))
            toast.success(`Leave ${status.toLowerCase()} for ${s?.name}`, { description: 'They are notified on WhatsApp (demo).' })
          }
          return (
            <li key={l.id} className="flex flex-wrap items-start gap-3 py-4">
              <Avatar name={s?.name ?? '?'} size="sm" />
              <div className="min-w-0 flex-1 basis-64">
                <p className="text-sm font-semibold">
                  {s?.name} <span className="font-normal text-muted">· {s?.role}</span>
                </p>
                <p className="text-sm">
                  {l.kind} leave, {fmtDay(`${l.from}T00:00`)}
                  {l.to !== l.from && ` – ${fmtDay(`${l.to}T00:00`)}`} ({plural(eventDays({ start: `${l.from}T00:00`, end: `${l.to}T00:00` }), 'day')})
                </p>
                <p className="text-xs text-muted">{l.reason}</p>
                {clashes.length > 0 && l.status !== 'Rejected' && (
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-amber-800">
                    <AlertTriangle className="mt-px size-3.5 shrink-0" /> Clashes with {clashes.join(', ')}
                  </p>
                )}
              </div>
              {l.status === 'Pending' ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="ghost" onClick={() => decide('Rejected')}>
                    <X className="size-4" /> Reject
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => decide('Approved')}>
                    <Check className="size-4" /> Approve
                  </Button>
                </div>
              ) : (
                <Badge tone={leaveTone[l.status]}>{l.status}</Badge>
              )}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Payroll({ month, onSlip }: { month: string; onSlip: (staffId: string) => void }) {
  const { db, update } = useDemo()
  const paid = db.payroll.find((p) => p.month === month)
  const rows = db.staff.map((s) => ({ s, p: payslipFor(db, s.id, month) }))
  const sum = (f: (p: (typeof rows)[number]['p']) => number) => rows.reduce((t, r) => t + f(r.p), 0)
  const pay = () => {
    update((d) => payPayroll(d, month))
    toast.success(`${fmtMonthYear(month)} payroll paid`, { description: `${inr(sum((p) => p.net))} to ${plural(rows.length, 'employee')} by bank transfer (demo).` })
  }
  return (
    <Card
      title={`Payroll for ${fmtMonthYear(month)}`}
      subtitle={`Salary, ₹${EVENT_DAY_ALLOWANCE.toLocaleString('en-IN')} per event day, and loss of pay for absences. No PF, ESI or TDS in this version.`}
      action={
        paid ? (
          <Badge tone="green">Paid {fmtDate(paid.paidOn)}</Badge>
        ) : (
          <Button size="sm" onClick={pay}>
            <IndianRupee className="size-4" /> Pay {inrCompact(sum((p) => p.net))}
          </Button>
        )
      }
    >
      <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[54rem] text-sm">
          <thead>
            <tr className="border-b border-line text-right text-xs text-muted">
              <th className="py-2 text-left font-semibold">Employee</th>
              <th className="py-2 font-semibold">Salary</th>
              <th className="py-2 font-semibold">Event days</th>
              <th className="py-2 font-semibold">Leave</th>
              <th className="py-2 font-semibold">Loss-of-pay days</th>
              <th className="py-2 font-semibold">Allowance</th>
              <th className="py-2 font-semibold">Deduction</th>
              <th className="py-2 font-semibold">Net pay</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-right tabular-nums">
            {rows.map(({ s, p }) => (
              <tr key={s.id}>
                <td className="py-2.5 text-left">
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-muted">{s.role}</p>
                </td>
                <td className="py-2.5">{inr(s.salary)}</td>
                <td className="py-2.5">{p.eventDays}</td>
                <td className="py-2.5">{p.leaveDays}</td>
                <td className={cn('py-2.5', p.lopDays > 0 && 'font-semibold text-rose-700')}>{p.lopDays}</td>
                <td className="py-2.5">{p.allowance ? inr(p.allowance) : '–'}</td>
                <td className="py-2.5">{p.lop ? `− ${inr(p.lop)}` : '–'}</td>
                <td className="py-2.5 font-bold">{inr(p.net)}</td>
                <td className="py-2.5 pl-3">
                  <Button size="sm" variant="ghost" onClick={() => onSlip(s.id)}>
                    Payslip
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-line text-right font-bold tabular-nums">
              <td className="py-3 text-left">Total</td>
              <td className="py-3">{inr(sum((p) => p.gross - p.allowance))}</td>
              <td className="py-3">{sum((p) => p.eventDays)}</td>
              <td className="py-3">{sum((p) => p.leaveDays)}</td>
              <td className="py-3">{sum((p) => p.lopDays)}</td>
              <td className="py-3">{inr(sum((p) => p.allowance))}</td>
              <td className="py-3">− {inr(sum((p) => p.lop))}</td>
              <td className="py-3">{inr(sum((p) => p.net))}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  )
}

function PayslipDoc({ staffId, month, className }: { staffId: string; month: string; className?: string }) {
  const { db } = useDemo()
  const s = db.staff.find((x) => x.id === staffId)
  if (!s) return null
  const p = payslipFor(db, staffId, month)
  const c = db.company
  const earnings: [string, number][] = [
    ['Basic', p.basic],
    ['House rent allowance', p.hra],
    ['Special allowance', p.special],
    [`Event-day allowance (${p.eventDays} × ${inr(EVENT_DAY_ALLOWANCE)})`, p.allowance],
  ]
  return (
    <article className={cn('text-sm', className)}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div>
          <p className="text-lg font-bold">{c.name}</p>
          <p className="text-xs text-muted">{c.address}</p>
        </div>
        <div className="text-right">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-700">Payslip</p>
          <p className="font-bold">{fmtMonthYear(month)}</p>
        </div>
      </header>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2 py-4 sm:grid-cols-3">
        {(
          [
            ['Employee', s.name],
            ['Employee ID', `KE-${s.id.slice(2).padStart(3, '0')}`],
            ['Role', `${s.role}, ${s.dept}`],
            ['Joined', fmtDate(s.joined)],
            ['Days in month', p.days],
            ['Loss-of-pay days', p.lopDays],
          ] as const
        ).map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <section className="rounded-2xl bg-panel p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Earnings</h3>
          {earnings.map(([k, v]) => (
            <p key={k} className="flex justify-between gap-3 py-0.5">
              <span>{k}</span>
              <span className="tabular-nums">{inr(v)}</span>
            </p>
          ))}
          <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 font-semibold">
            <span>Gross</span>
            <span className="tabular-nums">{inr(p.gross)}</span>
          </p>
        </section>
        <section className="rounded-2xl bg-panel p-4">
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Deductions</h3>
          <p className="flex justify-between gap-3 py-0.5">
            <span>Loss of pay ({plural(p.lopDays, 'day')})</span>
            <span className="tabular-nums">{inr(p.lop)}</span>
          </p>
          <p className="py-0.5 text-xs text-muted">No PF, ESI or TDS in this version.</p>
          <p className="mt-2 flex justify-between gap-3 border-t border-line pt-2 font-semibold">
            <span>Total deductions</span>
            <span className="tabular-nums">{inr(p.lop)}</span>
          </p>
        </section>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50 px-5 py-4">
        <span className="font-semibold">Net pay</span>
        <span className="text-2xl font-bold tabular-nums">{inr(p.net)}</span>
        <span className="w-full text-xs text-muted">{inrWords(p.net)}</span>
      </div>
    </article>
  )
}
