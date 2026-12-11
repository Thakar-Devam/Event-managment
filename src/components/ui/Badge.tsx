import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { toneClasses, type Tone } from './tones'

export function Badge({ tone = 'gray', dot, className, children }: { tone?: Tone; dot?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold', toneClasses[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/** Change pill from the reference design: soft green when good, solid red when bad. */
export function Trend({ value, good }: { value: string; good: boolean }) {
  return (
    <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold', good ? 'bg-emerald-200/80 text-emerald-800' : 'bg-rose-500 text-white')}>
      {value}
    </span>
  )
}
