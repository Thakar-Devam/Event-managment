import { CalendarDays, IndianRupee, Inbox, Megaphone, MessageSquareText, PartyPopper, Percent, Phone, Plus, RotateCcw, Trophy, Users, XCircle, type LucideIcon } from 'lucide-react'
import { useState, type DragEvent, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { addFollowUp, addLead, markLeadWon, moveLead, nextId } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { Avatar } from '../components/ui/Avatar'
import { Badge } from '../components/ui/Badge'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Field, inputClass, SearchInput, textareaClass } from '../components/ui/form'
import { Modal } from '../components/ui/Modal'
import { EmptyState, MiniStat, SelectPill, Tabs } from '../components/ui/misc'
import { leadTone } from '../components/ui/tones'
import { EVENT_TYPES, LEAD_SOURCES, LEAD_STAGES, type EventType, type Lead, type LeadSource, type LeadStage } from '../data'
import { cn } from '../lib/cn'
import { daysUntil, fmtDate, inputDate, inr, inrCompact, num, relTime } from '../lib/format'
import { useDemo } from '../store'

const ALL_SOURCES = 'All sources'
const ALL_OWNERS = 'All owners'

export default function Leads() {
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'board' | 'list'>('board')
  const [q, setQ] = useState('')
  const [source, setSource] = useState(ALL_SOURCES)
  const [owner, setOwner] = useState(ALL_OWNERS)
  const [adding, setAdding] = useState(false)
  const [over, setOver] = useState<LeadStage | null>(null)

  const staffName = (id: string) => db.staff.find((s) => s.id === id)?.name ?? 'Unassigned'
  const owners = [...new Set(db.leads.map((l) => l.ownerId))].map(staffName)
  const term = q.trim().toLowerCase()
  const shown = db.leads.filter(
    (l) =>
      (!term || [l.name, l.city, l.type, l.note, l.phone].some((v) => v.toLowerCase().includes(term))) &&
      (source === ALL_SOURCES || l.source === source) &&
      (owner === ALL_OWNERS || staffName(l.ownerId) === owner),
  )

  const openLead = db.leads.find((l) => l.id === params.get('open'))
  const closeLead = () => params.has('open') && setParams({}, { replace: true })

  const open = db.leads.filter((l) => l.stage !== 'Won' && l.stage !== 'Lost')
  const won = db.leads.filter((l) => l.stage === 'Won').length
  const lost = db.leads.filter((l) => l.stage === 'Lost').length

  const win = (lead: Lead, goToEvent: boolean) => {
    const eventId = nextId('ev', db.events)
    update((d) => markLeadWon(d, lead.id))
    const message = `${lead.name} is now a client`
    const description = 'Client profile and a Plan-stage event were created.'
    if (goToEvent) {
      navigate(`/events/${eventId}`)
      toast.success(message, { description })
    } else {
      toast.success(message, { description, action: { label: 'Open event', onClick: () => navigate(`/events/${eventId}`) } })
    }
  }

  const drop = (e: DragEvent, stage: LeadStage) => {
    e.preventDefault()
    setOver(null)
    const lead = db.leads.find((l) => l.id === e.dataTransfer.getData('text/plain'))
    if (!lead || lead.stage === stage) return
    if (lead.stage === 'Won') return toast.error('This lead is already won', { description: 'Its client and event exist, so it stays in Won.' })
    if (stage === 'Won') return win(lead, false)
    update((d) => moveLead(d, lead.id, stage))
    toast(`${lead.name} moved to ${stage}`)
  }

  return (
    <>
      <PageHeader
        title="Leads & Enquiries"
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" /> Add enquiry
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Inbox} label="Open enquiries" value={open.length} />
        <MiniStat icon={IndianRupee} label="Open pipeline value" value={inrCompact(open.reduce((s, l) => s + l.budget, 0))} tone="bg-amber-100 text-amber-700" />
        <MiniStat icon={Trophy} label="Won (all time)" value={won} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={Percent} label="Win rate (won vs lost)" value={`${Math.round((won / Math.max(1, won + lost)) * 100)}%`} tone="bg-sky-100 text-sky-700" />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search name, city, phone…" className="w-full sm:w-72" />
        <SelectPill label="Source" value={source} onChange={setSource} options={[ALL_SOURCES, ...LEAD_SOURCES]} />
        <SelectPill label="Owner" value={owner} onChange={setOwner} options={[ALL_OWNERS, ...owners]} />
        <Tabs
          className="ml-auto"
          value={view}
          onChange={setView}
          tabs={[
            { id: 'board', label: 'Board' },
            { id: 'list', label: 'List' },
          ]}
        />
      </div>

      {view === 'board' ? (
        <div className="scroll-thin -mx-4 flex gap-4 overflow-x-auto px-4 pb-4 lg:mx-0 lg:px-0">
          {LEAD_STAGES.map((stage) => {
            const items = shown.filter((l) => l.stage === stage)
            return (
              <section
                key={stage}
                aria-label={`${stage} leads`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setOver(stage)
                }}
                onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOver(null)}
                onDrop={(e) => drop(e, stage)}
                className={cn('flex w-[17.5rem] shrink-0 flex-col rounded-3xl bg-white/55 p-3 ring-2 ring-transparent transition', over === stage && 'bg-brand-50 ring-brand-300')}
              >
                <header className="mb-3 flex items-center justify-between px-1">
                  <span className="flex items-center gap-2">
                    <Badge tone={leadTone[stage]} dot>
                      {stage}
                    </Badge>
                    <span className="text-sm font-semibold text-muted">{items.length}</span>
                  </span>
                  <span className="text-xs font-semibold text-muted">{inrCompact(items.reduce((s, l) => s + l.budget, 0))}</span>
                </header>
                <div className="flex min-h-40 flex-1 flex-col gap-3">
                  {items.map((l) => (
                    <LeadCard key={l.id} lead={l} ownerName={staffName(l.ownerId)} />
                  ))}
                  {items.length === 0 && <p className="grid flex-1 place-items-center rounded-2xl border-2 border-dashed border-line p-6 text-center text-xs text-muted">Drop a lead here</p>}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <Card className="p-0 sm:p-0">
          {shown.length === 0 ? (
            <EmptyState icon={Inbox} title="No leads match">
              Try clearing the search or filters.
            </EmptyState>
          ) : (
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[56rem] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr className="border-b border-line">
                    {['Lead', 'Event', 'Event date', 'Guests', 'Budget', 'Source', 'Stage', 'Owner'].map((h) => (
                      <th key={h} className="px-5 py-4 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {shown.map((l) => (
                    <tr key={l.id} className="transition hover:bg-panel">
                      <td className="px-5 py-3">
                        <Link to={`?open=${l.id}`} replace className="font-semibold hover:text-brand-600">
                          {l.name}
                        </Link>
                        <p className="text-xs text-muted">Enquired {relTime(l.createdAt)}</p>
                      </td>
                      <td className="px-5 py-3">
                        {l.type} · {l.city}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3">{fmtDate(l.eventDate)}</td>
                      <td className="px-5 py-3">{num(l.guests)}</td>
                      <td className="whitespace-nowrap px-5 py-3 font-semibold">{inrCompact(l.budget)}</td>
                      <td className="whitespace-nowrap px-5 py-3">{l.source}</td>
                      <td className="px-5 py-3">
                        <Badge tone={leadTone[l.stage]}>{l.stage}</Badge>
                      </td>
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-2 whitespace-nowrap">
                          <Avatar name={staffName(l.ownerId)} size="xs" /> {staffName(l.ownerId)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      <Modal open={!!openLead} onClose={closeLead} side="right" title={openLead?.name}>
        {openLead && <LeadDetail lead={openLead} onWin={() => win(openLead, true)} />}
      </Modal>
      <AddLeadModal open={adding} onClose={() => setAdding(false)} />
    </>
  )
}

function LeadCard({ lead, ownerName }: { lead: Lead; ownerName: string }) {
  const days = daysUntil(lead.eventDate)
  return (
    <Link
      to={`?open=${lead.id}`}
      replace
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', lead.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      className="block cursor-grab rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgb(22_23_28/0.06)] ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-pop active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold leading-snug">{lead.name}</p>
        <Avatar name={ownerName} size="xs" />
      </div>
      <p className="mt-0.5 text-xs text-muted">
        {lead.type} · {lead.city}
      </p>
      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-ink/70">{lead.note}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-ink/70">
        <span className="flex items-center gap-1">
          <IndianRupee className="size-3.5 text-muted" />
          {inrCompact(lead.budget).replace('₹', '')}
        </span>
        <span className="flex items-center gap-1">
          <Users className="size-3.5 text-muted" />
          {lead.guests}
        </span>
        <span className="flex items-center gap-1">
          <CalendarDays className="size-3.5 text-muted" />
          {days > 0 ? `in ${days}d` : fmtDate(lead.eventDate)}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-muted">
        <span>{lead.source}</span>
        <span className="flex items-center gap-1">
          <MessageSquareText className="size-3.5" />
          {lead.followUps.length} · {relTime(lead.createdAt)}
        </span>
      </div>
    </Link>
  )
}

const QUICK_NOTES = ['Called, no answer. Will retry tomorrow.', 'Sent brochure and catalog on WhatsApp.', 'Site visit scheduled.', 'Shared a sample budget.']

function LeadDetail({ lead, onWin }: { lead: Lead; onWin: () => void }) {
  const { db, update } = useDemo()
  const [note, setNote] = useState('')
  const staffName = (id: string) => db.staff.find((s) => s.id === id)?.name ?? 'Unassigned'
  const me = db.company.currentStaffId
  const ev = db.events.find((e) => e.id === lead.eventId)
  const closed = lead.stage === 'Won' || lead.stage === 'Lost'

  const facts: [LucideIcon, string, string][] = [
    [PartyPopper, 'Event', `${lead.type} · ${lead.city}`],
    [CalendarDays, 'Event date', fmtDate(lead.eventDate)],
    [Users, 'Guests', num(lead.guests)],
    [IndianRupee, 'Budget', inr(lead.budget)],
    [Megaphone, 'Source', lead.source],
    [Phone, 'Phone', lead.phone],
  ]

  const log = (e: FormEvent) => {
    e.preventDefault()
    const text = note.trim()
    if (!text) return
    update((d) => addFollowUp(d, lead.id, text, me))
    setNote('')
    toast.success('Follow-up logged')
  }

  const setStage = (stage: LeadStage) => {
    update((d) => moveLead(d, lead.id, stage))
    toast(`${lead.name} moved to ${stage}`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {closed ? (
          <Badge tone={leadTone[lead.stage]} dot>
            {lead.stage}
          </Badge>
        ) : (
          <label className="flex items-center gap-2 text-sm font-semibold">
            Stage
            <select value={lead.stage} onChange={(e) => setStage(e.target.value as LeadStage)} className="h-9 rounded-xl bg-canvas px-3 text-sm font-semibold outline-none focus:ring-2 focus:ring-brand-400">
              {LEAD_STAGES.filter((s) => s !== 'Won').map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        )}
        <span className="flex items-center gap-2 text-xs text-muted">
          <Avatar name={staffName(lead.ownerId)} size="xs" /> {staffName(lead.ownerId)} · enquired {relTime(lead.createdAt)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {facts.map(([Icon, label, value]) => (
          <div key={label} className="rounded-2xl bg-panel p-3">
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <Icon className="size-3.5" /> {label}
            </p>
            <p className="mt-1 truncate text-sm font-semibold">{label === 'Phone' ? <a href={`tel:${value.replace(/\s/g, '')}`} className="hover:text-brand-600">{value}</a> : value}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="mb-1.5 text-sm font-bold">Requirement</h3>
        <p className="text-sm leading-relaxed text-ink/80">{lead.note || 'No notes yet.'}</p>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-bold">Follow-ups</h3>
        {lead.followUps.length === 0 ? (
          <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-800">No follow-up yet. New enquiries should get a call within 2 hours.</p>
        ) : (
          <ol className="ml-1.5 space-y-4 border-l-2 border-line pl-5">
            {lead.followUps.toReversed().map((f, i) => (
              <li key={f.date + i} className="relative">
                <span className="absolute -left-[27px] top-1 size-3 rounded-full bg-brand-500 ring-4 ring-white" />
                <p className="text-sm">{f.note}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {staffName(f.by)} · {relTime(f.date)}
                </p>
              </li>
            ))}
          </ol>
        )}
        {!closed && (
          <form onSubmit={log} className="mt-4 space-y-2">
            <label className="sr-only" htmlFor="followup">
              Log a follow-up
            </label>
            <textarea id="followup" value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Log a call, message or meeting…" className={textareaClass} />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_NOTES.map((n) => (
                <button key={n} type="button" onClick={() => setNote(n)} className="rounded-full bg-canvas px-3 py-1 text-xs font-medium text-ink/70 hover:bg-brand-50 hover:text-brand-700">
                  {n.split('.')[0]}
                </button>
              ))}
            </div>
            <Button type="submit" variant="secondary" size="sm" disabled={!note.trim()}>
              <MessageSquareText className="size-4" /> Log follow-up
            </Button>
          </form>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line pt-5">
        {lead.stage === 'Won' && ev && (
          <>
            <ButtonLink to={`/events/${ev.id}`}>
              <PartyPopper className="size-4" /> Open event
            </ButtonLink>
            <ButtonLink to={`/clients/${ev.clientId}`} variant="secondary">
              View client
            </ButtonLink>
          </>
        )}
        {!closed && (
          <>
            <Button onClick={onWin}>
              <Trophy className="size-4" /> Mark won
            </Button>
            <Button variant="secondary" onClick={() => setStage('Lost')}>
              <XCircle className="size-4" /> Mark lost
            </Button>
          </>
        )}
        {lead.stage === 'Lost' && (
          <Button variant="secondary" onClick={() => setStage('Contacted')}>
            <RotateCcw className="size-4" /> Reopen lead
          </Button>
        )}
      </div>
    </div>
  )
}

function AddLeadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db, update } = useDemo()
  const sales = db.staff.filter((s) => s.dept === 'Sales')

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const s = (k: string) => String(f.get(k) ?? '').trim()
    const lead = {
      name: s('name'),
      phone: s('phone'),
      type: s('type') as EventType,
      city: s('city'),
      eventDate: new Date(`${s('date')}T10:00`).toISOString(),
      guests: Number(s('guests')),
      budget: Math.round(Number(s('budget')) * 100000),
      source: s('source') as LeadSource,
      ownerId: s('owner'),
      note: s('note'),
    }
    update((d) => addLead(d, lead))
    toast.success(`Enquiry from ${lead.name} added`, { description: `Assigned to ${sales.find((x) => x.id === lead.ownerId)?.name}.` })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New enquiry"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="add-lead">
            <Plus className="size-4" /> Add enquiry
          </Button>
        </>
      }
    >
      <form id="add-lead" onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Client name">
          <input name="name" required minLength={2} placeholder="e.g. Kavya Singh" className={inputClass} />
        </Field>
        <Field label="Phone">
          <input name="phone" type="tel" required pattern="\+?[0-9 ]{10,15}" placeholder="+91 98xxx xxxxx" className={inputClass} />
        </Field>
        <Field label="Event type">
          <select name="type" defaultValue="Wedding" className={inputClass}>
            {EVENT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="City">
          <input name="city" required placeholder="e.g. Udaipur" className={inputClass} />
        </Field>
        <Field label="Event date">
          <input name="date" type="date" required min={inputDate(1)} defaultValue={inputDate(120)} className={inputClass} />
        </Field>
        <Field label="Guests">
          <input name="guests" type="number" required min={10} max={5000} defaultValue={250} className={inputClass} />
        </Field>
        <Field label="Budget (₹ lakh)" hint="45 = ₹45 L, 120 = ₹1.2 Cr">
          <input name="budget" type="number" required min={1} max={5000} step={0.5} defaultValue={45} className={inputClass} />
        </Field>
        <Field label="Source">
          <select name="source" defaultValue="Instagram" className={inputClass}>
            {LEAD_SOURCES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Assign to">
          <select name="owner" defaultValue={sales[0]?.id} className={inputClass}>
            {sales.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}, {s.role}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Requirement" className="sm:col-span-2">
          <textarea name="note" rows={3} placeholder="Functions, theme, venue preferences…" className={textareaClass} />
        </Field>
      </form>
    </Modal>
  )
}
