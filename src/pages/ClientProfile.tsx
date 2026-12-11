import { ArrowLeft, CalendarDays, FileText, Mail, MapPin, MessagesSquare, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState, ProgressBar } from '../components/ui/misc'
import { invoiceTone, stageTone } from '../components/ui/tones'
import { clientLabel, fmtDate, inr, inrCompact, relDays } from '../lib/format'
import { invoiceBalance, invoicePaid, invoiceStatus, invoiceTotal } from '../lib/money'
import { useDemo } from '../store'

export default function ClientProfile() {
  const { id } = useParams()
  const { db } = useDemo()
  const c = db.clients.find((x) => x.id === id)

  if (!c) {
    return (
      <>
        <PageHeader title="Client" />
        <Card>
          <EmptyState icon={UserRound} title="Client not found" action={<ButtonLink to="/clients">Back to clients</ButtonLink>}>
            It may have been created in an earlier demo session. Data resets on refresh.
          </EmptyState>
        </Card>
      </>
    )
  }

  const events = db.events.filter((e) => e.clientId === c.id).toSorted((a, b) => b.start.localeCompare(a.start))
  const invoices = db.invoices.filter((i) => events.some((e) => e.id === i.eventId))
  const docs = db.docs.filter((d) => events.some((e) => e.id === d.eventId))
  const billed = invoices.reduce((s, i) => s + invoiceTotal(i), 0)
  const paid = invoices.reduce((s, i) => s + invoicePaid(i), 0)
  const staffName = (sid: string) => db.staff.find((s) => s.id === sid)?.name ?? ''

  return (
    <>
      <PageHeader
        title={clientLabel(c)}
        subtitle={`${c.type} client since ${fmtDate(c.since)}`}
        actions={
          <ButtonLink to="/clients" variant="secondary" size="sm">
            <ArrowLeft className="size-4" /> Clients
          </ButtonLink>
        }
      />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="grid grid-cols-1 content-start gap-5">
          <Card>
            <div className="flex items-center gap-4">
              <Avatar name={c.org ?? c.name} size="lg" />
              <div className="min-w-0">
                <p className="text-lg font-bold">{c.org ?? c.name}</p>
                <p className="text-sm text-muted">{c.org ? `Contact: ${c.name}` : c.partner ? `with ${c.partner}` : c.type}</p>
              </div>
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-3">
                <Phone className="size-4 text-muted" />
                <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="hover:text-brand-600">
                  {c.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="size-4 text-muted" />
                <span className="truncate">{c.email || 'Not shared yet'}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="size-4 text-muted" /> {c.city}
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="size-4 text-muted" />
                {c.contractSigned ? <Badge tone="green">Contract signed</Badge> : <Badge tone="amber">Contract pending</Badge>}
              </li>
            </ul>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-panel p-3">
                <p className="text-xs text-muted">Budget</p>
                <p className="font-bold">{inrCompact(c.budget)}</p>
              </div>
              <div className="rounded-2xl bg-panel p-3">
                <p className="text-xs text-muted">Guests</p>
                <p className="font-bold">{c.guests}</p>
              </div>
              <div className="rounded-2xl bg-panel p-3">
                <p className="text-xs text-muted">Source</p>
                <p className="font-bold">{c.source}</p>
              </div>
              <div className="rounded-2xl bg-panel p-3">
                <p className="text-xs text-muted">Portal access</p>
                <p className="font-bold">{c.contractSigned ? 'Active' : 'Invite pending'}</p>
              </div>
            </div>
            <ButtonLink to="/messages" variant="secondary" className="mt-5 w-full">
              <MessagesSquare className="size-4" /> Message client
            </ButtonLink>
          </Card>

          <Card title="Preferences" subtitle="Captured during onboarding">
            {c.preferences.length ? (
              <div className="flex flex-wrap gap-2">
                {c.preferences.map((p) => (
                  <span key={p} className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700">
                    {p}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Add preferences in the onboarding call.</p>
            )}
          </Card>

          <Card title={c.org ? 'Client-side contacts' : 'Family & key contacts'}>
            {c.family.length ? (
              <ul className="space-y-3">
                {c.family.map((f) => (
                  <li key={f.name} className="flex items-center gap-3">
                    <Avatar name={f.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{f.name}</p>
                      <p className="truncate text-xs text-muted">{f.relation}</p>
                    </div>
                    <a href={`tel:${f.phone.replace(/\s/g, '')}`} aria-label={`Call ${f.name}`} className="grid size-9 place-items-center rounded-full bg-canvas text-ink/70 hover:text-brand-600">
                      <Phone className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No contacts yet.</p>
            )}
          </Card>
        </div>

        <div className="grid grid-cols-1 content-start gap-5 xl:col-span-2">
          <Card title="Events" subtitle={`${events.length} with ${db.company.short}`}>
            <ul className="space-y-3">
              {events.map((e) => (
                <li key={e.id}>
                  <Link to={`/events/${e.id}`} className="flex items-center gap-4 rounded-2xl p-2 transition hover:bg-panel">
                    <img src={e.cover} alt="" className="size-16 shrink-0 rounded-2xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{e.name}</p>
                      <p className="flex items-center gap-1 truncate text-xs text-muted">
                        <CalendarDays className="size-3.5 shrink-0" /> {fmtDate(e.start)} · {e.venue}
                      </p>
                      <ProgressBar value={(e.step / 11) * 100} className="mt-2 max-w-60" />
                    </div>
                    <div className="hidden text-right sm:block">
                      <p className="text-sm font-bold">{inrCompact(e.taxable || e.budget)}</p>
                      <p className="text-xs text-muted">{relDays(e.start)}</p>
                    </div>
                    <Badge tone={stageTone[e.stage]}>{e.stage}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="Invoices & payments"
            subtitle={`${inr(paid)} paid of ${inr(billed)} billed`}
            action={
              <Link to="/billing" className="text-sm font-semibold text-brand-600 hover:underline">
                Billing
              </Link>
            }
          >
            {invoices.length ? (
              <div className="scroll-thin -mx-5 overflow-x-auto sm:-mx-6">
                <table className="w-full min-w-[40rem] text-left text-sm">
                  <thead className="text-xs uppercase tracking-wide text-muted">
                    <tr className="border-b border-line">
                      <th className="px-5 py-3 font-semibold sm:px-6">Invoice</th>
                      <th className="px-3 py-3 font-semibold">For</th>
                      <th className="px-3 py-3 font-semibold">Due</th>
                      <th className="px-3 py-3 text-right font-semibold">Total</th>
                      <th className="px-3 py-3 text-right font-semibold">Balance</th>
                      <th className="px-5 py-3 font-semibold sm:px-6">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {invoices.map((i) => {
                      const status = invoiceStatus(i)
                      return (
                        <tr key={i.id}>
                          <td className="whitespace-nowrap px-5 py-3 font-semibold sm:px-6">{i.no}</td>
                          <td className="px-3 py-3">{i.title}</td>
                          <td className="whitespace-nowrap px-3 py-3">{fmtDate(i.due)}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-right">{inr(invoiceTotal(i))}</td>
                          <td className="whitespace-nowrap px-3 py-3 text-right font-semibold">{inr(invoiceBalance(i))}</td>
                          <td className="px-5 py-3 sm:px-6">
                            <Badge tone={invoiceTone[status]}>{status}</Badge>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-sm text-muted">No invoices yet. The advance invoice is raised once the quote is approved.</p>
            )}
          </Card>

          <Card title="Documents">
            {docs.length ? (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {docs.map((d) => (
                  <li key={d.id} className="flex items-center gap-3 rounded-2xl bg-panel p-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600">
                      <FileText className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{d.name}</p>
                      <p className="truncate text-xs text-muted">
                        {d.kind} · {d.size} · {staffName(d.by)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">Contracts, quotes and permits appear here once uploaded on the event.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
