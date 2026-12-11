import { AlertTriangle, Check, HardHat, IndianRupee, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { addToTeam, arrangeTracks, eventCosts, toggleShift } from '../../actions'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { inputSmClass } from '../../components/ui/form'
import { MiniStat } from '../../components/ui/misc'
import type { EventItem } from '../../data'
import { cn } from '../../lib/cn'
import { dayKey, fmtDay, fmtTime, inrCompact } from '../../lib/format'
import { useDemo } from '../../store'

export default function StaffTab({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const team = ev.team.flatMap((id) => db.staff.filter((s) => s.id === id))
  const others = db.staff.filter((s) => !ev.team.includes(s.id))
  const [pick, setPick] = useState('')
  const shifts = db.shifts.filter((s) => s.eventId === ev.id)
  const on = (staffId: string, fn: string) => shifts.some((s) => s.staffId === staffId && s.subEvent === fn)
  const isCrew = (staffId: string) => db.staff.find((s) => s.id === staffId)?.dept === 'Operations'
  const tracks = arrangeTracks(db, ev.id)

  /** Leave or another event on the same day. */
  const clash = (staffId: string, date: string) => {
    const key = dayKey(date)
    const other = db.shifts.find((s) => s.staffId === staffId && s.eventId !== ev.id && db.events.find((e) => e.id === s.eventId)?.subEvents.some((f) => f.name === s.subEvent && dayKey(f.date) === key))
    if (other) return `Also on ${db.events.find((e) => e.id === other.eventId)?.name} that day`
    const leave = db.leaves.find((l) => l.staffId === staffId && l.status !== 'Rejected' && l.from <= key && key <= l.to)
    if (leave) return leave.status === 'Approved' ? 'On approved leave that day' : 'Has asked for leave that day'
  }

  const add = () => {
    const person = db.staff.find((s) => s.id === pick)
    if (!person) return
    update((d) => addToTeam(d, ev.id, person.id))
    toast.success(`${person.name} added to the team`, { description: 'Tick the functions they will work.' })
    setPick('')
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Users} label="Team" value={team.length} />
        <MiniStat icon={Check} label="Shifts assigned" value={shifts.length} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={HardHat} label="Crew on every function" value={tracks.staff ? 'Yes' : 'Not yet'} tone={tracks.staff ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'} />
        <MiniStat icon={IndianRupee} label="Staff cost for the event" value={inrCompact(eventCosts(db, ev.id).staff)} tone="bg-violet-100 text-violet-700" />
      </div>

      <Card title="Shifts by function" subtitle="Tick who works each function. Every function needs at least one person from Operations on the ground.">
        <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-2 pr-3 font-semibold">Team member</th>
                {ev.subEvents.map((f) => (
                  <th key={f.name} className="px-2 py-2 text-center font-semibold">
                    <span className="block text-ink">{f.name}</span>
                    <span className="font-normal">
                      {fmtDay(f.date)}, {fmtTime(f.date)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {team.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={s.name} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{s.name}</p>
                        <p className="truncate text-xs text-muted">
                          {s.role}
                          {isCrew(s.id) && ' · crew'}
                        </p>
                      </div>
                    </div>
                  </td>
                  {ev.subEvents.map((f) => {
                    const checked = on(s.id, f.name)
                    const warn = clash(s.id, f.date)
                    return (
                      <td key={f.name} className="px-2 py-2.5 text-center">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          aria-label={`${s.name} on ${f.name}`}
                          title={warn}
                          onClick={() => update((d) => toggleShift(d, ev.id, s.id, f.name))}
                          className={cn(
                            'relative mx-auto grid size-8 place-items-center rounded-xl ring-2 transition',
                            checked ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white ring-line hover:ring-brand-400',
                            warn && 'ring-amber-400',
                          )}
                        >
                          {checked && <Check className="size-4" strokeWidth={3} />}
                          {warn && <AlertTriangle className="absolute -right-1.5 -top-1.5 size-4 fill-amber-100 text-amber-600" />}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-line text-xs">
                <td className="py-2.5 pr-3 font-semibold text-muted">Operations crew</td>
                {ev.subEvents.map((f) => {
                  const ok = shifts.some((s) => s.subEvent === f.name && isCrew(s.staffId))
                  return (
                    <td key={f.name} className={cn('px-2 py-2.5 text-center font-semibold', ok ? 'text-emerald-700' : 'text-amber-700')}>
                      {ok ? 'Covered' : 'Needed'}
                    </td>
                  )
                })}
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <AlertTriangle className="size-3.5 text-amber-600" /> Hover a warning to see the leave or other event that clashes.
        </p>

        {others.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
            <select aria-label="Add a team member" value={pick} onChange={(e) => setPick(e.target.value)} className={cn(inputSmClass, 'min-w-0 flex-1 sm:max-w-xs')}>
              <option value="">Add a team member…</option>
              {others.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}, {s.role}
                </option>
              ))}
            </select>
            <Button size="sm" variant="secondary" disabled={!pick} onClick={add}>
              <UserPlus className="size-4" /> Add to team
            </Button>
          </div>
        )}
      </Card>
    </div>
  )
}
