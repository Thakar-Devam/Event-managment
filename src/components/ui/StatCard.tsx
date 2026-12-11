import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { Trend } from './Badge'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: ReactNode
  caption?: ReactNode
  trend?: { value: string; good: boolean }
  highlight?: boolean
}

/** KPI tile from the reference: icon tile, change pill, label, big number with a side caption. */
export function StatCard({ icon: Icon, label, value, caption, trend, highlight }: StatCardProps) {
  return (
    <div className={cn('relative overflow-hidden rounded-3xl p-5 sm:p-6', highlight ? 'bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-brand' : 'bg-white')}>
      {highlight && (
        <>
          <span aria-hidden className="absolute -right-10 -top-16 size-44 rounded-full bg-white/10" />
          <span aria-hidden className="absolute -bottom-20 right-16 size-40 rounded-full bg-white/5" />
        </>
      )}
      <div className="relative flex items-start justify-between gap-3">
        <span className={cn('grid size-12 place-items-center rounded-2xl', highlight ? 'bg-white text-ink' : 'bg-panel text-ink ring-1 ring-line')}>
          <Icon className="size-5" strokeWidth={1.8} />
        </span>
        {trend && <Trend {...trend} />}
      </div>
      <p className={cn('relative mt-6 text-sm font-medium', highlight ? 'text-white/85' : 'text-ink/80')}>{label}</p>
      <div className="relative mt-1.5 flex flex-wrap items-end gap-x-3 gap-y-1">
        <p className="text-[1.85rem] font-bold leading-none tracking-tight">{value}</p>
        {caption && <p className={cn('max-w-[9rem] text-xs leading-snug', highlight ? 'text-white/70' : 'text-muted')}>{caption}</p>}
      </div>
    </div>
  )
}
