import { Check, ClipboardList, Flag, ListChecks, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { addTask, applyChecklistTemplate, toggleTask } from '../../actions'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, inputClass } from '../../components/ui/form'
import { EmptyState, ProgressBar } from '../../components/ui/misc'
import type { EventItem, Task } from '../../data'
import { CHECKLIST_TEMPLATE } from '../../data/planning'
import { cn } from '../../lib/cn'
import { daysUntil, fmtDay, inputDate, relDays } from '../../lib/format'
import { useDemo } from '../../store'

const GROUPS: Task['group'][] = ['Planning', 'Design', 'Vendors', 'Guests & logistics', 'Finance', 'Closure']

/** One checklist row; shared with the Overview tab. */
export function TaskRow({ task }: { task: Task }) {
  const { db, update } = useDemo()
  const owner = db.staff.find((s) => s.id === task.ownerId)
  const days = daysUntil(task.due)
  const overdue = !task.done && days < 0
  return (
    <li className="flex items-center gap-3 px-2 py-2.5">
      <button
        type="button"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.title}
        onClick={() => update((d) => toggleTask(d, task.id))}
        className={cn('grid size-6 shrink-0 place-items-center rounded-lg ring-2 transition', task.done ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-line hover:ring-brand-400')}
      >
        {task.done && <Check className="size-4" strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm font-medium', task.done && 'text-muted line-through')}>{task.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
          <span>{task.group}</span>
          {task.milestone && (
            <span className="flex items-center gap-1 font-semibold text-violet-700">
              <Flag className="size-3" /> Milestone
            </span>
          )}
        </p>
      </div>
      <span className={cn('shrink-0 text-right text-xs font-medium', overdue ? 'text-rose-600' : 'text-muted')}>{task.done ? fmtDay(task.due) : overdue ? `Overdue ${-days}d` : relDays(task.due)}</span>
      {owner && <Avatar name={owner.name} size="xs" />}
    </li>
  )
}

export default function Planning({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const tasks = db.tasks.filter((t) => t.eventId === ev.id)
  const done = tasks.filter((t) => t.done).length
  const overdue = tasks.filter((t) => !t.done && daysUntil(t.due) < 0).length
  const milestones = tasks.filter((t) => t.milestone).toSorted((a, b) => a.due.localeCompare(b.due))

  const apply = () => {
    update((d) => applyChecklistTemplate(d, ev.id))
    toast.success('Standard checklist applied', { description: `${CHECKLIST_TEMPLATE.length} tasks added with due dates.` })
  }

  if (!tasks.length) {
    return (
      <Card>
        <EmptyState icon={ClipboardList} title="No checklist yet" action={<Button onClick={apply}>Apply standard checklist ({CHECKLIST_TEMPLATE.length} tasks)</Button>}>
          Start from the company template (Settings → Templates) and adjust it for this event.
        </EmptyState>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <div className="grid grid-cols-1 content-start gap-5 xl:col-span-2">
        <Card>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <div>
              <p className="text-sm text-muted">Checklist progress</p>
              <p className="text-2xl font-bold">
                {done}/{tasks.length} <span className="text-base font-semibold text-muted">tasks</span>
              </p>
            </div>
            <div className="min-w-48 flex-1">
              <ProgressBar value={(done / tasks.length) * 100} className="h-2.5" />
            </div>
            {overdue > 0 && <Badge tone="red">{overdue} overdue</Badge>}
          </div>
        </Card>
        {GROUPS.map((g) => {
          const items = tasks.filter((t) => t.group === g).toSorted((a, b) => a.due.localeCompare(b.due))
          if (!items.length) return null
          return (
            <Card key={g} title={g} subtitle={`${items.filter((t) => t.done).length} of ${items.length} done`}>
              <ul className="-mx-2 -my-2 divide-y divide-line">
                {items.map((t) => (
                  <TaskRow key={t.id} task={t} />
                ))}
              </ul>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 content-start gap-5">
        <AddTask ev={ev} />
        <Card title="Milestones" subtitle="Key dates the client sees">
          <ol className="ml-1.5 space-y-4 border-l-2 border-line pl-5">
            {milestones.map((m) => (
              <li key={m.id} className="relative">
                <span className={cn('absolute -left-[27px] top-0.5 grid size-3 place-items-center rounded-full ring-4 ring-white', m.done ? 'bg-emerald-500' : daysUntil(m.due) < 0 ? 'bg-rose-500' : 'bg-violet-500')} />
                <p className={cn('text-sm font-medium', m.done && 'text-muted line-through')}>{m.title}</p>
                <p className="text-xs text-muted">{m.done ? `Done · ${fmtDay(m.due)}` : `${fmtDay(m.due)} · ${relDays(m.due)}`}</p>
              </li>
            ))}
            {milestones.length === 0 && <li className="text-sm text-muted">Flag tasks as milestones when you add them.</li>}
          </ol>
        </Card>
      </div>
    </div>
  )
}

function AddTask({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const [key, setKey] = useState(0)
  const team = db.staff.filter((s) => ev.team.includes(s.id))

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const title = String(f.get('title')).trim()
    update((d) =>
      addTask(d, {
        eventId: ev.id,
        title,
        group: f.get('group') as Task['group'],
        ownerId: String(f.get('owner')),
        due: new Date(`${f.get('due')}T18:00`).toISOString(),
        milestone: f.get('milestone') === 'on',
      }),
    )
    toast.success('Task added', { description: title })
    setKey((k) => k + 1) // remount → clears the form
  }

  return (
    <Card title="Add a task">
      <form key={key} onSubmit={submit} className="grid grid-cols-1 gap-3">
        <Field label="Task">
          <input name="title" required minLength={3} placeholder="e.g. Confirm mehendi artist" className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Group">
            <select name="group" className={inputClass}>
              {GROUPS.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </Field>
          <Field label="Due">
            <input name="due" type="date" required defaultValue={inputDate(7)} className={inputClass} />
          </Field>
        </div>
        <Field label="Owner">
          <select name="owner" defaultValue={ev.ownerId} className={inputClass}>
            {team.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="milestone" className="size-4 accent-brand-600" /> Milestone (shown to the client)
        </label>
        <Button type="submit">
          <Plus className="size-4" /> Add task
        </Button>
      </form>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
        <ListChecks className="size-3.5" /> Owners get a reminder the day before the due date.
      </p>
    </Card>
  )
}
