import { AlertTriangle, Armchair, IndianRupee, PackageOpen, Plus } from 'lucide-react'
import { useState } from 'react'
import { NewRentalOrderModal, RentalOrderCard } from '../../components/shared/Rentals'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState, MiniStat } from '../../components/ui/misc'
import type { EventItem } from '../../data'
import { inrCompact } from '../../lib/format'
import { rentalTotal } from '../../lib/money'
import { useDemo } from '../../store'

export default function RentalsTab({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const [adding, setAdding] = useState(false)
  const orders = db.rentals.filter((r) => r.eventId === ev.id)
  const sum = (f: (o: (typeof orders)[number]) => number) => orders.reduce((s, o) => s + f(o), 0)
  const add = (
    <Button size="sm" onClick={() => setAdding(true)}>
      <Plus className="size-4" /> New rental order
    </Button>
  )
  return (
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <MiniStat icon={Armchair} label="Rental orders" value={orders.length} />
        <MiniStat icon={IndianRupee} label="Hire charges" value={inrCompact(sum((o) => rentalTotal(o.lines)))} tone="bg-emerald-100 text-emerald-700" />
        <MiniStat icon={PackageOpen} label="With us now" value={orders.filter((o) => o.status === 'Delivered').length} tone="bg-sky-100 text-sky-700" />
        <MiniStat icon={AlertTriangle} label="Damage charges" value={inrCompact(sum((o) => o.returnCheck?.damage ?? 0))} tone="bg-rose-100 text-rose-700" />
      </div>
      <Card title="Props, furniture and lights" subtitle="Orders go to suppliers through the vendor portal" action={orders.length > 0 && add}>
        {orders.length === 0 ? (
          <EmptyState icon={Armchair} title="Nothing rented yet" action={add}>
            Order chairs, tables, props, tents or lights from a rental supplier.
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {orders.map((o) => (
              <RentalOrderCard key={o.id} order={o} />
            ))}
          </div>
        )}
      </Card>
      <NewRentalOrderModal open={adding} onClose={() => setAdding(false)} eventId={ev.id} />
    </div>
  )
}
