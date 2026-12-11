import { Link } from 'react-router'
import { cn } from '../../lib/cn'

export function Logo({ to = '/', className }: { to?: string; className?: string }) {
  return (
    <Link to={to} className={cn('flex items-center', className)} aria-label="Event Manager home">
      <span className="text-xl font-bold tracking-tight">
        Event <span className="text-brand-600">Manager</span>
      </span>
    </Link>
  )
}
