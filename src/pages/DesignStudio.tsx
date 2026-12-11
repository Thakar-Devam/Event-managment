import { Download, Send } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { PageHeader } from '../components/layout/PageHeader'
import { Button, ButtonLink } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { SelectPill, Tabs } from '../components/ui/misc'
import { moodboards } from '../data/planning'
import { useDemo } from '../store'
import FloorPlan from './studio/FloorPlan'
import ThemeIdeas from './studio/ThemeIdeas'

type Tab = 'plan' | 'ideas' | 'mood'

export default function DesignStudio() {
  const { db } = useDemo()
  const [params, setParams] = useSearchParams()
  const [tab, setTab] = useState<Tab>('plan')
  const events = db.events.filter((e) => e.stage !== 'Completed')
  const ev = events.find((e) => e.id === params.get('event')) ?? events[0]

  return (
    <>
      <PageHeader
        title="Design Studio"
        subtitle="Floor plans, AI theme ideas and mood boards"
        actions={
          <SelectPill
            label="Event"
            value={ev.name}
            options={events.map((e) => e.name)}
            onChange={(name) => setParams({ event: events.find((e) => e.name === name)!.id }, { replace: true })}
          />
        }
      />
      <Tabs
        className="mb-5 w-fit max-w-full"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'plan', label: 'Floor plan' },
          { id: 'ideas', label: 'AI theme ideas' },
          { id: 'mood', label: 'Mood board' },
        ]}
      />
      {tab === 'plan' && <FloorPlan key={ev.id} ev={ev} />}
      {tab === 'ideas' && <ThemeIdeas key={ev.id} ev={ev} />}
      {tab === 'mood' && <MoodBoard key={ev.id} eventId={ev.id} />}
    </>
  )
}

function MoodBoard({ eventId }: { eventId: string }) {
  const { db } = useDemo()
  const ev = db.events.find((e) => e.id === eventId)!
  const designs = db.designs.filter((d) => d.eventId === eventId)
  const photos = [...new Set([...(moodboards[eventId] ?? []), ...designs.map((d) => d.image)])]
  const palette = [...new Set(designs.flatMap((d) => d.palette))].slice(0, 6)
  return (
    <Card
      title={`Mood board · ${ev.name}`}
      subtitle={ev.theme}
      action={
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => toast.success('Mood board PDF ready', { description: 'Demo: no file is created.' })}>
            <Download className="size-4" /> Export
          </Button>
          <Button size="sm" onClick={() => toast.success('Shared with the client', { description: 'It appears in their portal under Designs.' })}>
            <Send className="size-4" /> Share
          </Button>
        </div>
      }
    >
      {photos.length ? (
        <div className="columns-2 gap-3 md:columns-3 xl:columns-4">
          {photos.map((src, i) => (
            <img key={src} src={src} alt="" className={i % 3 === 0 ? 'mb-3 aspect-[3/4] w-full rounded-2xl object-cover' : 'mb-3 aspect-[4/3] w-full rounded-2xl object-cover'} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl bg-panel p-4 text-sm text-muted">
          No images yet. Add theme ideas from the AI tab or browse the <ButtonLink to="/catalog" variant="ghost" size="sm">Event Catalog</ButtonLink>.
        </p>
      )}
      {palette.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {palette.map((c) => (
            <span key={c} className="flex items-center gap-2 rounded-full bg-panel py-1 pl-1 pr-3 font-mono text-xs uppercase">
              <span className="size-6 rounded-full ring-1 ring-black/10" style={{ background: c }} />
              {c}
            </span>
          ))}
        </div>
      )}
    </Card>
  )
}
