import { CalendarPlus, ChefHat, History, IndianRupee, Lock, Send, Users, UtensilsCrossed } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { completeTasting, finaliseHeadcount, scheduleTasting, setMenu, setPlates } from '../../actions'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { inputSmClass } from '../../components/ui/form'
import { MiniStat, VegMark } from '../../components/ui/misc'
import type { EventItem } from '../../data'
import { cn } from '../../lib/cn'
import { daysUntil, fmtDate, fmtDay, fmtTime, inputDate, inr, inrCompact, num, relDays, relTime } from '../../lib/format'
import { cateringCost } from '../../lib/money'
import { useDemo } from '../../store'

/** The caterer needs the final headcount this many days before the first function. */
const FINAL_DAYS = 3

export default function CateringTab({ ev }: { ev: EventItem }) {
  const { db, update } = useDemo()
  const me = db.staff.find((s) => s.id === db.company.currentStaffId)?.name ?? 'Planner'
  const plans = db.catering.filter((c) => c.eventId === ev.id)
  const menuOf = (id?: string) => db.menus.find((m) => m.id === id)
  const catererId = menuOf(plans[0]?.menuId)?.vendorId
  const caterer = db.vendors.find((v) => v.id === catererId)
  // one caterer per event: once a menu is picked, only that caterer's menus are offered
  const menus = catererId ? db.menus.filter((m) => m.vendorId === catererId) : db.menus
  const plates = plans.reduce((s, p) => s + p.plates, 0)
  const cost = cateringCost(plans, db.menus)
  const final = plans.length > 0 && plans.every((p) => p.final)
  const deadline = ev.subEvents.map((f) => f.date).sort()[0]
  const daysLeft = deadline ? daysUntil(deadline) - FINAL_DAYS : 0
  const log = plans.flatMap((p) => p.log.map((l) => ({ ...l, fn: p.subEvent }))).toSorted((a, b) => b.at.localeCompare(a.at))
  const tastings = db.tastings.filter((t) => t.eventId === ev.id)

  const sendFinal = () => {
    update((d) => finaliseHeadcount(d, ev.id))
    toast.success('Final headcount sent to the caterer', { description: `${num(plates)} plates across ${plans.length} functions.` })
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Users} label="Plates across functions" value={num(plates)} />
        <MiniStat icon={IndianRupee} label="Catering cost" value={inrCompact(cost)} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={UtensilsCrossed} label="Average per plate" value={plates ? inr(Math.round(cost / plates)) : '–'} tone="bg-amber-100 text-amber-800" />
        <MiniStat icon={ChefHat} label="Caterer" value={caterer?.name ?? 'Not chosen'} tone="bg-sky-100 text-sky-700" />
      </div>

      <Card
        title="Menus and headcount"
        subtitle={final ? 'Final headcount sent. Further changes go through the caterer.' : deadline ? `Final headcount due ${FINAL_DAYS} days before the first function (${daysLeft >= 0 ? `in ${daysLeft} days` : 'overdue'})` : undefined}
        action={
          final ? (
            <Badge tone="green">
              <Lock className="size-3" /> Final
            </Badge>
          ) : (
            plans.length > 0 && (
              <Button size="sm" onClick={sendFinal}>
                <Send className="size-4" /> Send final headcount
              </Button>
            )
          )
        }
      >
        <div className="scroll-thin -mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-muted">
                <th className="py-2 font-semibold">Function</th>
                <th className="py-2 font-semibold">Menu</th>
                <th className="py-2 text-right font-semibold">Per plate</th>
                <th className="py-2 pl-4 font-semibold">Plates</th>
                <th className="py-2 text-right font-semibold">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {ev.subEvents.map((f) => {
                const p = plans.find((x) => x.subEvent === f.name)
                const menu = menuOf(p?.menuId)
                return (
                  <tr key={f.name} className="align-middle">
                    <td className="py-3 pr-3">
                      <p className="font-semibold">{f.name}</p>
                      <p className="text-xs text-muted">
                        {fmtDay(f.date)}, {fmtTime(f.date)} · {f.guests} guests
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        {menu && <VegMark veg={menu.veg} />}
                        <select
                          aria-label={`Menu for ${f.name}`}
                          value={p?.menuId ?? ''}
                          disabled={p?.final}
                          onChange={(e) => update((d) => setMenu(d, ev.id, f.name, e.target.value))}
                          className={cn(inputSmClass, 'w-full min-w-48')}
                        >
                          {!p && <option value="">Choose a menu…</option>}
                          {menus.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-3 text-right tabular-nums">{menu ? inr(menu.perPlate) : '–'}</td>
                    <td className="py-3 pl-4">{p ? <PlatesInput key={`${p.plates}-${p.final}`} value={p.plates} locked={p.final} onSave={(n) => update((d) => setPlates(d, ev.id, f.name, n, me))} /> : <span className="text-muted">–</span>}</td>
                    <td className="py-3 text-right font-semibold tabular-nums">{p && menu ? inr(p.plates * menu.perPlate) : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {caterer && (
          <p className="mt-4 text-xs text-muted">
            The booking with {caterer.name} follows these plates.{' '}
            <Link to={`/events/${ev.id}/vendors`} className="font-semibold text-brand-700 hover:underline">
              View vendor booking
            </Link>
          </p>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card title="Menu details">
          {plans.length === 0 ? (
            <p className="text-sm text-muted">Choose menus above to see their courses.</p>
          ) : (
            <div className="space-y-4">
              {[...new Set(plans.map((p) => p.menuId))].map((id) => {
                const m = menuOf(id)
                if (!m) return null
                return (
                  <section key={id} className="rounded-2xl bg-panel p-4">
                    <p className="flex items-center gap-2 font-semibold">
                      <VegMark veg={m.veg} /> {m.name}
                      <span className="ml-auto text-sm font-normal text-muted">
                        {m.style} · {inr(m.perPlate)}
                      </span>
                    </p>
                    <dl className="mt-2 space-y-1 text-sm">
                      {m.courses.map(([course, dishes]) => (
                        <div key={course} className="grid grid-cols-[7rem_1fr] gap-2">
                          <dt className="text-muted">{course}</dt>
                          <dd>{dishes}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )
              })}
            </div>
          )}
        </Card>

        <div className="grid grid-cols-1 content-start gap-5">
          <Card title="Tastings">
            <TastingList ev={ev} catererId={catererId} />
            {tastings.length === 0 && !catererId && <p className="text-sm text-muted">Pick a caterer's menu first.</p>}
          </Card>
          <Card title="Headcount changes">
            {log.length === 0 ? (
              <p className="text-sm text-muted">No changes since the plates were first set.</p>
            ) : (
              <ul className="space-y-3">
                {log.map((l) => (
                  <li key={l.at + l.fn} className="flex items-start gap-3 text-sm">
                    <History className="mt-0.5 size-4 shrink-0 text-muted" />
                    <p className="min-w-0 flex-1">
                      <span className="font-semibold">{l.fn}</span>: {l.from} → {l.to} plates
                      <span className="block text-xs text-muted">
                        {l.by} · {relTime(l.at)}
                      </span>
                    </p>
                    <Badge tone={l.to > l.from ? 'amber' : 'sky'}>
                      {l.to > l.from ? '+' : ''}
                      {l.to - l.from}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function PlatesInput({ value, locked, onSave }: { value: number; locked: boolean; onSave: (n: number) => void }) {
  const [n, setN] = useState(value)
  if (locked) return <span className="font-semibold tabular-nums">{num(value)}</span>
  return (
    <form
      className="flex items-center gap-1.5"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(n)
      }}
    >
      <input aria-label="Plates" type="number" min={0} max={5000} value={n} onChange={(e) => setN(Number(e.target.value))} className={cn(inputSmClass, 'w-24')} />
      {n !== value && (
        <Button type="submit" size="sm" variant="secondary">
          Save
        </Button>
      )}
    </form>
  )
}

function TastingList({ ev, catererId }: { ev: EventItem; catererId?: string }) {
  const { db, update } = useDemo()
  const tastings = db.tastings.filter((t) => t.eventId === ev.id).toSorted((a, b) => b.date.localeCompare(a.date))
  const schedule = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!catererId) return
    const date = new Date(`${new FormData(e.currentTarget).get('date')}T13:00`).toISOString()
    update((d) => scheduleTasting(d, { eventId: ev.id, vendorId: catererId, date }))
    toast.success('Tasting booked', { description: `${fmtDate(date)} at 1:00 pm with ${db.vendors.find((v) => v.id === catererId)?.name}.` })
  }
  return (
    <>
      <ul className="space-y-3">
        {tastings.map((t) => (
          <li key={t.id} className="rounded-2xl bg-panel p-4">
            <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              {db.vendors.find((v) => v.id === t.vendorId)?.name}
              {t.done ? <Badge tone="green">Done</Badge> : <Badge tone="sky">{relDays(t.date)}</Badge>}
            </p>
            <p className="text-xs text-muted">
              {fmtDate(t.date)}, {fmtTime(t.date)}
            </p>
            {t.done ? t.notes && <p className="mt-2 text-sm">{t.notes}</p> : <TastingNotes onDone={(notes) => update((d) => completeTasting(d, t.id, notes))} />}
          </li>
        ))}
      </ul>
      {catererId && (
        <form onSubmit={schedule} className="mt-3 flex flex-wrap gap-2">
          <input name="date" type="date" aria-label="Tasting date" required min={inputDate(1)} defaultValue={inputDate(7)} className={cn(inputSmClass, 'min-w-0 flex-1')} />
          <Button type="submit" size="sm" variant="secondary">
            <CalendarPlus className="size-4" /> Book tasting
          </Button>
        </form>
      )}
    </>
  )
}

function TastingNotes({ onDone }: { onDone: (notes: string) => void }) {
  const [notes, setNotes] = useState('')
  return (
    <form
      className="mt-3 flex flex-wrap gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        onDone(notes)
        toast.success('Tasting notes saved')
      }}
    >
      <input aria-label="Tasting notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Client feedback on the dishes…" className={cn(inputSmClass, 'min-w-0 flex-1 basis-48')} />
      <Button type="submit" size="sm" variant="secondary">
        Mark done
      </Button>
    </form>
  )
}
