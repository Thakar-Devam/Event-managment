import { cn } from '../../lib/cn'

const palette = [
  'bg-brand-100 text-brand-700',
  'bg-amber-100 text-amber-800',
  'bg-emerald-100 text-emerald-700',
  'bg-rose-100 text-rose-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-orange-100 text-orange-700',
  'bg-teal-100 text-teal-700',
]
const sizes = { xs: 'size-7 text-[10px]', sm: 'size-9 text-xs', md: 'size-11 text-sm', lg: 'size-14 text-base' }

/** Initials avatar with a stable colour per name (no photos needed, works offline). */
export function Avatar({ name, size = 'md', className }: { name: string; size?: keyof typeof sizes; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('')
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0)
  return (
    <span title={name} className={cn('inline-grid shrink-0 place-items-center rounded-full font-bold', palette[hash % palette.length], sizes[size], className)}>
      {initials}
    </span>
  )
}
