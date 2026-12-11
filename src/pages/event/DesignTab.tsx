import { MessageCircle, Palette, PenTool } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { EmptyState } from '../../components/ui/misc'
import { designTone } from '../../components/ui/tones'
import type { EventItem } from '../../data'
import { moodboards } from '../../data/planning'
import { relTime } from '../../lib/format'
import { useDemo } from '../../store'

export default function DesignTab({ ev }: { ev: EventItem }) {
  const { db } = useDemo()
  const designs = db.designs.filter((d) => d.eventId === ev.id)
  const palette = [...new Set(designs.flatMap((d) => d.palette))].slice(0, 8)
  const board = moodboards[ev.id] ?? [ev.cover]

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
      <Card
        title="Theme & mood board"
        subtitle={ev.theme}
        className="xl:col-span-2"
        action={
          <ButtonLink to={`/design-studio?event=${ev.id}`} size="sm">
            <PenTool className="size-4" /> Design Studio
          </ButtonLink>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {board.map((src, i) => (
            <img key={src} src={src} alt="" className={i === 0 ? 'col-span-2 row-span-2 aspect-square size-full rounded-2xl object-cover sm:aspect-auto' : 'aspect-[4/3] size-full rounded-2xl object-cover'} />
          ))}
        </div>
      </Card>
      <Card title="Colour palette" subtitle="Pulled from the shared designs">
        {palette.length ? (
          <ul className="grid grid-cols-1 gap-2.5">
            {palette.map((c) => (
              <li key={c} className="flex items-center gap-3">
                <span className="size-10 shrink-0 rounded-xl ring-1 ring-black/5" style={{ background: c }} />
                <span className="font-mono text-sm uppercase">{c}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Palette} title="No palette yet">
            Use the AI theme ideas in the Design Studio to get started.
          </EmptyState>
        )}
      </Card>

      <Card title="Designs" subtitle={`${designs.length} designs across the functions`} className="xl:col-span-3">
        {designs.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {designs.map((d) => (
              <Link key={d.id} to={`/events/${ev.id}/review#${d.id}`} className="group overflow-hidden rounded-2xl bg-panel transition hover:shadow-pop">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img src={d.image} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                  <Badge tone={designTone[d.status]} className="absolute left-3 top-3">
                    {d.status}
                  </Badge>
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">{d.subEvent}</p>
                  <p className="mt-0.5 font-semibold group-hover:text-brand-600">{d.title}</p>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted">
                    <span className="flex gap-1">
                      {d.palette.map((c) => (
                        <span key={c} className="size-4 rounded-full ring-1 ring-black/10" style={{ background: c }} />
                      ))}
                    </span>
                    <span className="flex items-center gap-1">
                      v{d.version} · <MessageCircle className="size-3.5" /> {d.comments.length} · {relTime(d.updatedAt)}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState icon={PenTool} title="No designs yet" action={<ButtonLink to={`/design-studio?event=${ev.id}`}>Open Design Studio</ButtonLink>}>
            Create floor plans and theme options, then share them with the client for review.
          </EmptyState>
        )}
      </Card>
    </div>
  )
}
