import { ChevronDown, Star, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { plural } from '../../lib/format'

export function ProgressBar({ value, className, barClassName = 'bg-brand-500' }: { value: number; className?: string; barClassName?: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className={cn('h-1.5 overflow-hidden rounded-full bg-canvas', className)}>
      <div className={cn('h-full rounded-full transition-all', barClassName)} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function IconTile({ icon: Icon, className }: { icon: LucideIcon; className?: string }) {
  return (
    <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl bg-panel text-ink ring-1 ring-line', className)}>
      <Icon className="size-[18px]" strokeWidth={1.8} />
    </span>
  )
}

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Icon className="size-6" />
      </span>
      <h3 className="mt-4 font-bold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** The rounded "This year ⌄" filter pill from the reference, built on a native select. */
export function SelectPill({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <label className="relative inline-flex shrink-0 items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none rounded-full bg-white py-2 pl-4 pr-11 text-sm font-medium ring-1 ring-line outline-none hover:ring-brand-200 focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-1.5 size-7 rounded-full bg-canvas p-1.5" />
    </label>
  )
}

/** Pill tab group for in-page sections. */
export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: readonly { id: T; label: string; count?: number }[]; value: T; onChange: (id: T) => void; className?: string }) {
  return (
    <div role="tablist" className={cn('scroll-thin flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          aria-selected={t.id === value}
          onClick={() => onChange(t.id)}
          className={cn('flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition', t.id === value ? 'bg-brand-600 text-white shadow-brand' : 'text-ink/70 hover:bg-canvas')}
        >
          {t.label}
          {t.count !== undefined && <span className={cn('rounded-full px-1.5 text-xs', t.id === value ? 'bg-white/20' : 'bg-canvas')}>{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

/** Compact KPI tile for page-level summary rows (StatCard is the big dashboard version). */
export function MiniStat({ icon: Icon, label, value, tone = 'bg-brand-50 text-brand-600' }: { icon: LucideIcon; label: string; value: ReactNode; tone?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-3xl bg-white p-4">
      <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl', tone)}>
        <Icon className="size-5" strokeWidth={1.9} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium leading-snug text-muted">{label}</p>
        <p className="truncate text-lg font-bold tracking-tight">{value}</p>
      </div>
    </div>
  )
}

/** Five stars; pass onChange to make it an input. */
export function Stars({ value, onChange, className = 'size-4' }: { value: number; onChange?: (n: number) => void; className?: string }) {
  const star = (n: number) => <Star className={cn(className, n <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'fill-line text-line')} />
  if (!onChange) {
    return (
      <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex shrink-0 gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n}>{star(n)}</span>
        ))}
      </span>
    )
  }
  return (
    <span role="radiogroup" aria-label="Rating" className="inline-flex shrink-0">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={n === value} aria-label={plural(n, 'star')} onClick={() => onChange(n)} className="rounded-md p-0.5 transition hover:scale-110">
          {star(n)}
        </button>
      ))}
    </span>
  )
}

/** The Indian food mark: green for pure veg, red when the menu has non-veg dishes. */
export function VegMark({ veg }: { veg: boolean }) {
  return (
    <span title={veg ? 'Pure veg' : 'Veg & non-veg'} className={cn('grid size-4 shrink-0 place-items-center rounded-[3px] border-2 bg-white', veg ? 'border-emerald-600' : 'border-rose-700')}>
      <span className={cn('size-1.5 rounded-full', veg ? 'bg-emerald-600' : 'bg-rose-700')} />
    </span>
  )
}
