import { Check } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '../../lib/cn'

/** A checkpoint chip for the spec's gates (booking, set build): green when met, links to where it gets done. */
export function Gate({ ok, label, to }: { ok: boolean; label: string; to: string }) {
  return (
    <Link to={to} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold', ok ? 'bg-emerald-100 text-emerald-800' : 'bg-white text-amber-900 ring-1 ring-amber-200 hover:ring-amber-400')}>
      {ok ? <Check className="size-3.5" /> : <span className="size-2 rounded-full bg-amber-500" />}
      {label}
    </Link>
  )
}
