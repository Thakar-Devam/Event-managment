import { Check, Lock, Plus, Truck } from 'lucide-react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import { addOpsItem, applyLogisticsTemplate, arrangeTracks, toggleOpsItem } from '../../actions'
import { Gate } from '../../components/shared/Gate'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { inputClass } from '../../components/ui/form'
import { EmptyState, ProgressBar } from '../../components/ui/misc'
import type { EventItem, OpsItem } from '../../data'
import { LOGISTICS_TEMPLATE } from '../../data/ops'
import { cn } from '../../lib/cn'
import { fmtDay, fmtTime, inputDate } from '../../lib/format'
import { useDemo } from '../../store'

const KINDS = ['Load-out', 'Transport', 'Set-up', 'On-site', 'Tear-down'] as const

/** One checklist row (logistics here, photo and video handover at closure). */
export function OpsRow({ item, locked }: { item: OpsItem; locked?: boolean }) {
  const { update } = useDemo()
  return (
    <li className="flex items-center gap-3 py-2.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={item.done}
        aria-label={item.title}
        disabled={locked}
        title={locked ? 'Set build starts once vendors, rentals and staff are confirmed' : undefined}
        onClick={() => update((d) => toggleOpsItem(d, item.id))}
        className={cn('grid size-6 shrink-0 place-items-center rounded-lg ring-2 transition disabled:cursor-not-allowed', item.done ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-line hover:ring-brand-400', locked && 'bg-canvas')}
      >
        {item.done ? <Check className="size-4" strokeWidth={3} /> : locked && <Lock className="size-3 text-muted" />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm font-medium', item.done && 'text-muted line-through')}>{item.title}</p>
        <p className="truncate text-xs text-muted">{item.detail}</p>
      </div>
      <span className="shrink-0 text-right text-xs font-medium text-muted">
        {fmtDay(item.at)}
        <span className="block">{fmtTime(item.at)}</span>
      </span>
    </li>
  )
}

export default function Logistics({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const items = db.opsItems.filter((o) => o.eventId === ev.id && o.kind !== 'Handover').toSorted((a, b) => a.at.localeCompare(b.at))
  const tracks = arrangeTracks(db, ev.id)
  const ready = (tracks.vendors && tracks.rentals && tracks.staff) || ev.stage === 'Execute' || ev.stage === 'Completed'
  const done = items.filter((i) => i.done).length

  const apply = () => {
    update((d) => applyLogisticsTemplate(d, ev.id))
    toast.success('Standard logistics plan added', { description: `${LOGISTICS_TEMPLATE.length} items timed from the event dates.` })
  }
  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const item = { eventId: ev.id, kind: String(f.get('kind')) as OpsItem['kind'], title: String(f.get('title')).trim(), detail: String(f.get('detail')).trim(), at: new Date(String(f.get('at'))).toISOString() }
    update((d) => addOpsItem(d, item))
    toast.success('Added to the plan', { description: `${item.kind}: ${item.title}` })
    form.reset()
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <section className={cn('flex flex-wrap items-center gap-3 rounded-3xl p-4 text-sm', ready ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900')}>
        {ready ? <Check className="size-4 shrink-0" /> : <Lock className="size-4 shrink-0" />}
        <span className="min-w-0 flex-1 basis-60">{ready ? 'All three arrangement tracks are confirmed, so set build can go ahead.' : 'Set build starts only once all three arrangement tracks are confirmed.'}</span>
        <Gate ok={tracks.vendors} label="Vendors booked" to={`/events/${ev.id}/vendors`} />
        <Gate ok={tracks.rentals} label="Rentals confirmed" to={`/events/${ev.id}/rentals`} />
        <Gate ok={tracks.staff} label="Crew on every function" to={`/events/${ev.id}/staff`} />
      </section>

      {items.length === 0 ? (
        <Card>
          <EmptyState icon={Truck} title="No logistics plan yet" action={<Button onClick={apply}>Use the standard plan ({LOGISTICS_TEMPLATE.length} items)</Button>}>
            Load-out, transport, set-up, on-site checks and tear-down, timed from the event's start and end.
          </EmptyState>
        </Card>
      ) : (
        <>
          <Card>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
              <div>
                <p className="text-sm text-muted">Logistics progress</p>
                <p className="text-2xl font-bold">
                  {done}/{items.length}
                </p>
              </div>
              <ProgressBar value={(done / items.length) * 100} className="h-2 min-w-40 flex-1" />
            </div>
          </Card>
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {KINDS.map((kind) => {
              const rows = items.filter((i) => i.kind === kind)
              if (!rows.length) return null
              return (
                <Card key={kind} title={kind === 'On-site' ? 'On-site checklist' : kind} subtitle={`${rows.filter((r) => r.done).length} of ${rows.length} done`}>
                  <ul className="-my-2.5 divide-y divide-line">
                    {rows.map((i) => (
                      <OpsRow key={i.id} item={i} locked={kind === 'Set-up' && !ready && !i.done} />
                    ))}
                  </ul>
                </Card>
              )
            })}
          </div>
        </>
      )}

      <Card title="Add to the plan">
        <form onSubmit={add} className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[10rem_1fr_1fr_13rem_auto]">
          <select name="kind" aria-label="Type" className={inputClass}>
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
          <input name="title" aria-label="What" required minLength={3} placeholder="e.g. Pick up the LED wall" className={inputClass} />
          <input name="detail" aria-label="Details" placeholder="Vehicle, driver, crew…" className={inputClass} />
          <input name="at" type="datetime-local" aria-label="When" required defaultValue={`${inputDate(0)}T09:00`} className={inputClass} />
          <Button type="submit" variant="secondary">
            <Plus className="size-4" /> Add
          </Button>
        </form>
      </Card>
    </div>
  )
}
