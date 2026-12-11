import { BookImage, Check, Flag, MessageSquareHeart, Plus, Send, Undo2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { addOpsItem, nextId, rateVendor, saveFeedback, saveToCatalog } from '../../actions'
import { ReturnCheckModal } from '../../components/shared/Rentals'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { inputSmClass, textareaClass } from '../../components/ui/form'
import { EmptyState, Stars } from '../../components/ui/misc'
import { rentalTone } from '../../components/ui/tones'
import type { EventItem, RentalOrder } from '../../data'
import { cn } from '../../lib/cn'
import { clientLabel, daysUntil, inputDate, inr, relDays, relTime } from '../../lib/format'
import { useDemo } from '../../store'
import { OpsRow } from './Logistics'

export default function Closure({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const [checking, setChecking] = useState<RentalOrder>()

  if (daysUntil(ev.start) > 0) {
    return (
      <Card>
        <EmptyState icon={Flag} title="Closure starts after the event">
          The rental return check, client feedback, vendor ratings and photo handover open once the event begins ({relDays(ev.start)}).
        </EmptyState>
      </Card>
    )
  }

  const orders = db.rentals.filter((r) => r.eventId === ev.id)
  const returned = orders.filter((o) => o.status === 'Returned').length
  const damaged = orders.filter((o) => o.returnCheck && (o.returnCheck.damage || o.returnCheck.missing))
  const vendors = db.bookings.filter((b) => b.eventId === ev.id && b.status === 'Confirmed')
  const rated = vendors.filter((b) => b.rating).length
  const handover = db.opsItems.filter((o) => o.eventId === ev.id && o.kind === 'Handover').toSorted((a, b) => a.at.localeCompare(b.at))
  const fb = db.feedback.find((f) => f.eventId === ev.id)
  const saved = db.catalog.find((c) => c.eventId === ev.id)
  const steps: [string, boolean, string][] = [
    ['Rentals returned', orders.length > 0 && returned === orders.length, `${returned} of ${orders.length}`],
    ['Client feedback', !!fb, fb ? `${fb.rating} stars` : 'Waiting'],
    ['Vendors rated', vendors.length > 0 && rated === vendors.length, `${rated} of ${vendors.length}`],
    ['Photos and video', handover.length > 0 && handover.every((h) => h.done), `${handover.filter((h) => h.done).length} of ${handover.length} delivered`],
    ['Saved to catalog', !!saved, saved ? 'Saved' : 'Not yet'],
  ]

  const save = () => {
    const id = nextId('cat', db.catalog)
    update((d) => saveToCatalog(d, ev.id))
    toast.success('Saved to the Event Catalog', { description: 'Planners can now reuse it as a template.', action: { label: 'Open', onClick: () => navigate(`/catalog?open=${id}`) } })
  }
  const addHandover = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    update((d) => addOpsItem(d, { eventId: ev.id, kind: 'Handover', title: String(f.get('title')).trim(), detail: 'Added at closure', at: new Date(`${f.get('due')}T18:00`).toISOString() }))
    form.reset()
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <Card title="Closure checklist">
        <ol className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {steps.map(([label, done, detail]) => (
            <li key={label} className={cn('rounded-2xl p-4', done ? 'bg-emerald-50' : 'bg-panel')}>
              <span className={cn('grid size-7 place-items-center rounded-full', done ? 'bg-emerald-500 text-white' : 'bg-white text-muted ring-1 ring-line')}>{done ? <Check className="size-4" /> : <span className="size-1.5 rounded-full bg-current" />}</span>
              <p className="mt-2 text-sm font-semibold">{label}</p>
              <p className="text-xs text-muted">{detail}</p>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Rental return check" subtitle="Count everything before the supplier's truck leaves">
          {orders.length === 0 ? (
            <p className="text-sm text-muted">No rentals on this event.</p>
          ) : (
            <ul className="divide-y divide-line">
              {orders.map((o) => (
                <li key={o.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="text-sm font-semibold">
                      {o.no} · {db.vendors.find((v) => v.id === o.vendorId)?.name}
                    </p>
                    <p className="truncate text-xs text-muted">{o.lines.map((l) => `${l.item} × ${l.qty}`).join(', ')}</p>
                  </div>
                  {o.status === 'Delivered' ? (
                    <Button size="sm" onClick={() => setChecking(o)}>
                      <Undo2 className="size-4" /> Check return
                    </Button>
                  ) : (
                    <Badge tone={rentalTone[o.status]}>{o.status}</Badge>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 rounded-2xl bg-panel p-4">
            <p className="text-sm font-semibold">Damage report</p>
            {damaged.length === 0 ? (
              <p className="mt-1 text-sm text-muted">No damage or missing items so far.</p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {damaged.map((o) => (
                  <li key={o.id} className="flex justify-between gap-3">
                    <span className="min-w-0">
                      {o.returnCheck?.note}
                      {o.returnCheck?.missing ? ` (${o.returnCheck.missing} missing)` : ''}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-rose-700">{inr(o.returnCheck?.damage ?? 0)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card title="Client feedback">{fb ? <SavedFeedback rating={fb.rating} text={fb.text} by={fb.by} at={fb.at} /> : <FeedbackForm ev={ev} />}</Card>

        <Card title="Vendor ratings" subtitle="Ratings feed the vendor directory">
          {vendors.length === 0 ? (
            <p className="text-sm text-muted">No confirmed vendors.</p>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {vendors.map((b) => {
                const v = db.vendors.find((x) => x.id === b.vendorId)
                return (
                  <li key={b.id} className="flex flex-wrap items-center gap-3 py-2.5">
                    <Avatar name={v?.name ?? '?'} size="sm" />
                    <div className="min-w-0 flex-1 basis-40">
                      <p className="truncate text-sm font-semibold">{v?.name}</p>
                      <p className="truncate text-xs text-muted">{b.service}</p>
                    </div>
                    <Stars value={b.rating ?? 0} onChange={(n) => update((d) => rateVendor(d, b.id, n))} className="size-5" />
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card title="Photo and video handover">
          {handover.length > 0 && (
            <ul className="-my-2.5 divide-y divide-line">
              {handover.map((h) => (
                <OpsRow key={h.id} item={h} />
              ))}
            </ul>
          )}
          <form onSubmit={addHandover} className={cn('flex flex-wrap gap-2', handover.length > 0 && 'mt-4 border-t border-line pt-4')}>
            <input name="title" aria-label="Deliverable" required minLength={3} placeholder="e.g. Album proofs (60 pages)" className={cn(inputSmClass, 'min-w-0 flex-1 basis-48')} />
            <input name="due" type="date" aria-label="Due date" required defaultValue={inputDate(14)} className={cn(inputSmClass, 'w-auto')} />
            <Button type="submit" size="sm" variant="secondary">
              <Plus className="size-4" /> Add
            </Button>
          </form>
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <BookImage className="size-6" />
          </span>
          <div className="min-w-0 flex-1 basis-64">
            <p className="font-bold">Save to the Event Catalog</p>
            <p className="text-sm text-muted">
              {saved ? `Saved as “${saved.title}”. Planners can show it to new clients and reuse it as a template.` : 'Keeps the theme, photos, vendors and cost so planners can show it to new clients and reuse it as a template.'}
            </p>
          </div>
          {saved ? (
            <Button variant="secondary" onClick={() => navigate(`/catalog?open=${saved.id}`)}>
              Open in catalog
            </Button>
          ) : (
            <Button disabled={ev.stage !== 'Completed'} onClick={save} title={ev.stage === 'Completed' ? undefined : 'Available once the event is completed'}>
              <BookImage className="size-4" /> Save to catalog
            </Button>
          )}
        </div>
      </Card>
      <ReturnCheckModal order={checking} onClose={() => setChecking(undefined)} />
    </div>
  )
}

function SavedFeedback({ rating, text, by, at }: { rating: number; text: string; by: string; at: string }) {
  return (
    <figure>
      <Stars value={rating} className="size-5" />
      <blockquote className="mt-3 text-lg font-medium leading-snug">“{text}”</blockquote>
      <figcaption className="mt-2 text-sm text-muted">
        {by} · {relTime(at)}
      </figcaption>
    </figure>
  )
}

function FeedbackForm({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const client = db.clients.find((c) => c.id === ev.clientId)
  const [rating, setRating] = useState(0)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!rating) return toast.error('Pick a star rating first')
    const text = String(new FormData(e.currentTarget).get('text')).trim()
    update((d) => saveFeedback(d, { eventId: ev.id, rating, text, by: client?.name ?? 'Client' }))
    toast.success('Feedback saved')
  }
  return (
    <form onSubmit={submit}>
      <p className="text-sm text-muted">Ask {client ? clientLabel(client) : 'the client'} how it went, or note what they said on the call.</p>
      <div className="mt-3">
        <Stars value={rating} onChange={setRating} className="size-7" />
      </div>
      <textarea name="text" required minLength={5} rows={3} placeholder="What did they love? What could be better?" className={cn(textareaClass, 'mt-3')} />
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={() => toast.success(`Feedback link sent to ${client?.name}`, { description: 'By WhatsApp and email (demo). Their answer shows up here and in the client portal.' })}>
          <Send className="size-4" /> Send feedback link
        </Button>
        <Button type="submit">
          <MessageSquareHeart className="size-4" /> Save feedback
        </Button>
      </div>
    </form>
  )
}
