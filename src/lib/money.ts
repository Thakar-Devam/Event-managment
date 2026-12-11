// Quote, GST and payment maths. Import-free so tests can run it directly with Node.

export const GST_RATE = 0.18

/** GST on a taxable amount: CGST 9% + SGST 9% within the state, IGST 18% across states. */
export function withGst(taxable: number, interState = false) {
  const igst = interState ? Math.round(taxable * GST_RATE) : 0
  const cgst = interState ? 0 : Math.round((taxable * GST_RATE) / 2)
  const sgst = cgst
  const gst = cgst + sgst + igst
  return { taxable, cgst, sgst, igst, gst, total: taxable + gst }
}

/** Quote lines → subtotal, discount (applied before tax), GST split and grand total. */
export function quoteTotals(lines: { qty: number; rate: number }[], discountPct = 0, interState = false) {
  const subtotal = lines.reduce((sum, l) => sum + l.qty * l.rate, 0)
  const discount = Math.round((subtotal * discountPct) / 100)
  return { subtotal, discount, ...withGst(subtotal - discount, interState) }
}

/** Average spend per guest seen in past events, by package tier. */
export const TIERS = { Classic: 6000, Premium: 14000, Luxury: 25000 } as const
export type Tier = keyof typeof TIERS

/** The package tier that matches a client's budget per guest. */
export function suggestTier(budget: number, guests: number): Tier {
  const perGuest = budget / Math.max(1, guests)
  return perGuest >= 20000 ? 'Luxury' : perGuest >= 10000 ? 'Premium' : 'Classic'
}

/** How a typical budget splits across categories (shares add up to 1). */
export const ESTIMATE_SPLIT = [
  ['Venue', 0.22],
  ['Decor & Design', 0.2],
  ['Catering', 0.3],
  ['Entertainment', 0.08],
  ['Photography', 0.07],
  ['Logistics & Rentals', 0.05],
  ['Management fee', 0.08],
] as const

/** Auto-estimate (before GST): guests × per-guest rate for the tier, split by category. */
export function estimateBudget(guests: number, tier: Tier) {
  const total = guests * TIERS[tier]
  const lines = ESTIMATE_SPLIT.map(([category, share]) => ({ category, amount: Math.round(total * share) }))
  // put any rounding difference on the last line so the lines always add up to the total
  lines[lines.length - 1].amount += total - lines.reduce((s, l) => s + l.amount, 0)
  return { total, lines }
}

/** Standard schedule: 30% on booking, 50% thirty days before, 20% after the event. */
export function paymentSchedule(total: number) {
  const advance = Math.round(total * 0.3)
  const second = Math.round(total * 0.5)
  return [
    { label: 'Advance on booking', pct: 30, amount: advance },
    { label: '30 days before event', pct: 50, amount: second },
    { label: 'After the event', pct: 20, amount: total - advance - second },
  ]
}

export interface InvoiceLike {
  taxable: number
  interState: boolean
  due: string
  payments: { amount: number }[]
}

export const invoiceTotal = (inv: InvoiceLike) => withGst(inv.taxable, inv.interState).total
export const invoicePaid = (inv: InvoiceLike) => inv.payments.reduce((s, p) => s + p.amount, 0)
export const invoiceBalance = (inv: InvoiceLike) => Math.max(0, invoiceTotal(inv) - invoicePaid(inv))

export type InvoiceStatus = 'Paid' | 'Partially paid' | 'Overdue' | 'Due'

export function invoiceStatus(inv: InvoiceLike, now = new Date()): InvoiceStatus {
  if (invoiceBalance(inv) === 0) return 'Paid'
  if (new Date(inv.due).getTime() < now.getTime()) return 'Overdue'
  return invoicePaid(inv) > 0 ? 'Partially paid' : 'Due'
}

/** A rental order's hire charge (each rate covers the whole hire). */
export const rentalTotal = (lines: { qty: number; rate: number }[]) => lines.reduce((s, l) => s + l.qty * l.rate, 0)

/** Paid on top of salary for each day spent on an event. */
export const EVENT_DAY_ALLOWANCE = 1000

/** Monthly payslip, without PF, ESI or TDS for now (spec): salary split, event-day allowance, loss of pay. */
export function payslip(salary: number, daysInMonth: number, lopDays: number, eventDays: number) {
  const basic = Math.round(salary * 0.5)
  const hra = Math.round(salary * 0.25)
  const allowance = eventDays * EVENT_DAY_ALLOWANCE
  const lop = Math.round((salary / daysInMonth) * lopDays)
  return { basic, hra, special: salary - basic - hra, allowance, lop, gross: salary + allowance, net: salary + allowance - lop }
}

/** Plates × per-plate rate across catering plans (the caterer's bill). */
export const cateringCost = (plans: { menuId: string; plates: number }[], menus: { id: string; perPlate: number }[]) =>
  plans.reduce((s, p) => s + p.plates * (menus.find((m) => m.id === p.menuId)?.perPlate ?? 0), 0)
