import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../../lib/cn'

const variants = {
  primary: 'bg-brand-600 text-white shadow-brand hover:bg-brand-700',
  secondary: 'bg-white text-ink ring-1 ring-line hover:bg-panel',
  ghost: 'text-ink/70 hover:bg-canvas hover:text-ink',
  dark: 'bg-ink text-white hover:bg-black',
  danger: 'bg-rose-500 text-white hover:bg-rose-600',
}
const sizes = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-sm', icon: 'size-11' }
const base = 'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl font-semibold transition disabled:pointer-events-none disabled:opacity-50'

type Variant = keyof typeof variants
type Size = keyof typeof sizes

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type={type} className={cn(base, variants[variant], sizes[size], className)} {...props} />
}

export function ButtonLink({ to, variant = 'primary', size = 'md', className, children }: { to: string; variant?: Variant; size?: Size; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className={cn(base, variants[variant], sizes[size], className)}>
      {children}
    </Link>
  )
}
