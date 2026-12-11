import { Bell, CalendarClock, Check, ChevronDown, FileText, Handshake, IndianRupee, LogOut, Search, TriangleAlert, UserPlus } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import type { Notification } from '../../data'
import { cn } from '../../lib/cn'
import { clientLabel, fmtDate, relTime, todayLong } from '../../lib/format'
import { useDemo } from '../../store'
import { Avatar } from '../ui/Avatar'
import { Dropdown } from '../ui/Dropdown'
import { Modal } from '../ui/Modal'
import { useCurrentUser, useRole } from './role'

const circle = 'relative grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink transition hover:text-brand-600'

/** Page title + date on the left, page actions and the global search / bell / account cluster on the right. */
export function PageHeader({ title, subtitle, actions }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  const role = useRole()
  return (
    <header className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">{title}</h1>
        <p className="mt-1 text-sm text-muted">{subtitle ?? todayLong()}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        {actions}
        {role === 'staff' && <GlobalSearch />}
        <Notifications />
        <UserMenu />
      </div>
    </header>
  )
}

function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const { db } = useDemo()
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const term = q.trim().toLowerCase()
  const has = (...values: (string | undefined)[]) => values.some((v) => v?.toLowerCase().includes(term))
  const results =
    term.length < 2
      ? []
      : [
          ...db.events.filter((e) => has(e.name, e.city, e.venue)).map((e) => ({ key: e.id, group: 'Event', label: e.name, sub: `${e.city} · ${fmtDate(e.start)}`, to: `/events/${e.id}` })),
          ...db.clients.filter((c) => has(c.name, c.partner, c.org)).map((c) => ({ key: c.id, group: 'Client', label: clientLabel(c), sub: c.city, to: `/clients/${c.id}` })),
          ...db.leads.filter((l) => has(l.name, l.city)).map((l) => ({ key: l.id, group: 'Lead', label: l.name, sub: `${l.type} · ${l.stage}`, to: `/leads?open=${l.id}` })),
          ...db.vendors.filter((v) => has(v.name, v.category, v.city)).map((v) => ({ key: v.id, group: 'Vendor', label: v.name, sub: `${v.category} · ${v.city}`, to: `/vendors?open=${v.id}` })),
        ].slice(0, 10)

  const close = () => {
    setOpen(false)
    setQ('')
  }

  return (
    <>
      <button type="button" aria-label="Search (Ctrl+K)" onClick={() => setOpen(true)} className={circle}>
        <Search className="size-5" />
      </button>
      <Modal open={open} onClose={close} size="md">
        <label className="flex items-center gap-3 rounded-2xl bg-canvas px-4">
          <Search className="size-5 text-muted" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search events, clients, leads, vendors…"
            className="h-12 flex-1 bg-transparent text-sm outline-none"
          />
          <kbd className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-muted">Esc</kbd>
        </label>
        <ul className="mt-3 min-h-24">
          {results.map((r) => (
            <li key={r.key}>
              <button
                onClick={() => {
                  close()
                  navigate(r.to)
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-canvas"
              >
                <span className="w-14 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-muted">{r.group}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{r.label}</span>
                  <span className="block truncate text-xs text-muted">{r.sub}</span>
                </span>
              </button>
            </li>
          ))}
          {term.length >= 2 && results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No matches for “{q}”</li>}
          {term.length < 2 && <li className="px-3 py-6 text-center text-sm text-muted">Try “Udaipur”, “Riya” or “decor”</li>}
        </ul>
      </Modal>
    </>
  )
}

const kindIcon: Record<Notification['kind'], { icon: typeof Bell; cls: string }> = {
  payment: { icon: IndianRupee, cls: 'bg-emerald-100 text-emerald-700' },
  booking: { icon: Handshake, cls: 'bg-amber-100 text-amber-700' },
  lead: { icon: UserPlus, cls: 'bg-brand-100 text-brand-700' },
  review: { icon: FileText, cls: 'bg-violet-100 text-violet-700' },
  task: { icon: CalendarClock, cls: 'bg-sky-100 text-sky-700' },
  alert: { icon: TriangleAlert, cls: 'bg-rose-100 text-rose-700' },
}

function Notifications() {
  const role = useRole()
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const items = db.notifications.filter((n) => n.role === role)
  const unread = items.filter((n) => !n.read).length

  return (
    <Dropdown
      label={`Notifications, ${unread} unread`}
      triggerClassName={circle}
      panelClassName="w-[min(23rem,calc(100vw-2rem))]"
      trigger={
        <>
          <Bell className="size-5" />
          {unread > 0 && <span className="absolute right-3 top-2.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />}
        </>
      }
    >
      {(close) => (
        <div>
          <div className="flex items-center justify-between px-2 pb-2 pt-1">
            <p className="font-bold">Notifications</p>
            <button
              className="text-xs font-semibold text-brand-600 hover:underline"
              onClick={() => update((d) => d.notifications.forEach((n) => n.role === role && (n.read = true)))}
            >
              Mark all read
            </button>
          </div>
          <ul className="scroll-thin max-h-96 overflow-y-auto">
            {items.map((n) => {
              const k = kindIcon[n.kind]
              return (
                <li key={n.id}>
                  <button
                    onClick={() => {
                      update((d) => {
                        const target = d.notifications.find((x) => x.id === n.id)
                        if (target) target.read = true
                      })
                      close()
                      if (n.link) navigate(n.link)
                    }}
                    className="flex w-full gap-3 rounded-xl p-2 text-left hover:bg-canvas"
                  >
                    <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', k.cls)}>
                      <k.icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn('block text-sm leading-snug', !n.read && 'font-semibold')}>{n.title}</span>
                      <span className="block text-xs text-muted">{relTime(n.at)}</span>
                    </span>
                    {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </Dropdown>
  )
}

const views = [
  { role: 'staff', label: 'Staff · Admin', to: '/' },
  { role: 'client', label: 'Client portal · Meera Iyer', to: '/client' },
  { role: 'vendor', label: 'Vendor portal · Gulmohar Decor', to: '/vendor' },
] as const

function UserMenu() {
  const user = useCurrentUser()
  const navigate = useNavigate()
  return (
    <Dropdown
      label="Account and role switch"
      triggerClassName="flex items-center gap-3 rounded-full py-1 pl-1 pr-1 text-left transition hover:bg-white/70 sm:pr-3"
      panelClassName="w-64"
      trigger={
        <>
          <Avatar name={user.name} />
          <span className="hidden sm:block">
            <span className="block text-sm font-bold leading-tight">{user.name}</span>
            <span className="block text-xs text-muted">{user.subtitle}</span>
          </span>
          <ChevronDown className="hidden size-4 text-muted sm:block" />
        </>
      }
    >
      {(close) => (
        <div>
          <p className="px-2 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-muted">Switch view (demo)</p>
          {views.map((v) => (
            <button
              key={v.role}
              onClick={() => {
                close()
                navigate(v.to)
              }}
              className={cn('flex w-full items-center justify-between rounded-xl px-2 py-2 text-left text-sm hover:bg-canvas', v.role === user.role && 'font-semibold text-brand-700')}
            >
              {v.label}
              {v.role === user.role && <Check className="size-4" />}
            </button>
          ))}
          <div className="my-1 border-t border-line" />
          <button
            onClick={() => {
              close()
              navigate('/login')
            }}
            className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-sm text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      )}
    </Dropdown>
  )
}
