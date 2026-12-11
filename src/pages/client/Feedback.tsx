import { MessageSquareHeart, Pencil } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { notify, saveFeedback } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { textareaClass } from '../../components/ui/form'
import { Stars } from '../../components/ui/misc'
import { cn } from '../../lib/cn'
import { relTime } from '../../lib/format'
import { useDemo } from '../../store'
import { useClientPortal } from './useClientPortal'

const PROMPTS = ['Quick replies', 'Creative ideas', 'Clear pricing', 'Calm under pressure', 'Great vendors']

export default function ClientFeedback() {
  const { update } = useDemo()
  const { db, ev, client, planner } = useClientPortal()
  const saved = db.feedback.find((f) => f.eventId === ev.id)
  const [editing, setEditing] = useState(!saved)
  const [rating, setRating] = useState(saved?.rating ?? 0)
  const [text, setText] = useState(saved?.text ?? '')
  const done = ev.stage === 'Completed'

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!rating) return toast.error('Pick a star rating first')
    update((d) => {
      saveFeedback(d, { eventId: ev.id, rating, text: text.trim(), by: client.name })
      notify(d, { role: 'staff', kind: 'review', title: `${client.name} rated us ${rating}/5`, link: `/clients/${client.id}` })
    })
    setEditing(false)
    toast.success('Thank you!', { description: `${planner.name.split(' ')[0]} and the team will read this today.` })
  }

  return (
    <>
      <PageHeader title="Feedback" subtitle={done ? 'How was your celebration?' : 'How is the planning going so far?'} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card title={done ? 'Rate your celebration' : 'Rate your planning experience'} subtitle="Your planner reads every note" className="xl:col-span-2">
          {saved && !editing ? (
            <figure>
              <Stars value={saved.rating} className="size-6" />
              <blockquote className="mt-3 text-lg font-medium leading-snug">“{saved.text}”</blockquote>
              <figcaption className="mt-2 text-sm text-muted">You, {relTime(saved.at)}</figcaption>
              <Button variant="secondary" className="mt-4" onClick={() => setEditing(true)}>
                <Pencil className="size-4" /> Edit
              </Button>
            </figure>
          ) : (
            <form onSubmit={submit}>
              <Stars value={rating} onChange={setRating} className="size-8" />
              <p className="mt-4 text-sm font-semibold">What stood out?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setText((t) => (t.includes(p) ? t : [t.trim(), `${p}.`].filter(Boolean).join(' ')))}
                    className={cn('rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition', text.includes(p) ? 'bg-brand-50 text-brand-700 ring-brand-300' : 'ring-line hover:bg-panel')}
                  >
                    {p}
                  </button>
                ))}
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                required
                minLength={5}
                rows={4}
                aria-label="Your feedback"
                placeholder="What did you love? What could we do better?"
                className={cn(textareaClass, 'mt-3')}
              />
              <div className="mt-3 flex justify-end">
                <Button type="submit">
                  <MessageSquareHeart className="size-4" /> Send feedback
                </Button>
              </div>
            </form>
          )}
        </Card>
        <Card title="What happens next">
          <ul className="space-y-3 text-sm">
            <li>Your planner and the team see your rating straight away.</li>
            <li>{done ? 'Your photos and films are shared in Messages as they’re ready.' : 'After the wedding we’ll ask for a short review of the day itself.'}</li>
            <li>Change your answer any time; we keep only the latest.</li>
          </ul>
        </Card>
      </div>
    </>
  )
}
