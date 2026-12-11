import { CalendarDays, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../../lib/cn'
import { addMonths, fmtLong, fmtMonthYear, inputDate, monthGrid, plural } from '../../lib/format'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export interface CalKind {
  label: string
  icon: LucideIcon
  chip: string
  dot: string
}
export interface CalEntry<K extends string> {
  key: string
  /** YYYY-MM-DD */
  day: string
  kind: K
  title: string
  sub: string
  to?: string
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Month grid with kind filters, the selected day's entries and a month summary. `dayExtra` adds controls under the selected day. */
export function MonthCalendar<K extends string>({ kinds, entries: all, dayExtra }: { kinds: Record<K, CalKind>; entries: CalEntry<K>[]; dayExtra?: (day: string) => ReactNode }) {
  const keys = Object.keys(kinds) as K[]
  const today = inputDate(0)
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selected, setSelected] = useState(today)
  const [hidden, setHidden] = useState<K[]>([])
  const show = (k: K) => !hidden.includes(k)

  const entries = all.filter((e) => show(e.kind))
  const byDay = new Map<string, CalEntry<K>[]>()
  entries.forEach((e) => byDay.set(e.day, [...(byDay.get(e.day) ?? []), e]))
  const days = monthGrid(month)
  const inMonth = entries.filter((e) => e.day.startsWith(month))
  const selectedEntries = byDay.get(selected) ?? []

  const go = (n: number) => {
    const m = addMonths(month, n)
    setMonth(m)
    setSelected(m === today.slice(0, 7) ? today : `${m}-01`)
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <Card className="min-w-0">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1">
            <Button size="icon" variant="secondary" aria-label="Previous month" onClick={() => go(-1)} className="size-9">
              <ChevronLeft className="size-4" />
            </Button>
            <Button size="icon" variant="secondary" aria-label="Next month" onClick={() => go(1)} className="size-9">
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <h2 className="text-lg font-bold tracking-tight">{fmtMonthYear(month)}</h2>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setMonth(today.slice(0, 7))
              setSelected(today)
            }}
          >
            Today
          </Button>
          <div className="ml-auto flex flex-wrap gap-2">
            {keys.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={show(k)}
                onClick={() => setHidden((h) => (h.includes(k) ? h.filter((x) => x !== k) : [...h, k]))}
                className={cn('flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition', show(k) ? 'bg-white ring-line' : 'bg-canvas text-muted ring-transparent line-through')}
              >
                <span className={cn('size-2 rounded-full', kinds[k].dot)} /> {kinds[k].label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-muted">
          {WEEKDAYS.map((d) => (
            <div key={d} className="pb-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((day) => {
            const list = byDay.get(day) ?? []
            const outside = !day.startsWith(month)
            const isToday = day === today
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelected(day)}
                aria-label={`${fmtLong(`${day}T12:00`)}: ${plural(list.length, 'item')}`}
                aria-pressed={day === selected}
                className={cn(
                  'flex min-h-14 min-w-0 flex-col items-stretch gap-1 rounded-xl p-1.5 text-left transition sm:min-h-28 sm:p-2',
                  outside ? 'bg-panel/60 text-muted' : 'bg-panel hover:bg-brand-50',
                  day === selected && 'ring-2 ring-brand-500',
                )}
              >
                <span className={cn('grid size-6 place-items-center self-center rounded-full text-xs font-bold sm:self-start', isToday && 'bg-brand-600 text-white')}>{Number(day.slice(8))}</span>
                <span className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                  {list.slice(0, 4).map((e) => (
                    <span key={e.key} className={cn('size-1.5 rounded-full', kinds[e.kind].dot)} />
                  ))}
                </span>
                <span className="hidden min-w-0 flex-col gap-0.5 sm:flex">
                  {list.slice(0, 3).map((e) => (
                    <span key={e.key} className={cn('truncate rounded-md px-1.5 py-0.5 text-[11px] font-semibold', kinds[e.kind].chip, outside && 'opacity-60')}>
                      {e.title}
                    </span>
                  ))}
                  {list.length > 3 && <span className="px-1 text-[11px] font-semibold text-muted">+{list.length - 3} more</span>}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 content-start gap-5">
        <Card title={fmtLong(`${selected}T12:00`)} subtitle={selectedEntries.length ? plural(selectedEntries.length, 'item') : 'Nothing scheduled'}>
          {selectedEntries.length ? (
            <ul className="space-y-2">
              {selectedEntries.map((e) => {
                const k = kinds[e.kind]
                const body = (
                  <>
                    <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', k.chip)}>
                      <k.icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{e.title}</span>
                      <span className="block truncate text-xs text-muted">{e.sub}</span>
                    </span>
                  </>
                )
                return (
                  <li key={e.key}>
                    {e.to ? (
                      <Link to={e.to} className="flex items-start gap-3 rounded-2xl p-2 transition hover:bg-panel">
                        {body}
                      </Link>
                    ) : (
                      <div className="flex items-start gap-3 p-2">{body}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-muted">
              <CalendarDays className="size-4" /> Pick a day with dots to see its schedule.
            </p>
          )}
          {dayExtra?.(selected)}
        </Card>
        <Card title={`In ${fmtMonthYear(month)}`}>
          <ul className="space-y-3">
            {keys.map((k) => (
              <li key={k} className="flex items-center gap-3 text-sm">
                <span className={cn('size-2.5 rounded-full', kinds[k].dot)} />
                <span className="flex-1">{kinds[k].label}</span>
                <span className="font-bold">{show(k) ? inMonth.filter((e) => e.kind === k).length : '–'}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
