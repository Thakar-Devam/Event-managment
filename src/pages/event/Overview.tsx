import { FileText, MapPin, Phone, Upload, Users } from 'lucide-react'
import type { ChangeEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { addDoc } from '../../actions'
import { Avatar } from '../../components/ui/Avatar'
import { Card } from '../../components/ui/Card'
import { ProgressBar } from '../../components/ui/misc'
import type { Doc, EventItem } from '../../data'
import { cn } from '../../lib/cn'
import { clientLabel, daysUntil, fileSize, fmtDate, fmtDay, fmtMonth, fmtTime, fmtWeekday, inr, plural, relDays, relTime } from '../../lib/format'
import { invoicePaid, withGst } from '../../lib/money'
import { useDemo } from '../../store'
import { TaskRow } from './Planning'

const kindOf = (name: string): Doc['kind'] => {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'webp', 'svg'].includes(ext)) return 'Design'
  if (['xlsx', 'xls', 'csv'].includes(ext)) return 'Guest list'
  return /contract|agreement/i.test(name) ? 'Contract' : /quote/i.test(name) ? 'Quote' : 'Other'
}

export default function Overview({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const client = db.clients.find((c) => c.id === ev.clientId)
  const tasks = db.tasks.filter((t) => t.eventId === ev.id)
  const openTasks = tasks.filter((t) => !t.done).toSorted((a, b) => a.due.localeCompare(b.due))
  const docs = db.docs.filter((d) => d.eventId === ev.id)
  const invoices = db.invoices.filter((i) => i.eventId === ev.id)
  const paid = invoices.reduce((s, i) => s + invoicePaid(i), 0)
  const contract = ev.taxable ? withGst(ev.taxable, ev.interState) : null
  const staff = (id: string) => db.staff.find((s) => s.id === id)
  const me = db.company.currentStaffId

  const upload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    if (!files.length) return
    // shortcut: only the file name and size are kept (no storage in the demo); a real build uploads to object storage
    update((d) => files.forEach((f) => addDoc(d, { eventId: ev.id, name: f.name, kind: kindOf(f.name), size: fileSize(f.size), by: me })))
    toast.success(files.length === 1 ? `${files[0].name} uploaded` : `${files.length} files uploaded`, { description: 'Visible to the event team.' })
    e.target.value = ''
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="grid grid-cols-1 content-start gap-5 xl:col-span-2">
        <Card title="Functions & schedule" subtitle={`${plural(ev.subEvents.length, 'function')} at ${ev.venue}`}>
          {ev.subEvents.length ? (
            <ul className="space-y-2">
              {ev.subEvents.map((s) => {
                const days = daysUntil(s.date)
                return (
                  <li key={s.name} className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl p-2 transition hover:bg-panel">
                    <span className="grid w-14 place-items-center rounded-2xl bg-canvas py-2 leading-none">
                      <span className="text-lg font-bold">{fmtDay(s.date).split(' ')[0]}</span>
                      <span className="mt-1 text-[11px] font-semibold uppercase text-muted">{fmtMonth(s.date)}</span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold">{s.name}</span>
                      <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                        <MapPin className="size-3 shrink-0" /> {fmtWeekday(s.date)}, {fmtTime(s.date)} · {s.area}
                      </span>
                    </span>
                    <span className="text-right text-xs">
                      <span className="flex items-center justify-end gap-1 font-semibold">
                        <Users className="size-3.5 text-muted" /> {s.guests}
                      </span>
                      <span className={cn('mt-0.5 block', days === 0 ? 'font-semibold text-brand-600' : 'text-muted')}>{days < 0 ? 'Done' : relDays(s.date)}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-2xl bg-panel p-4 text-sm text-muted">Functions are added during planning, once the client confirms dates and venue.</p>
          )}
        </Card>

        <Card
          title="Next tasks"
          subtitle={`${tasks.length - openTasks.length} of ${tasks.length} done`}
          action={
            <Link to={`/events/${ev.id}/planning`} className="text-sm font-semibold text-brand-600 hover:underline">
              Full checklist
            </Link>
          }
        >
          {openTasks.length ? (
            <ul className="-mx-2 divide-y divide-line">
              {openTasks.slice(0, 5).map((t) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">{tasks.length ? 'All tasks are done. 🎉' : 'No checklist yet. Apply the standard template from the Planning tab.'}</p>
          )}
        </Card>

        <Card
          title="Documents"
          subtitle="Contracts, quotes, designs and permits"
          action={
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-xl bg-white px-3.5 text-sm font-semibold ring-1 ring-line transition hover:bg-panel has-focus-visible:ring-2 has-focus-visible:ring-brand-500">
              <Upload className="size-4" /> Upload
              <input type="file" multiple onChange={upload} className="sr-only" />
            </label>
          }
        >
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
                      {d.kind} · {d.size} · {staff(d.by)?.name.split(' ')[0]} · {relTime(d.at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">No documents yet.</p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 content-start gap-5">
        <Card title="Money" subtitle={contract ? 'Contract value and collections' : 'No approved quote yet'}>
          {contract ? (
            <>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Contract value</dt>
                  <dd className="font-semibold">{inr(contract.taxable)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">GST 18% ({ev.interState ? 'IGST' : 'CGST + SGST'})</dt>
                  <dd className="font-semibold">{inr(contract.gst)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-bold">{inr(contract.total)}</dd>
                </div>
              </dl>
              <div className="mt-5 rounded-2xl bg-panel p-4">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-muted">Collected</span>
                  <span className="font-bold text-emerald-700">{inr(paid)}</span>
                </div>
                <ProgressBar value={(paid / contract.total) * 100} barClassName="bg-emerald-500" />
                <p className="mt-2 text-xs text-muted">Balance {inr(Math.max(0, contract.total - paid))}</p>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted">Client budget {inr(ev.budget)}. Build the quote in Budget & quote.</p>
          )}
          <Link to={`/events/${ev.id}/quote`} className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">
            Budget & quote →
          </Link>
        </Card>

        {client && (
          <Card
            title="Client"
            action={
              <Link to={`/clients/${client.id}`} className="text-sm font-semibold text-brand-600 hover:underline">
                Profile
              </Link>
            }
          >
            <div className="flex items-center gap-3">
              <Avatar name={client.org ?? client.name} />
              <div className="min-w-0">
                <p className="truncate font-semibold">{clientLabel(client)}</p>
                <p className="truncate text-xs text-muted">
                  {client.city} · since {fmtDate(client.since)}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2.5">
              {[{ name: client.name, relation: client.org ? 'Primary contact' : 'Client', phone: client.phone }, ...client.family].map((f) => (
                <li key={f.name} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{f.name}</span>
                    <span className="block truncate text-xs text-muted">{f.relation}</span>
                  </span>
                  <a href={`tel:${f.phone.replace(/\s/g, '')}`} aria-label={`Call ${f.name}`} className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-ink/70 hover:text-brand-600">
                    <Phone className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card title="Team" subtitle={plural(ev.team.length, 'person', 'people')}>
          <ul className="space-y-3">
            {ev.team.map((id) => {
              const s = staff(id)
              if (!s) return null
              return (
                <li key={id} className="flex items-center gap-3">
                  <Avatar name={s.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.name}</p>
                    <p className="truncate text-xs text-muted">{id === ev.ownerId ? 'Lead planner' : s.role}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </Card>
      </div>
    </div>
  )
}
