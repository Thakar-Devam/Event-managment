import { Heart, MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { notify, sendMessage, shareIdea } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { CatalogDetail, CatalogGrid } from '../../components/shared/Catalog'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Tabs } from '../../components/ui/misc'
import type { CatalogItem, EventType } from '../../data'
import { useDemo } from '../../store'
import { useClientPortal } from './useClientPortal'

export default function ClientIdeas() {
  const { update } = useDemo()
  const { db, ev, client, planner, plannerThread } = useClientPortal()
  const navigate = useNavigate()
  const [openId, setOpenId] = useState<string>()
  const [type, setType] = useState<EventType | 'All'>(ev.type)

  const mine = db.ideas.filter((i) => i.clientId === client.id)
  const pick = (by: 'staff' | 'client') => mine.filter((i) => i.by === by).flatMap((i) => db.catalog.filter((c) => c.id === i.catalogId))
  const fromPlanner = pick('staff')
  const saved = pick('client')
  const types = [...new Set(db.catalog.map((c) => c.type))]
  const browse = db.catalog.filter((c) => type === 'All' || c.type === type)
  const item = db.catalog.find((c) => c.id === openId)
  const isMine = (id: string) => mine.some((i) => i.catalogId === id)
  const marked = (id: string) => isMine(id) && <Badge tone="white">♥ In your ideas</Badge>

  const save = (c: CatalogItem) => {
    update((d) => {
      shareIdea(d, client.id, c.id, 'client')
      notify(d, { role: 'staff', kind: 'review', title: `${client.name} saved “${c.title}” as an idea`, link: `/clients/${client.id}` })
    })
    toast.success('Saved to your ideas', { description: `${planner.name} can see it too.` })
  }
  const ask = (c: CatalogItem) => {
    if (!plannerThread) return
    update((d) => sendMessage(d, plannerThread, client.id, `Could we do something like “${c.title}” for our wedding?`))
    setOpenId(undefined)
    navigate(`/client/messages?thread=${plannerThread}`)
  }

  const section = (title: string, sub: string, items: CatalogItem[]) =>
    items.length > 0 && (
      <section className="mb-8">
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mb-4 text-sm text-muted">{sub}</p>
        <CatalogGrid items={items} onOpen={setOpenId} marked={marked} />
      </section>
    )

  return (
    <>
      <PageHeader title="Explore ideas" subtitle="Real events we have delivered: the themes, venues and what they cost" />
      {section(`Picked for you by ${planner.name.split(' ')[0]}`, 'Ideas your planner thinks would suit your wedding', fromPlanner)}
      {section('Saved by you', 'Tap any idea to look closer or ask about it', saved)}

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Browse past events</h2>
            <p className="text-sm text-muted">Amounts are what each event cost its hosts, before GST</p>
          </div>
          <Tabs<EventType | 'All'> tabs={[{ id: 'All', label: 'All' }, ...types.map((t) => ({ id: t, label: t }))]} value={type} onChange={setType} />
        </div>
        <CatalogGrid items={browse} onOpen={setOpenId} marked={marked} />
      </section>

      <CatalogDetail
        item={item}
        onClose={() => setOpenId(undefined)}
        footer={
          item && (
            <>
              <Button variant="secondary" onClick={() => ask(item)}>
                <MessagesSquare className="size-4" /> Ask {planner.name.split(' ')[0]} about this
              </Button>
              {isMine(item.id) ? (
                <Badge tone="green">In your ideas</Badge>
              ) : (
                <Button onClick={() => save(item)}>
                  <Heart className="size-4" /> Save to my ideas
                </Button>
              )}
            </>
          )
        }
      />
    </>
  )
}
