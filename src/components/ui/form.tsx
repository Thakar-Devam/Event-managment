import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

// Size classes live in the variants because cn() doesn't resolve conflicting utilities (h-9 can't override h-11).
const fieldBase = 'rounded-xl bg-canvas px-3.5 text-sm outline-none ring-1 ring-transparent transition placeholder:text-muted focus:bg-white focus:ring-brand-400 user-invalid:ring-rose-400'
export const inputClass = `h-11 w-full ${fieldBase}`
/** Compact field for inline rows; the caller sets the width. */
export const inputSmClass = `h-9 ${fieldBase}`
export const textareaClass = `w-full py-3 ${fieldBase}`

export function Field({ label, hint, className, children }: { label: string; hint?: string; className?: string; children: ReactNode }) {
  return (
    <label className={cn('block', className)}>
      <span className="mb-1.5 block text-xs font-semibold text-ink/70">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <label className={cn('relative flex items-center', className)}>
      <span className="sr-only">{placeholder}</span>
      <Search className="pointer-events-none absolute left-3.5 size-4 text-muted" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 w-full rounded-full bg-white pl-10 pr-4 text-sm outline-none ring-1 ring-line placeholder:text-muted focus:ring-2 focus:ring-brand-400"
      />
    </label>
  )
}
