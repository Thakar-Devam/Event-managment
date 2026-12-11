import { AlertTriangle, Check, ListOrdered, Phone, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useReducer, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { addIssue, applyRunSheetTemplate, toggleIssue } from '../../actions'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { inputClass } from '../../components/ui/form'
import { EmptyState, Tabs } from '../../components/ui/misc'
import { severityTone } from '../../components/ui/tones'
import type { EventItem, Issue, RunItem } from '../../data'
import { cn } from '../../lib/cn'
import { dayKey, durationLabel, fmtDay, fmtTime, fmtWeekday, inputDate, minsUntil, relTime } from '../../lib/format'
import { useDemo } from '../../store'

type RunState = 'done' | 'live' | 'upcoming'
const stateOf = (it: RunItem): RunState => {
  const m = minsUntil(it.at)
  return m + it.mins <= 0 ? 'done' : m <= 0 ? 'live' : 'upcoming'
}

export default function RunSheet({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  // re-render every 30 s so the live status follows the clock
  const [, tick] = useReducer((x: number) => x + 1, 0)
  useEffect(() => {
    const t = setInterval(tick, 30_000)
    return () => clearInterval(t)
  }, [])
  const items = db.runSheet.filter((r) => r.eventId === ev.id).toSorted((a, b) => a.at.localeCompare(b.at))
  const days = [...new Set(items.map((i) => dayKey(i.at)))]
  const today = inputDate(0)
  const [picked, setPicked] = useState<string>()
  const day = picked && days.includes(picked) ? picked : days.includes(today) ? today : days[0]
  const live = items.filter((i) => stateOf(i) === 'live')
  const next = items.find((i) => stateOf(i) === 'upcoming')

  if (!items.length) {
    const build = () => {
      update((d) => applyRunSheetTemplate(d, ev.id))
      toast.success('Run sheet drafted from the functions', { description: 'Crew call, sound check and start time for each function. Adjust the timings as needed.' })
    }
    return (
      <Card>
        <EmptyState icon={ListOrdered} title="No run sheet yet" action={<Button disabled={!ev.subEvents.length} onClick={build}>Build from the functions</Button>}>
          A minute-by-minute plan for the event days, with who runs each step.
        </EmptyState>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="grid grid-cols-1 content-start gap-5 xl:col-span-2">
        {(live.length > 0 || (next && minsUntil(next.at) < 24 * 60)) && <NowCard live={live} next={next} />}
        <Card title="Run sheet" subtitle="Status follows the clock">
          {days.length > 1 && <Tabs tabs={days.map((k) => ({ id: k, label: `${fmtWeekday(`${k}T00:00`)} ${fmtDay(`${k}T00:00`)}` }))} value={day} onChange={setPicked} className="mb-4 ring-1 ring-line" />}
          <ol className="space-y-1">
            {items
              .filter((i) => dayKey(i.at) === day)
              .map((it) => {
                const st = stateOf(it)
                const isNext = it.id === next?.id
                return (
                  <li key={it.id} className={cn('flex items-start gap-3 rounded-2xl p-3 sm:gap-4', st === 'live' && 'bg-brand-50 ring-1 ring-brand-200', isNext && 'bg-amber-50')}>
                    <time className={cn('w-16 shrink-0 pt-0.5 text-sm font-bold tabular-nums', st === 'done' && 'text-muted')}>{fmtTime(it.at)}</time>
                    <span className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', st === 'done' ? 'bg-emerald-500' : st === 'live' ? 'animate-pulse bg-brand-600' : 'bg-line')} />
                    <div className="min-w-0 flex-1">
                      <p className={cn('text-sm font-semibold', st === 'done' && 'text-muted')}>{it.title}</p>
                      <p className="text-xs text-muted">
                        {it.area} · {it.owner} · {durationLabel(it.mins)}
                      </p>
                    </div>
                    {st === 'done' && (
                      <Badge tone="green">
                        <Check className="size-3" /> Done
                      </Badge>
                    )}
                    {st === 'live' && (
                      <Badge tone="solid" dot>
                        Live
                      </Badge>
                    )}
                    {isNext && <Badge tone="amber">Next</Badge>}
                  </li>
                )
              })}
          </ol>
        </Card>
      </div>
      <div className="grid grid-cols-1 content-start gap-5">
        <IssueLog ev={ev} />
        <Contacts ev={ev} />
      </div>
    </div>
  )
}

function NowCard({ live, next }: { live: RunItem[]; next?: RunItem }) {
  return (
    <section className="rounded-3xl bg-ink p-6 text-white">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex size-2.5 rounded-full bg-emerald-400" />
        </span>
        {live.length ? 'Happening now' : 'Coming up'}
      </p>
      {live.map((it) => {
        const elapsed = -minsUntil(it.at)
        return (
          <div key={it.id} className="mt-3">
            <p className="text-xl font-bold">{it.title}</p>
            <p className="text-sm text-white/70">
              {it.area} · {it.owner} · {durationLabel(it.mins - elapsed)} to go
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
              <div className="h-full rounded-full bg-emerald-400" style={{ width: `${(elapsed / it.mins) * 100}%` }} />
            </div>
          </div>
        )
      })}
      {next && (
        <p className="mt-4 text-sm text-white/80">
          {live.length ? 'Up next: ' : ''}
          <span className="font-semibold text-white">{next.title}</span> at {fmtTime(next.at)}, in {durationLabel(minsUntil(next.at))} · {next.owner}
        </p>
      )}
    </section>
  )
}

function IssueLog({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const issues = db.issues.filter((i) => i.eventId === ev.id).toSorted((a, b) => Number(a.resolved) - Number(b.resolved) || b.at.localeCompare(a.at))
  const owners = [...new Set([...ev.team.flatMap((id) => db.staff.filter((s) => s.id === id).map((s) => s.name)), ...db.bookings.filter((b) => b.eventId === ev.id && b.status === 'Confirmed').flatMap((b) => db.vendors.filter((v) => v.id === b.vendorId).map((v) => v.name))])]
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const issue = { eventId: ev.id, title: String(f.get('title')).trim(), owner: String(f.get('owner')), severity: String(f.get('severity')) as Issue['severity'] }
    update((d) => addIssue(d, issue))
    toast.warning('Issue logged', { description: `${issue.title} → ${issue.owner}` })
    form.reset()
  }
  const open = issues.filter((i) => !i.resolved).length
  return (
    <Card title="Issue log" subtitle={open ? `${open} open` : 'All clear'}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-2">
        <input name="title" aria-label="Issue" required minLength={4} placeholder="What went wrong?" className={cn(inputClass, 'col-span-2')} />
        <select name="owner" aria-label="Owner" className={inputClass}>
          {owners.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <select name="severity" aria-label="Severity" defaultValue="Medium" className={inputClass}>
          {(['Low', 'Medium', 'High'] as const).map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <Button type="submit" variant="secondary" className="col-span-2">
          <Plus className="size-4" /> Log issue
        </Button>
      </form>
      <ul className="mt-4 space-y-2">
        {issues.map((i) => (
          <li key={i.id} className={cn('rounded-2xl p-3 ring-1 ring-line', i.resolved && 'opacity-60')}>
            <div className="flex items-start gap-2">
              <AlertTriangle className={cn('mt-0.5 size-4 shrink-0', i.resolved ? 'text-muted' : i.severity === 'High' ? 'text-rose-600' : 'text-amber-600')} />
              <p className={cn('min-w-0 flex-1 text-sm font-medium', i.resolved && 'line-through')}>{i.title}</p>
              <Badge tone={i.resolved ? 'green' : severityTone[i.severity]}>{i.resolved ? 'Resolved' : i.severity}</Badge>
            </div>
            <div className="mt-1 flex items-center justify-between gap-2 pl-6">
              <p className="text-xs text-muted">
                {i.owner} · {relTime(i.at)}
              </p>
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => update((d) => toggleIssue(d, i.id))}>
                {i.resolved ? <RotateCcw className="size-3.5" /> : <Check className="size-3.5" />}
                {i.resolved ? 'Reopen' : 'Resolve'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

/** Who to call on site: confirmed vendors (DJ, lighting, catering…) and the team. */
function Contacts({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const vendors = [...new Set(db.bookings.filter((b) => b.eventId === ev.id && b.status === 'Confirmed').map((b) => b.vendorId))].flatMap((id) => db.vendors.filter((v) => v.id === id))
  const team = ev.team.flatMap((id) => db.staff.filter((s) => s.id === id))
  const people = [...vendors.map((v) => ({ key: v.id, name: v.contact, sub: `${v.name} · ${v.category}`, phone: v.phone })), ...team.map((s) => ({ key: s.id, name: s.name, sub: s.role, phone: s.phone }))]
  return (
    <Card title="On-site contacts" subtitle="Vendors and team for this event">
      <ul className="-my-2 divide-y divide-line">
        {people.map((p) => (
          <li key={p.key} className="flex items-center gap-3 py-2.5">
            <Avatar name={p.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted">{p.sub}</p>
            </div>
            <a href={`tel:${p.phone.replace(/\s/g, '')}`} aria-label={`Call ${p.name}`} className="grid size-9 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100">
              <Phone className="size-4" />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  )
}
