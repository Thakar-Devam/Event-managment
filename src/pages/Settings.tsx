import { CalendarDays, CreditCard, FileSpreadsheet, Lock, MessageCircle, ReceiptText, Save, Smartphone, Video, type LucideIcon } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { toast } from 'sonner'
import { nextNo, updateCompany } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, inputClass } from '../components/ui/form'
import { IconTile, Tabs } from '../components/ui/misc'
import { EVENT_TYPES, LEAD_SOURCES, PAY_MODES, VENDOR_CATEGORIES, type Staff } from '../data'
import { cn } from '../lib/cn'
import { fyLabel, plural } from '../lib/format'
import { GST_RATE, paymentSchedule } from '../lib/money'
import { useDemo } from '../store'

// shortcut: the role matrix, notification rules and integrations live in page state and gate nothing, move them to the store when a backend enforces them
type TabId = 'company' | 'roles' | 'setup' | 'tax' | 'alerts' | 'apps'

const ROLES = ['Admin', 'Sales', 'Planner', 'Procurement', 'Operations', 'Accounts', 'Client', 'Vendor'] as const
const DEPT_ROLE: Record<Staff['dept'], (typeof ROLES)[number]> = { Management: 'Admin', Sales: 'Sales', Planning: 'Planner', Design: 'Planner', Procurement: 'Procurement', Operations: 'Operations', Accounts: 'Accounts' }
// One letter per role, in ROLES order: F full, V view only, - no access.
const MATRIX: [module: string, access: string][] = [
  ['Leads & enquiries', 'FFV-----'],
  ['Clients', 'FFFVVV--'],
  ['Events & planning', 'FVFVVVV-'],
  ['Designs & client review', 'FVF-V-F-'],
  ['Quotations', 'FFFV-VV-'],
  ['Vendors & booking', 'F-FFVV-F'],
  ['Venues & catering', 'FVFFVV--'],
  ['Rentals & logistics', 'F-VFFV--'],
  ['Event-day run sheet', 'F-FVF--V'],
  ['Staff & payroll', 'F---VF--'],
  ['Billing & payments', 'FVVV-FVV'],
  ['Reports', 'FVV--F--'],
  ['Chat & calls', 'FFFFFFFF'],
  ['Settings', 'F-------'],
]
const ACCESS = { F: ['Full', 'bg-brand-100 text-brand-700'], V: ['View', 'bg-sky-100 text-sky-700'], '-': ['None', 'bg-canvas text-muted'] } as const
type Level = keyof typeof ACCESS
const NEXT: Record<Level, Level> = { F: 'V', V: '-', '-': 'F' }

const CHANNELS = [
  ['S', 'SMS'],
  ['W', 'WhatsApp'],
  ['E', 'Email'],
] as const
const ALERTS: [what: string, who: string, when: string, channels: string][] = [
  ['New enquiry', 'Sales team', 'As it arrives', 'WE'],
  ['Follow-up due', 'Lead owner', 'Morning of the day', 'W'],
  ['Quote shared', 'Client', 'When sent', 'WE'],
  ['Payment reminder', 'Client', '3 days before it is due', 'SWE'],
  ['Payment receipt', 'Client', 'When paid', 'WE'],
  ['Design ready for review', 'Client', 'When shared', 'W'],
  ['Booking request', 'Vendor', 'When sent', 'SW'],
  ['Vendor payout', 'Vendor', 'When paid', 'WE'],
  ['Event-day run sheet', 'Crew and vendors', '6 am on the day', 'W'],
  ['Feedback request', 'Client', 'Day after the event', 'WE'],
]

const APPS: { id: string; name: string; icon: LucideIcon; what: string; on: boolean }[] = [
  { id: 'pay', name: 'Razorpay', icon: CreditCard, what: 'Payment links on invoices: UPI, cards and net banking. Payments mark invoices paid.', on: true },
  { id: 'tally', name: 'Tally', icon: FileSpreadsheet, what: 'Sends invoices, payments received and vendor bills to your books every night.', on: true },
  { id: 'wa', name: 'WhatsApp Business', icon: MessageCircle, what: 'Reminders, receipts and event-day run sheets on WhatsApp.', on: true },
  { id: 'sms', name: 'SMS (DLT registered)', icon: Smartphone, what: 'Payment reminders and event-day alerts by SMS.', on: true },
  { id: 'irp', name: 'GST e-invoicing', icon: ReceiptText, what: 'Registers B2B invoices on the government portal (IRP) and prints the IRN and QR code.', on: false },
  { id: 'cal', name: 'Google Calendar', icon: CalendarDays, what: 'Puts shifts, site visits and tastings on each person’s own calendar.', on: false },
  { id: 'calls', name: 'Chat and video calls', icon: Video, what: 'The ready-made service behind Messages and voice and video calls.', on: true },
]

export default function Settings() {
  const [tab, setTab] = useState<TabId>('company')
  // kept here so switching tabs does not reset them
  const [matrix, setMatrix] = useState(() => MATRIX.map(([, a]) => [...a] as Level[]))
  const [alerts, setAlerts] = useState(() => new Set(ALERTS.flatMap(([what, , , c]) => [...c].map((ch) => `${what}:${ch}`))))
  const [apps, setApps] = useState(() => new Set(APPS.filter((a) => a.on).map((a) => a.id)))

  return (
    <>
      <PageHeader title="Settings" />
      <Tabs<TabId>
        className="mb-5"
        tabs={[
          { id: 'company', label: 'Company' },
          { id: 'roles', label: 'Users & roles' },
          { id: 'setup', label: 'Event setup' },
          { id: 'tax', label: 'Tax & invoices' },
          { id: 'alerts', label: 'Notifications' },
          { id: 'apps', label: 'Integrations' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'company' && <Company />}
      {tab === 'roles' && <Roles matrix={matrix} onCycle={(row, col) => setMatrix((m) => m.map((r, i) => (i === row ? r.map((x, j) => (j === col ? NEXT[x] : x)) : r)))} />}
      {tab === 'setup' && <EventSetup />}
      {tab === 'tax' && <TaxInvoices />}
      {tab === 'alerts' && <Alerts on={alerts} onToggle={(key) => setAlerts((s) => toggled(s, key))} />}
      {tab === 'apps' && <Integrations on={apps} onToggle={(id) => setApps((s) => toggled(s, id))} />}
    </>
  )
}

function toggled(s: Set<string>, key: string) {
  const n = new Set(s)
  if (n.has(key)) n.delete(key)
  else n.add(key)
  return n
}

function Company() {
  const { db, update } = useDemo()
  const c = db.company

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const get = (k: string) => String(f.get(k)).trim()
    const gstin = get('gstin').toUpperCase()
    const pan = get('pan').toUpperCase()
    // characters 3–12 of a GSTIN are the PAN
    if (gstin.slice(2, 12) !== pan) {
      toast.error('GSTIN and PAN do not match', { description: 'Characters 3 to 12 of the GSTIN are the PAN.' })
      return
    }
    const patch = { name: get('name'), short: get('short'), address: get('address'), city: get('city'), state: get('state'), stateCode: gstin.slice(0, 2), gstin, pan, phone: get('phone'), email: get('email') }
    update((d) => updateCompany(d, patch))
    toast.success('Company details saved', { description: 'New quotes and invoices use them straight away.' })
  }

  return (
    <Card title="Company details" subtitle="Printed on every quote, invoice and payslip" className="max-w-4xl">
      <form onSubmit={save} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Legal name">
          <input name="name" required defaultValue={c.name} className={inputClass} />
        </Field>
        <Field label="Short name" hint="Shown to clients and vendors in messages">
          <input name="short" required defaultValue={c.short} className={inputClass} />
        </Field>
        <Field label="Registered address" className="sm:col-span-2">
          <input name="address" required defaultValue={c.address} className={inputClass} />
        </Field>
        <Field label="City">
          <input name="city" required defaultValue={c.city} className={inputClass} />
        </Field>
        <Field label="State" hint="Clients in this state pay CGST + SGST, others IGST">
          <input name="state" required defaultValue={c.state} className={inputClass} />
        </Field>
        <Field label="GSTIN" hint="15 characters; the first two are the state code">
          <input name="gstin" required pattern="[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][1-9A-Za-z][Zz][0-9A-Za-z]" defaultValue={c.gstin} className={cn(inputClass, 'uppercase')} />
        </Field>
        <Field label="PAN">
          <input name="pan" required pattern="[A-Za-z]{5}[0-9]{4}[A-Za-z]" defaultValue={c.pan} className={cn(inputClass, 'uppercase')} />
        </Field>
        <Field label="Phone">
          <input name="phone" type="tel" required pattern="[+0-9 ]{10,16}" defaultValue={c.phone} className={inputClass} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required defaultValue={c.email} className={inputClass} />
        </Field>
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit">
            <Save className="size-4" /> Save changes
          </Button>
        </div>
      </form>
    </Card>
  )
}

function Roles({ matrix, onCycle }: { matrix: Level[][]; onCycle: (row: number, col: number) => void }) {
  const { db } = useDemo()
  return (
    <div className="grid grid-cols-1 gap-5">
      <Card title="What each role can do" subtitle="Click a cell to change it. Clients and vendors only ever see their own event or bookings.">
        <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
          <table className="w-full min-w-[46rem] text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="sticky left-0 bg-white py-2 pr-3 text-left font-semibold">Module</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-1 py-2 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      {r === 'Admin' && (
                        <>
                          <Lock className="size-3" />
                          <span className="sr-only">(locked)</span>
                        </>
                      )}
                      {r}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {MATRIX.map(([module], i) => (
                <tr key={module}>
                  <td className="sticky left-0 bg-white py-2 pr-3 font-medium">{module}</td>
                  {matrix[i].map((level, j) => {
                    const [label, tone] = ACCESS[level]
                    return (
                      <td key={ROLES[j]} className="px-1 py-1.5 text-center">
                        <button
                          type="button"
                          disabled={j === 0}
                          onClick={() => onCycle(i, j)}
                          aria-label={`${ROLES[j]}, ${module}: ${label}`}
                          className={cn('h-7 w-16 rounded-lg text-xs font-semibold transition hover:ring-2 hover:ring-brand-200 disabled:hover:ring-0', tone)}
                        >
                          {level === '-' ? '—' : label}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Team logins" subtitle={`${plural(db.staff.length, 'person', 'people')} at ${db.company.short}. ${plural(db.clients.length, 'client')} and ${plural(db.vendors.length, 'vendor')} log in to their own portals.`}>
        <ul className="grid grid-cols-1 gap-x-8 divide-y divide-line lg:grid-cols-2 lg:divide-y-0">
          {db.staff.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-2.5 lg:border-b lg:border-line">
              <Avatar name={s.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{s.name}</p>
                <p className="truncate text-xs text-muted">
                  {s.role} · {s.email}
                </p>
              </div>
              <Badge tone={DEPT_ROLE[s.dept] === 'Admin' ? 'brand' : 'gray'}>{DEPT_ROLE[s.dept]}</Badge>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}

function Chips({ items }: { items: [label: string, note?: string][] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map(([label, note]) => (
        <li key={label} className="rounded-xl bg-canvas px-3 py-1.5 text-sm font-medium">
          {label}
          {note && <span className="ml-1.5 text-xs font-normal text-muted">{note}</span>}
        </li>
      ))}
    </ul>
  )
}

function EventSetup() {
  const { db } = useDemo()
  const functions = [...new Set(db.events.flatMap((e) => e.subEvents.map((s) => s.name)))]
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card title="Event types" subtitle="Used in enquiries, events, the catalog and reports">
        <Chips items={EVENT_TYPES.map((t) => [t, plural(db.events.filter((e) => e.type === t).length, 'event')])} />
      </Card>
      <Card title="Lead sources" subtitle="Where enquiries come from, for the sales reports">
        <Chips items={LEAD_SOURCES.map((s) => [s, plural(db.leads.filter((l) => l.source === s).length, 'lead')])} />
      </Card>
      <Card title="Vendor categories" subtitle="How vendors are grouped when you shortlist and book">
        <Chips items={VENDOR_CATEGORIES.map((c) => [c, plural(db.vendors.filter((v) => v.category === c).length, 'vendor')])} />
      </Card>
      <Card title="Functions" subtitle="The function names used on your events so far">
        <Chips items={functions.map((f) => [f])} />
      </Card>
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold">{children}</dd>
    </div>
  )
}

function TaxInvoices() {
  const { db } = useDemo()
  const c = db.company
  const half = (GST_RATE * 100) / 2
  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <Card title="GST" subtitle="Worked out on every quote and invoice from the client's state">
        <dl className="divide-y divide-line text-sm">
          <Row label={`Clients in ${c.state}`}>
            CGST {half}% + SGST {half}%
          </Row>
          <Row label="Clients in other states">IGST {GST_RATE * 100}%</Row>
          <Row label="SAC code">{c.sac} · Event management services</Row>
          <Row label="GSTIN">{c.gstin}</Row>
          <Row label="Vendor bills">GST claimed back as input credit</Row>
        </dl>
      </Card>
      <Card title="Numbering" subtitle={`Restarts every financial year, April to March. This year is ${fyLabel()}.`}>
        <dl className="divide-y divide-line text-sm">
          <Row label="Next invoice">{nextNo('KE', db.invoices.map((i) => i.no))}</Row>
          <Row label="Next quote">{nextNo('Q', db.quotes.map((q) => q.no))}</Row>
          <Row label="Next rental order">{nextNo('RO', db.rentals.map((r) => r.no))}</Row>
        </dl>
      </Card>
      <Card title="Client payment schedule" subtitle="Applied to every confirmed event">
        <dl className="divide-y divide-line text-sm">
          {paymentSchedule(0).map((s) => (
            <Row key={s.label} label={s.label}>
              {s.pct}%
            </Row>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted">Vendor booking stays locked until the quote is approved and the advance is paid.</p>
      </Card>
      <Card title="Payment modes" subtitle="Offered on invoices and when recording a payment">
        <Chips items={PAY_MODES.map((m) => [m])} />
      </Card>
    </div>
  )
}

function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={onChange} className={cn('inline-flex h-6 w-10 shrink-0 items-center rounded-full transition', on ? 'bg-brand-600' : 'bg-gray-200')}>
      <span className={cn('size-5 rounded-full bg-white shadow transition', on ? 'translate-x-[18px]' : 'translate-x-0.5')} />
    </button>
  )
}

function Alerts({ on, onToggle }: { on: Set<string>; onToggle: (key: string) => void }) {
  return (
    <Card title="Automatic messages" subtitle="Who hears about what, and on which channel">
      <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th className="py-2 text-left font-semibold">Message</th>
              {CHANNELS.map(([, name]) => (
                <th key={name} className="w-24 py-2 font-semibold">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ALERTS.map(([what, who, when]) => (
              <tr key={what}>
                <td className="py-3 pr-3">
                  <p className="font-semibold">{what}</p>
                  <p className="text-xs text-muted">
                    {who} · {when}
                  </p>
                </td>
                {CHANNELS.map(([ch, name]) => (
                  <td key={ch} className="py-3 text-center">
                    <Switch on={on.has(`${what}:${ch}`)} onChange={() => onToggle(`${what}:${ch}`)} label={`${what} by ${name}`} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Integrations({ on, onToggle }: { on: Set<string>; onToggle: (id: string) => void }) {
  const flip = (a: (typeof APPS)[number]) => {
    onToggle(a.id)
    toast.success(on.has(a.id) ? `${a.name} disconnected` : `${a.name} connected`, { description: 'Demo: no real account is linked.' })
  }
  return (
    <>
      <p className="mb-4 text-sm text-muted">Demo: switching these on or off links no real account.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {APPS.map((a) => (
          <section key={a.id} className="flex flex-col rounded-3xl bg-white p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <IconTile icon={a.icon} />
              <Badge tone={on.has(a.id) ? 'green' : 'gray'} dot>
                {on.has(a.id) ? 'Connected' : 'Not connected'}
              </Badge>
            </div>
            <h2 className="font-bold">{a.name}</h2>
            <p className="mt-1 flex-1 text-sm text-muted">{a.what}</p>
            <Button variant={on.has(a.id) ? 'secondary' : 'primary'} size="sm" className="mt-4 self-start" onClick={() => flip(a)}>
              {on.has(a.id) ? 'Disconnect' : 'Connect'}
            </Button>
          </section>
        ))}
      </div>
    </>
  )
}
