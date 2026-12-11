import { CheckCircle2, Send, Share2, Upload } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { commentOnDesign, notify, setDesignStatus, shareNewDesignVersion } from '../../actions'
import type { Design } from '../../data'
import { cn } from '../../lib/cn'
import { relTime } from '../../lib/format'
import { useDemo } from '../../store'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { inputClass } from '../ui/form'
import { designTone } from '../ui/tones'

/** A design with its comment thread. Used by staff (Event Hub → Client review) and by the client portal. */
export function DesignReviewCard({ design, role }: { design: Design; role: 'staff' | 'client' }) {
  const { db, update } = useDemo()
  const [text, setText] = useState('')
  const ev = db.events.find((e) => e.id === design.eventId)
  const client = db.clients.find((c) => c.id === ev?.clientId)
  const me = role === 'staff' ? (db.staff.find((s) => s.id === db.company.currentStaffId)?.name ?? 'Planner') : (client?.name ?? 'Client')

  const send = (e: FormEvent) => {
    e.preventDefault()
    const msg = text.trim()
    if (!msg) return
    update((d) => {
      commentOnDesign(d, design.id, role, me, msg)
      if (role === 'client') notify(d, { role: 'staff', kind: 'review', title: `${me} commented on ${design.title}`, link: `/events/${design.eventId}/review` })
    })
    setText('')
    toast.success(role === 'client' ? 'Sent to your planner' : 'Reply sent to the client', { description: role === 'client' && design.status === 'Shared' ? 'The design is now marked “Changes requested”.' : undefined })
  }

  const approve = () => {
    update((d) => {
      setDesignStatus(d, design.id, 'Approved')
      commentOnDesign(d, design.id, role, me, role === 'client' ? 'Approved ✓' : 'Marked approved after the client confirmed on a call.')
      if (role === 'client') notify(d, { role: 'staff', kind: 'review', title: `${me} approved ${design.title}`, link: `/events/${design.eventId}/review` })
    })
    toast.success(`${design.title} approved`)
  }

  return (
    <article id={design.id} className="scroll-mt-6 rounded-3xl bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <div className="relative overflow-hidden rounded-2xl">
            <img src={design.image} alt={design.title} className="aspect-[4/3] w-full object-cover" />
            <span className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">v{design.version}</span>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge tone={designTone[design.status]} dot>
              {design.status}
            </Badge>
            <span className="text-xs text-muted">Updated {relTime(design.updatedAt)}</span>
          </div>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted">{design.subEvent}</p>
          <h3 className="text-lg font-bold">{design.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink/75">{design.notes}</p>
          <div className="mt-3 flex gap-1.5">
            {design.palette.map((c) => (
              <span key={c} title={c} className="size-6 rounded-full ring-1 ring-black/10" style={{ background: c }} />
            ))}
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <h4 className="mb-3 text-sm font-bold">Comments ({design.comments.length})</h4>
          {design.comments.length ? (
            <ul className="scroll-thin max-h-80 space-y-3 overflow-y-auto pr-1">
              {design.comments.map((c, i) => {
                const mine = c.by === role
                return (
                  <li key={c.at + i} className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
                    <Avatar name={c.name} size="xs" />
                    <div className={cn('max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm', mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-panel')}>
                      <p>{c.text}</p>
                      <p className={cn('mt-1 text-[11px]', mine ? 'text-white/70' : 'text-muted')}>
                        {c.name.split(' ')[0]} · on v{c.version} · {relTime(c.at)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="rounded-2xl bg-panel p-4 text-sm text-muted">{role === 'client' ? 'Tell us what you love or what to change.' : 'No comments yet. The client sees this design in their portal.'}</p>
          )}

          <form onSubmit={send} className="mt-4 flex gap-2">
            <label htmlFor={`c-${design.id}`} className="sr-only">
              Comment
            </label>
            <input id={`c-${design.id}`} value={text} onChange={(e) => setText(e.target.value)} placeholder={role === 'client' ? 'Ask for a change…' : 'Reply to the client…'} className={inputClass} />
            <Button type="submit" size="icon" aria-label="Send comment" disabled={!text.trim()}>
              <Send className="size-4" />
            </Button>
          </form>

          <div className="mt-4 flex flex-wrap gap-2">
            {role === 'staff' && design.status === 'Draft' && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  update((d) => setDesignStatus(d, design.id, 'Shared'))
                  toast.success('Shared with the client', { description: 'They can comment and approve it in their portal.' })
                }}
              >
                <Share2 className="size-4" /> Share with client
              </Button>
            )}
            {role === 'staff' && design.status === 'Changes requested' && (
              <Button
                size="sm"
                onClick={() => {
                  update((d) => shareNewDesignVersion(d, design.id, me))
                  toast.success(`v${design.version + 1} shared with the client`)
                }}
              >
                <Upload className="size-4" /> Share v{design.version + 1}
              </Button>
            )}
            {design.status === 'Shared' && (
              <Button size="sm" variant={role === 'client' ? 'primary' : 'secondary'} onClick={approve}>
                <CheckCircle2 className="size-4" /> {role === 'client' ? 'Approve this design' : 'Mark approved'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
