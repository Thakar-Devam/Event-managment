import type { InvoiceStatus } from '../../lib/money'
import type { BookingStatus, DesignStatus, Issue, LeadStage, Leave, QuoteStatus, RentalStatus, Stage } from '../../data'

export const toneClasses = {
  green: 'bg-emerald-100 text-emerald-700',
  red: 'bg-rose-100 text-rose-700',
  amber: 'bg-amber-100 text-amber-800',
  brand: 'bg-brand-100 text-brand-700',
  gray: 'bg-gray-100 text-gray-600',
  sky: 'bg-sky-100 text-sky-700',
  violet: 'bg-violet-100 text-violet-700',
  pink: 'bg-pink-100 text-pink-700',
  dark: 'bg-ink text-white',
  // for badges on top of photos and highlights
  solid: 'bg-brand-600 text-white',
  white: 'bg-white/90 text-ink',
  glass: 'bg-black/55 text-white backdrop-blur',
} as const

export type Tone = keyof typeof toneClasses

export const stageTone: Record<Stage, Tone> = { Plan: 'violet', Arrange: 'amber', Execute: 'brand', Completed: 'green' }
export const invoiceTone: Record<InvoiceStatus, Tone> = { Paid: 'green', 'Partially paid': 'amber', Overdue: 'red', Due: 'sky' }
export const leadTone: Record<LeadStage, Tone> = { New: 'brand', Contacted: 'sky', Meeting: 'violet', Proposal: 'amber', Won: 'green', Lost: 'gray' }
export const designTone: Record<DesignStatus, Tone> = { Draft: 'gray', Shared: 'sky', 'Changes requested': 'amber', Approved: 'green' }
export const quoteTone: Record<QuoteStatus, Tone> = { Draft: 'amber', Sent: 'sky', Approved: 'green', Rejected: 'red', Superseded: 'gray' }
export const bookingTone: Record<BookingStatus, Tone> = { Shortlisted: 'sky', Requested: 'amber', Confirmed: 'green', Declined: 'gray' }
export const rentalTone: Record<RentalStatus, Tone> = { Requested: 'amber', Confirmed: 'sky', Delivered: 'brand', Returned: 'green' }
export const severityTone: Record<Issue['severity'], Tone> = { Low: 'gray', Medium: 'amber', High: 'red' }
export const leaveTone: Record<Leave['status'], Tone> = { Pending: 'amber', Approved: 'green', Rejected: 'red' }
