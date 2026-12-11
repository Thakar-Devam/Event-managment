import { CalendarDays, Heart, IndianRupee, MapPin, Sparkles, Star, Users } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { CatalogItem } from '../../data'
import { cn } from '../../lib/cn'
import { fmtDate, inr, inrCompact } from '../../lib/format'
import { useDemo } from '../../store'
import { Badge } from '../ui/Badge'
import { Modal } from '../ui/Modal'

/** Past events as inspiration cards. Used by the staff catalog and the client portal's "Explore ideas". */
export function CatalogGrid({ items, onOpen, marked }: { items: CatalogItem[]; onOpen: (id: string) => void; marked?: (id: string) => ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((c) => (
        <button key={c.id} type="button" onClick={() => onOpen(c.id)} className="group flex flex-col overflow-hidden rounded-3xl bg-white text-left transition hover:-translate-y-0.5 hover:shadow-pop">
          <div className="relative aspect-[4/3] w-full overflow-hidden">
            <img src={c.photos[0]} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold">
              <Star className="size-3.5 fill-amber-400 text-amber-400" /> {c.rating}
            </span>
            <span className="absolute right-3 top-3">{marked?.(c.id)}</span>
          </div>
          <div className="flex flex-1 flex-col p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
              {c.type} · {c.city}
            </p>
            <p className="mt-1 font-bold group-hover:text-brand-600">{c.title}</p>
            <p className="truncate text-sm text-muted">{c.venue}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.tags.map((t) => (
                <span key={t} className="rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-ink/70">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-sm">
              <span className="flex items-center gap-1 text-muted">
                <Users className="size-4" /> {c.guests} guests
              </span>
              <span className="font-bold">{inrCompact(c.cost)}</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}

/** Gallery + facts + vendors of one catalog item; the caller supplies the footer actions. */
export function CatalogDetail({ item, onClose, footer }: { item?: CatalogItem; onClose: () => void; footer?: ReactNode }) {
  return (
    <Modal open={!!item} onClose={onClose} title={item?.title} size="xl" footer={footer}>
      {item && <Detail key={item.id} item={item} />}
    </Modal>
  )
}

function Detail({ item }: { item: CatalogItem }) {
  const { db } = useDemo()
  const [photo, setPhoto] = useState(0)
  const vendors = item.vendorIds.map((id) => db.vendors.find((v) => v.id === id)).filter((v) => v !== undefined)
  const facts = [
    { icon: MapPin, label: 'Venue', value: `${item.venue}, ${item.city}` },
    { icon: CalendarDays, label: 'Delivered', value: fmtDate(item.date) },
    { icon: Users, label: 'Guests', value: String(item.guests) },
    { icon: IndianRupee, label: 'Total cost', value: `${inrCompact(item.cost)} · ${inr(Math.round(item.cost / item.guests))} per guest` },
  ]
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <img src={item.photos[photo]} alt={`${item.title}, photo ${photo + 1}`} className="aspect-[4/3] w-full rounded-2xl object-cover" />
        <div className="mt-3 flex gap-2">
          {item.photos.map((src, i) => (
            <button key={src} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === photo} onClick={() => setPhoto(i)} className={cn('overflow-hidden rounded-xl ring-2 transition', i === photo ? 'ring-brand-500' : 'ring-transparent opacity-70 hover:opacity-100')}>
              <img src={src} alt="" className="h-14 w-20 object-cover" />
            </button>
          ))}
        </div>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{item.type}</Badge>
          <Badge tone="amber">
            <Star className="size-3 fill-current" /> {item.rating} client rating
          </Badge>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-ink/80">
          <Sparkles className="size-4 text-brand-500" /> Theme: {item.theme}
        </p>
        <dl className="mt-4 space-y-3">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex gap-3 text-sm">
              <Icon className="mt-0.5 size-4 shrink-0 text-muted" />
              <div className="min-w-0">
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
        <h3 className="mt-5 text-sm font-bold">Highlights</h3>
        <ul className="mt-2 space-y-1.5 text-sm">
          {item.highlights.map((h) => (
            <li key={h} className="flex gap-2">
              <Heart className="mt-0.5 size-4 shrink-0 text-rose-400" /> {h}
            </li>
          ))}
        </ul>
        <h3 className="mt-5 text-sm font-bold">Vendors on this event</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {vendors.map((v) => (
            <li key={v.id} className="rounded-xl bg-panel px-3 py-1.5 text-xs">
              <span className="font-semibold">{v.name}</span> <span className="text-muted">· {v.category}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
