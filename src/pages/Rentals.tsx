import { AlertTriangle, Armchair, PackageOpen, Plus, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../components/layout/PageHeader'
import { NewRentalOrderModal, RentalOrderCard } from '../components/shared/Rentals'
import { Button } from '../components/ui/Button'
import { SearchInput } from '../components/ui/form'
import { EmptyState, MiniStat, Tabs } from '../components/ui/misc'
import { RENTAL_STATUSES, type RentalStatus } from '../data'
import { daysUntil, inrCompact } from '../lib/format'
import { useDemo } from '../store'

type Filter = 'All' | RentalStatus

export default function Rentals() {
  const { db } = useDemo()
  const [tab, setTab] = useState<Filter>('All')
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)

  const term = q.trim().toLowerCase()
  const name = (id: string) => db.vendors.find((v) => v.id === id)?.name ?? ''
  const event = (id: string) => db.events.find((e) => e.id === id)?.name ?? ''
  const orders = db.rentals
    .filter((o) => (tab === 'All' || o.status === tab) && (!term || [o.no, name(o.vendorId), event(o.eventId), ...o.lines.map((l) => l.item)].some((x) => x.toLowerCase().includes(term))))
    .toSorted((a, b) => b.delivery.localeCompare(a.delivery))
  const overdue = db.rentals.filter((o) => o.status === 'Delivered' && daysUntil(o.pickup) < 0).length

  return (
    <>
      <PageHeader
        title="Rentals & Procurement"
        actions={
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" /> New rental order
          </Button>
        }
      />
      <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Armchair} label="Open orders" value={db.rentals.filter((o) => o.status !== 'Returned').length} />
        <MiniStat icon={PackageOpen} label="Out on events now" value={db.rentals.filter((o) => o.status === 'Delivered').length} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={Undo2} label="Returns overdue" value={overdue} tone={overdue ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'} />
        <MiniStat icon={AlertTriangle} label="Damage charges" value={inrCompact(db.rentals.reduce((s, o) => s + (o.returnCheck?.damage ?? 0), 0))} tone="bg-amber-100 text-amber-800" />
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Tabs<Filter> tabs={(['All', ...RENTAL_STATUSES] as const).map((s) => ({ id: s, label: s, count: s === 'All' ? db.rentals.length : db.rentals.filter((o) => o.status === s).length }))} value={tab} onChange={setTab} />
        <SearchInput value={q} onChange={setQ} placeholder="Search item, supplier, event…" className="w-full sm:ml-auto sm:w-72" />
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={Armchair} title="No orders here">
            Try another status or search.
          </EmptyState>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {orders.map((o) => (
            <RentalOrderCard key={o.id} order={o} showEvent />
          ))}
        </div>
      )}
      <NewRentalOrderModal open={adding} onClose={() => setAdding(false)} />
    </>
  )
}
