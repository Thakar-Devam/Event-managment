import type { TooltipContentProps } from 'recharts'

type Props = Partial<Pick<TooltipContentProps<number, string>, 'active' | 'payload' | 'label'>> & {
  format?: (v: number) => string
}

/** Black rounded tooltip with coloured dots, as in the reference chart. */
export function DarkTooltip({ active, payload, label, format = (v) => String(v) }: Props) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-pop">
      {label !== undefined && <p className="mb-1.5 text-xs text-white/60">{label}</p>}
      {payload.map((p) => (
        <p key={String(p.dataKey)} className="flex items-center gap-2 py-0.5">
          <span className="size-2.5 rounded-full ring-2 ring-white/80" style={{ background: p.color }} />
          <span className="font-semibold">{format(Number(p.value))}</span>
          <span className="text-white/60">{p.name}</span>
        </p>
      ))}
    </div>
  )
}
