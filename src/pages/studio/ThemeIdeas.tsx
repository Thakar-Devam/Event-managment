import { ImagePlus, Loader2, Plus, Sparkles, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { addDesign } from '../../actions'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import type { EventItem } from '../../data'
import { THEME_IDEAS } from '../../data/planning'
import { cn } from '../../lib/cn'
import { inrCompact } from '../../lib/format'
import { useDemo } from '../../store'

const VIBES = ['Royal', 'Heritage', 'Boho', 'Pastel', 'Minimal', 'Tropical', 'Rustic']
type Idea = (typeof THEME_IDEAS)[number]

// shortcut: suggestions and "generated" images come from a fixed pool with fake delays, replace with a real image model later
export default function ThemeIdeas({ ev }: { ev: EventItem }) {
  const { update } = useDemo()
  const navigate = useNavigate()
  const [vibes, setVibes] = useState<string[]>(ev.city === 'Goa' ? ['Tropical', 'Boho'] : ['Royal'])
  const [loading, setLoading] = useState(false)
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [images, setImages] = useState<Record<string, 'loading' | 'done'>>({})

  const suggest = () => {
    setLoading(true)
    setImages({})
    setTimeout(() => {
      const score = (i: Idea) => i.vibes.filter((v) => vibes.includes(v)).length * 2 + (i.types.includes(ev.type) ? 1 : 0)
      setIdeas(THEME_IDEAS.toSorted((a, b) => score(b) - score(a)).slice(0, 3))
      setLoading(false)
    }, 1400)
  }

  const generate = (name: string) => {
    setImages((m) => ({ ...m, [name]: 'loading' }))
    setTimeout(() => setImages((m) => ({ ...m, [name]: 'done' })), 1600)
  }

  const keep = (idea: Idea) => {
    update((d) => addDesign(d, { eventId: ev.id, subEvent: ev.subEvents[0]?.name ?? 'Main event', title: idea.name, image: idea.image, palette: idea.palette, notes: idea.description }))
    toast.success(`“${idea.name}” added as a draft design`, { description: 'Share it with the client from Client review.', action: { label: 'Review', onClick: () => navigate(`/events/${ev.id}/review`) } })
  }

  return (
    <div className="space-y-5">
      <Card title="Describe the mood" subtitle={`For ${ev.name} · ${ev.type} in ${ev.city}, ${ev.guests} guests`}>
        <div className="flex flex-wrap items-center gap-2">
          {VIBES.map((v) => {
            const on = vibes.includes(v)
            return (
              <button key={v} type="button" aria-pressed={on} onClick={() => setVibes((list) => (on ? list.filter((x) => x !== v) : [...list, v]))} className={cn('rounded-full px-4 py-2 text-sm font-semibold ring-1 transition', on ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink/70 ring-line hover:ring-brand-300')}>
                {v}
              </button>
            )
          })}
          <Button className="ml-auto" onClick={suggest} disabled={loading || !vibes.length}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {loading ? 'Thinking…' : 'Suggest themes'}
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted">Demo: suggestions are simulated from a curated pool of past themes.</p>
      </Card>

      {loading && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-3xl bg-white" />
          ))}
        </div>
      )}

      {!loading && ideas.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {ideas.map((idea) => (
            <article key={idea.name} className="flex flex-col overflow-hidden rounded-3xl bg-white">
              <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-linear-to-br from-brand-50 to-canvas">
                {images[idea.name] === 'done' ? (
                  <>
                    <img src={idea.image} alt={`AI preview: ${idea.name}`} className="size-full object-cover" />
                    <Badge tone="glass" className="absolute left-3 top-3">
                      AI preview · demo
                    </Badge>
                  </>
                ) : images[idea.name] === 'loading' ? (
                  <span className="flex flex-col items-center gap-2 text-sm font-semibold text-brand-700">
                    <Loader2 className="size-6 animate-spin" /> Generating image…
                  </span>
                ) : (
                  <div className="flex h-full w-full">
                    {idea.palette.map((c) => (
                      <span key={c} className="flex-1" style={{ background: c }} />
                    ))}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap gap-1.5">
                  {idea.vibes.map((v) => (
                    <Badge key={v} tone={vibes.includes(v) ? 'brand' : 'gray'}>
                      {v}
                    </Badge>
                  ))}
                </div>
                <h3 className="mt-3 text-lg font-bold">{idea.name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/75">{idea.description}</p>
                <p className="mt-3 text-xs text-muted">
                  Decor estimate {inrCompact(idea.decor[0])} – {inrCompact(idea.decor[1])}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-4">
                  {images[idea.name] !== 'done' && (
                    <Button size="sm" variant="secondary" onClick={() => generate(idea.name)} disabled={images[idea.name] === 'loading'}>
                      <ImagePlus className="size-4" /> Generate design image
                    </Button>
                  )}
                  <Button size="sm" onClick={() => keep(idea)}>
                    <Plus className="size-4" /> Add to designs
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !ideas.length && (
        <Card>
          <div className="flex flex-col items-center py-10 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
              <Wand2 className="size-6" />
            </span>
            <p className="mt-4 font-bold">Pick a few vibes and press “Suggest themes”</p>
            <p className="mt-1 max-w-sm text-sm text-muted">You get three themes with palettes and decor budgets, and can generate a preview image for each.</p>
          </div>
        </Card>
      )}
    </div>
  )
}
