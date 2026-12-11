import { Bot, Loader2, RotateCw, Save, Trash2 } from 'lucide-react'
import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { toast } from 'sonner'
import { addDoc } from '../../actions'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, inputClass } from '../../components/ui/form'
import type { EventItem } from '../../data'
import { cn } from '../../lib/cn'
import { autoArrange, overlaps, SEATS_PER_TABLE, SIZES, type Kind, type Placed } from '../../lib/floorplan'
import { useDemo } from '../../store'

const VENUES = { 'Lawn · 60 × 40 m': [60, 40], 'Banquet hall · 40 × 28 m': [40, 28], 'Beach deck · 34 × 24 m': [34, 24] } as const
type Venue = keyof typeof VENUES

const LOOK: Record<Kind, { label: string; fill: string; ink: string }> = {
  stage: { label: 'Stage', fill: '#4a4ee2', ink: '#ffffff' },
  dance: { label: 'Dance floor', fill: '#fde68a', ink: '#78350f' },
  table: { label: 'Round table (10)', fill: '#ffffff', ink: '#16171c' },
  bar: { label: 'Bar', fill: '#0f766e', ink: '#ffffff' },
  buffet: { label: 'Buffet', fill: '#c2643c', ink: '#ffffff' },
  dj: { label: 'DJ', fill: '#16171c', ink: '#ffffff' },
  booth: { label: 'Photo booth', fill: '#c2185b', ink: '#ffffff' },
  entrance: { label: 'Entrance', fill: '#9caf88', ink: '#ffffff' },
}
const snap = (v: number) => Math.round(v * 2) / 2
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export default function FloorPlan({ ev }: { ev: EventItem }) {
  const { update } = useDemo()
  const [venue, setVenue] = useState<Venue>(ev.city === 'Goa' ? 'Beach deck · 34 × 24 m' : ev.guests > 360 ? 'Lawn · 60 × 40 m' : 'Banquet hall · 40 × 28 m')
  const [guests, setGuests] = useState(ev.guests)
  const [items, setItems] = useState<Placed[]>(() => autoArrange(ev.guests, VENUES[venue][0], VENUES[venue][1]).items)
  const [selected, setSelected] = useState<string | null>(null)
  const [thinking, setThinking] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null)
  const counter = useRef(1)
  const [W, H] = VENUES[venue]

  const tables = items.filter((i) => i.kind === 'table')
  const tableNo = new Map(tables.map((t, i) => [t.id, i + 1]))
  const seats = tables.length * SEATS_PER_TABLE
  const clashes = items.filter((a) => items.some((b) => a !== b && overlaps(a, b))).length
  const sel = items.find((i) => i.id === selected)

  const move = (id: string, x: number, y: number) => setItems((list) => list.map((it) => (it.id === id ? { ...it, x: clamp(snap(x), 0, W - it.w), y: clamp(snap(y), 0, H - it.h) } : it)))
  const endDrag = () => {
    drag.current = null
  }
  const toSvg = (e: PointerEvent) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svgRef.current!.getScreenCTM()!.inverse())

  const arrange = () => {
    setThinking(true)
    // shortcut: a fixed layout rule dressed up as AI with a short delay, swap in a real layout model when there is one
    setTimeout(() => {
      const plan = autoArrange(guests, W, H)
      setItems(plan.items)
      setSelected(null)
      setThinking(false)
      if (plan.fits) toast.success(`Arranged ${plan.need} tables for ${guests} guests`, { description: 'Stage and dance floor at the head, aisle from the entrance, bar and buffet at the back.' })
      else toast.warning(`This venue seats about ${plan.capacity} guests`, { description: `Placed ${plan.capacity / SEATS_PER_TABLE} of ${plan.need} tables. Try the lawn or cocktail-style seating.` })
    }, 1200)
  }

  const add = (kind: Kind) => {
    const [w, h] = SIZES[kind]
    const id = `${kind}-${counter.current++}`
    setItems((list) => [...list, { id, kind, w, h, x: snap(W / 2 - w / 2), y: snap(H / 2 - h / 2) }])
    setSelected(id)
  }
  const remove = (id: string) => {
    setItems((list) => list.filter((i) => i.id !== id))
    setSelected(null)
  }
  const rotate = (id: string) => setItems((list) => list.map((it) => (it.id === id ? { ...it, w: it.h, h: it.w, x: clamp(it.x, 0, W - it.h), y: clamp(it.y, 0, H - it.w) } : it)))

  const onKey = (e: KeyboardEvent, it: Placed) => {
    const step = e.shiftKey ? 2 : 0.5
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (delta[e.key]) {
      e.preventDefault()
      move(it.id, it.x + delta[e.key][0], it.y + delta[e.key][1])
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      remove(it.id)
    }
  }

  const save = () => {
    update((d) => addDoc(d, { eventId: ev.id, name: `Floor plan – ${venue.split(' ·')[0]}, ${tables.length} tables.svg`, kind: 'Design', size: '64 KB', by: d.company.currentStaffId }))
    toast.success('Floor plan saved', { description: `Added to the documents of ${ev.name}.` })
  }

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]">
      <div className="grid grid-cols-1 content-start gap-5 sm:grid-cols-2 xl:grid-cols-1">
        <Card title="Venue & guests">
          <div className="grid grid-cols-1 gap-3">
            <Field label="Venue size">
              <select
                value={venue}
                onChange={(e) => {
                  const v = e.target.value as Venue
                  setVenue(v)
                  setItems(autoArrange(guests, VENUES[v][0], VENUES[v][1]).items)
                  setSelected(null)
                }}
                className={inputClass}
              >
                {Object.keys(VENUES).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </Field>
            <Field label="Guests to seat">
              <input type="number" min={10} max={2000} value={guests} onChange={(e) => setGuests(Math.max(0, Number(e.target.value) || 0))} className={inputClass} />
            </Field>
            <Button onClick={arrange} disabled={thinking || guests < 10}>
              {thinking ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
              {thinking ? 'Arranging…' : 'AI auto-arrange'}
            </Button>
            <p className="text-xs text-muted">Demo: the layout follows fixed seating rules.</p>
          </div>
        </Card>
        <Card title="Add items" subtitle="Drop in the centre, then drag">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(LOOK) as Kind[]).map((k) => (
              <button key={k} type="button" onClick={() => add(k)} className="flex items-center gap-2 rounded-xl bg-panel px-2.5 py-2 text-left text-xs font-semibold transition hover:bg-brand-50 hover:text-brand-700">
                <span className={cn('size-3.5 shrink-0 ring-1 ring-black/10', k === 'table' ? 'rounded-full' : 'rounded')} style={{ background: LOOK[k].fill }} />
                {LOOK[k].label}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Card className="min-w-0">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge tone={seats >= guests ? 'green' : 'amber'} dot>
            {tables.length} tables · {seats} seats {seats >= guests ? '· everyone seated' : `· ${guests - seats} short`}
          </Badge>
          {clashes > 0 && <Badge tone="red">{clashes} items overlap</Badge>}
          <div className="ml-auto flex flex-wrap gap-2">
            {sel && (
              <>
                <Button size="sm" variant="secondary" onClick={() => rotate(sel.id)}>
                  <RotateCw className="size-4" /> Rotate
                </Button>
                <Button size="sm" variant="secondary" onClick={() => remove(sel.id)}>
                  <Trash2 className="size-4" /> Remove
                </Button>
              </>
            )}
            <Button size="sm" onClick={save}>
              <Save className="size-4" /> Save to event
            </Button>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl bg-panel ring-1 ring-line">
          <svg
            ref={svgRef}
            viewBox={`-2 -2.5 ${W + 4} ${H + 4.5}`}
            className={cn('block h-auto w-full touch-none select-none', thinking && 'animate-pulse')}
            role="application"
            aria-label={`Floor plan, ${W} by ${H} metres. Drag items, or focus one and use the arrow keys.`}
            onPointerMove={(e) => drag.current && move(drag.current.id, toSvg(e).x - drag.current.dx, toSvg(e).y - drag.current.dy)}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <defs>
              <pattern id="fp-grid" width="5" height="5" patternUnits="userSpaceOnUse">
                <path d="M 5 0 L 0 0 0 5" fill="none" stroke="#dfe2ec" strokeWidth="0.06" />
              </pattern>
            </defs>
            <rect x={0} y={0} width={W} height={H} rx={0.6} fill="#ffffff" />
            <rect x={0} y={0} width={W} height={H} rx={0.6} fill="url(#fp-grid)" stroke="#c8cafb" strokeWidth={0.12} onPointerDown={() => setSelected(null)} />
            <text x={W / 2} y={-0.9} fontSize={0.9} textAnchor="middle" fill="#8a8ea0">
              {W} m
            </text>
            <text x={-0.9} y={H / 2} fontSize={0.9} textAnchor="middle" fill="#8a8ea0" transform={`rotate(-90 -0.9 ${H / 2})`}>
              {H} m
            </text>
            {items.map((it) => {
              const look = LOOK[it.kind]
              const isSel = it.id === selected
              const label = it.kind === 'table' ? `Table ${tableNo.get(it.id)}` : look.label
              return (
                <g
                  key={it.id}
                  transform={`translate(${it.x} ${it.y})`}
                  tabIndex={0}
                  role="button"
                  aria-label={`${label} at ${it.x} m, ${it.y} m`}
                  aria-pressed={isSel}
                  className="cursor-grab outline-none active:cursor-grabbing"
                  onFocus={() => setSelected(it.id)}
                  onKeyDown={(e) => onKey(e, it)}
                  onPointerDown={(e) => {
                    const p = toSvg(e)
                    drag.current = { id: it.id, dx: p.x - it.x, dy: p.y - it.y }
                    setSelected(it.id)
                    svgRef.current?.setPointerCapture(e.pointerId)
                  }}
                >
                  {it.kind === 'table' ? (
                    <>
                      {Array.from({ length: SEATS_PER_TABLE }, (_, i) => {
                        const a = (i / SEATS_PER_TABLE) * Math.PI * 2
                        return <circle key={i} cx={1.2 + Math.cos(a) * 1.05} cy={1.2 + Math.sin(a) * 1.05} r={0.2} fill="#c8cafb" />
                      })}
                      <circle cx={1.2} cy={1.2} r={0.78} fill={look.fill} stroke="#a4a7f7" strokeWidth={0.08} />
                      <text x={1.2} y={1.2} fontSize={0.62} fontWeight={700} textAnchor="middle" dominantBaseline="central" fill={look.ink}>
                        {tableNo.get(it.id)}
                      </text>
                    </>
                  ) : (
                    <>
                      <rect width={it.w} height={it.h} rx={0.35} fill={look.fill} />
                      <text x={it.w / 2} y={it.h / 2} fontSize={Math.min(0.95, it.h * 0.42, it.w / (look.label.length * 0.62))} fontWeight={700} textAnchor="middle" dominantBaseline="central" fill={look.ink}>
                        {look.label}
                      </text>
                    </>
                  )}
                  {isSel && <rect x={-0.35} y={-0.35} width={it.w + 0.7} height={it.h + 0.7} rx={0.5} fill="none" stroke="#4a4ee2" strokeWidth={0.14} strokeDasharray="0.45 0.3" />}
                </g>
              )
            })}
          </svg>
        </div>
        <p className="mt-3 text-xs text-muted">Grid squares are 5 m. Drag to move (snaps to 0.5 m). Keyboard: Tab to an item, arrows to nudge, Shift for bigger steps, Delete to remove.</p>
      </Card>
    </div>
  )
}
