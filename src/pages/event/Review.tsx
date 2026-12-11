import { MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'
import { DesignReviewCard } from '../../components/shared/DesignReviewCard'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState, Tabs } from '../../components/ui/misc'
import type { DesignStatus, EventItem } from '../../data'
import { useDemo } from '../../store'

const FILTERS: { id: DesignStatus | 'All'; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Shared', label: 'Waiting on client' },
  { id: 'Changes requested', label: 'Changes requested' },
  { id: 'Approved', label: 'Approved' },
]

export default function Review({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const { hash } = useLocation()
  const [filter, setFilter] = useState<DesignStatus | 'All'>('All')
  const designs = db.designs.filter((d) => d.eventId === ev.id)
  const shown = designs.filter((d) => filter === 'All' || d.status === filter)

  // links from the Design tab point at one design (#ds4)
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hash])

  if (!designs.length) {
    return (
      <Card>
        <EmptyState icon={MessageCircle} title="Nothing to review yet" action={<ButtonLink to={`/design-studio?event=${ev.id}`}>Open Design Studio</ButtonLink>}>
          Share a design with the client and their comments appear here.
        </EmptyState>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <Tabs value={filter} onChange={setFilter} tabs={FILTERS.map((f) => ({ ...f, count: f.id === 'All' ? designs.length : designs.filter((d) => d.status === f.id).length }))} className="w-fit max-w-full" />
      {shown.map((d) => (
        <DesignReviewCard key={d.id} design={d} role="staff" />
      ))}
      {!shown.length && (
        <Card>
          <EmptyState icon={MessageCircle} title="No designs in this state" />
        </Card>
      )}
    </div>
  )
}
