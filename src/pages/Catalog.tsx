import { Copy, Images, Send } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { applyCatalogTemplate, shareIdea } from '../actions'
import { PageHeader } from '../components/layout/PageHeader'
import { CatalogDetail, CatalogGrid } from '../components/shared/Catalog'
import { Button } from '../components/ui/Button'
import { SearchInput } from '../components/ui/form'
import { EmptyState, SelectPill } from '../components/ui/misc'
import { EVENT_TYPES } from '../data'
import { clientLabel } from '../lib/format'
import { useDemo } from '../store'

const ALL_TYPES = 'All types'
const ALL_CITIES = 'All cities'
const BUDGETS = { 'Any budget': [0, Infinity], 'Under ₹25 L': [0, 2_500_000], '₹25 L – ₹75 L': [2_500_000, 7_500_000], 'Above ₹75 L': [7_500_000, Infinity] } as const
type BudgetBand = keyof typeof BUDGETS

export default function Catalog() {
  const { db, update } = useDemo()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [type, setType] = useState(ALL_TYPES)
  const [city, setCity] = useState(ALL_CITIES)
  const [band, setBand] = useState<BudgetBand>('Any budget')
  const [params] = useSearchParams()
  const [openId, setOpenId] = useState(params.get('open') ?? undefined)
  const [mode, setMode] = useState<'template' | 'share' | null>(null)
  const [target, setTarget] = useState('')

  const term = q.trim().toLowerCase()
  const [min, max] = BUDGETS[band]
  const items = db.catalog.filter(
    (c) =>
      (type === ALL_TYPES || c.type === type) &&
      (city === ALL_CITIES || c.city === city) &&
      c.cost >= min &&
      c.cost < max &&
      (!term || [c.title, c.theme, c.venue, ...c.tags].some((v) => v.toLowerCase().includes(term))),
  )
  const item = db.catalog.find((c) => c.id === openId)
  const planning = db.events.filter((e) => e.stage === 'Plan' || e.stage === 'Arrange')
  const activeClients = db.clients.filter((c) => db.events.some((e) => e.clientId === c.id && e.stage !== 'Completed'))

  const close = () => {
    setOpenId(undefined)
    setMode(null)
  }
  const choose = (m: 'template' | 'share') => {
    setMode(m)
    setTarget(m === 'template' ? (planning[0]?.id ?? '') : (activeClients[0]?.id ?? ''))
  }
  const confirm = () => {
    if (!item || !target) return
    if (mode === 'template') {
      const ev = db.events.find((e) => e.id === target)
      update((d) => applyCatalogTemplate(d, target, item.id))
      toast.success(`Template applied to ${ev?.name}`, { description: `Theme copied and ${item.vendorIds.length} vendor shortlist tasks added.`, action: { label: 'Open event', onClick: () => navigate(`/events/${target}/planning`) } })
    } else {
      const client = db.clients.find((c) => c.id === target)
      update((d) => shareIdea(d, target, item.id, 'staff'))
      toast.success(`Shared with ${client?.name}`, { description: 'It appears under Explore ideas in their portal.' })
    }
    close()
  }

  const footer = !item ? null : mode ? (
    <div className="flex w-full flex-wrap items-center justify-end gap-2">
      <label className="flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold">
        {mode === 'template' ? 'Apply to' : 'Share with'}
        <select value={target} onChange={(e) => setTarget(e.target.value)} className="h-10 min-w-0 flex-1 rounded-xl bg-canvas px-3 text-sm font-medium outline-none focus:ring-2 focus:ring-brand-400">
          {mode === 'template'
            ? planning.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))
            : activeClients.map((c) => (
                <option key={c.id} value={c.id}>
                  {clientLabel(c)}
                </option>
              ))}
        </select>
      </label>
      <Button variant="secondary" onClick={() => setMode(null)}>
        Back
      </Button>
      <Button onClick={confirm}>{mode === 'template' ? 'Apply template' : 'Share'}</Button>
    </div>
  ) : (
    <>
      <Button variant="secondary" onClick={() => choose('share')}>
        <Send className="size-4" /> Share with client
      </Button>
      <Button onClick={() => choose('template')}>
        <Copy className="size-4" /> Use as template
      </Button>
    </>
  )

  return (
    <>
      <PageHeader title="Event Catalog" subtitle="Past events to reuse as templates and to inspire clients" />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} placeholder="Search theme, venue, tag…" className="w-full sm:w-72" />
        <SelectPill label="Event type" value={type} onChange={setType} options={[ALL_TYPES, ...EVENT_TYPES]} />
        <SelectPill label="City" value={city} onChange={setCity} options={[ALL_CITIES, ...new Set(db.catalog.map((c) => c.city))]} />
        <SelectPill label="Budget" value={band} onChange={(v) => setBand(v as BudgetBand)} options={Object.keys(BUDGETS)} />
        <p className="ml-auto text-sm text-muted">{items.length} of {db.catalog.length} events</p>
      </div>
      {items.length ? (
        <CatalogGrid items={items} onOpen={setOpenId} />
      ) : (
        <div className="rounded-3xl bg-white">
          <EmptyState icon={Images} title="No past events match">
            Try another city or budget.
          </EmptyState>
        </div>
      )}
      <CatalogDetail item={item} onClose={close} footer={footer} />
    </>
  )
}
