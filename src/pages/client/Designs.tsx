import { Palette } from 'lucide-react'
import { PageHeader } from '../../components/layout/PageHeader'
import { DesignReviewCard } from '../../components/shared/DesignReviewCard'
import { EmptyState } from '../../components/ui/misc'
import { plural } from '../../lib/format'
import { useClientPortal } from './useClientPortal'

export default function ClientDesigns() {
  const { db, ev, planner } = useClientPortal()
  const designs = db.designs.filter((x) => x.eventId === ev.id)
  const waiting = designs.filter((x) => x.status === 'Shared').length
  const functions = [...new Set(designs.map((x) => x.subEvent))]

  return (
    <>
      <PageHeader
        title="Designs & approvals"
        subtitle={waiting ? `${plural(waiting, 'option')} waiting for you. Approve one, or tell ${planner.name.split(' ')[0]} what to change; every version is kept.` : 'Every version is kept until you approve the final one.'}
      />
      {designs.length === 0 ? (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={Palette} title="No designs yet">
            Your design options appear here as soon as the team shares them.
          </EmptyState>
        </div>
      ) : (
        functions.map((fn) => (
          <section key={fn} className="mb-8">
            <h2 className="mb-3 text-lg font-bold">{fn}</h2>
            <div className="space-y-5">
              {designs
                .filter((x) => x.subEvent === fn)
                .map((x) => (
                  <DesignReviewCard key={x.id} design={x} role="client" />
                ))}
            </div>
          </section>
        ))
      )}
    </>
  )
}
