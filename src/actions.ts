// Domain actions on the store draft. Call inside `update((d) => action(d, …))`.
// They are shared by the staff app and the client/vendor portals so both sides stay in sync.
import type { AttendanceStatus, Booking, Company, DB, Design, Doc, EventItem, Feedback, Guest, Idea, Issue, Lead, LeadStage, Leave, Notification, OpsItem, PayMode, Quote, QuoteLine, RentalOrder, RentalStatus, SiteVisit, Task, Tasting, Thread, Vendor } from './data'
import { LOGISTICS_TEMPLATE } from './data/ops'
import { CHECKLIST_TEMPLATE } from './data/planning'
import { dayKey, daysFromNow, daysUntil, fyLabel, monthDays, plural } from './lib/format'
import { cateringCost, estimateBudget, invoicePaid, payslip, quoteTotals, rentalTotal, type Tier } from './lib/money'

/** Next id like "ev13" for a prefix, based on what's already there (deterministic, so StrictMode's double run agrees). */
export function nextId(prefix: string, items: { id: string }[]) {
  const nums = items.map((i) => Number(i.id.slice(prefix.length))).filter((n) => Number.isFinite(n))
  return prefix + (Math.max(0, ...nums) + 1)
}

const nowIso = () => new Date().toISOString()

// ---------- leads ----------

export function addLead(d: DB, lead: Omit<Lead, 'id' | 'stage' | 'createdAt' | 'followUps'>) {
  d.leads.unshift({ ...lead, id: nextId('ld', d.leads), stage: 'New', createdAt: nowIso(), followUps: [] })
}

export function moveLead(d: DB, leadId: string, stage: LeadStage) {
  const lead = d.leads.find((l) => l.id === leadId)
  if (lead) lead.stage = stage
}

export function addFollowUp(d: DB, leadId: string, note: string, by: string) {
  d.leads.find((l) => l.id === leadId)?.followUps.push({ date: nowIso(), note, by })
}

/** Won lead → new client + new event in the Plan phase (onboarding). Returns the new event id. */
export function markLeadWon(d: DB, leadId: string) {
  const lead = d.leads.find((l) => l.id === leadId)
  if (!lead) return
  const clientId = nextId('cl', d.clients)
  const eventId = nextId('ev', d.events)
  lead.stage = 'Won'
  lead.eventId = eventId
  lead.followUps.push({ date: nowIso(), note: 'Marked won. Client and event created.', by: lead.ownerId })
  d.clients.push({
    id: clientId, name: lead.name, type: lead.type, phone: lead.phone, email: '', city: lead.city, since: nowIso(), source: lead.source,
    budget: lead.budget, guests: lead.guests, preferences: lead.note ? [lead.note] : [], family: [], contractSigned: false,
  })
  d.events.push({
    id: eventId, name: `${lead.name.split(' ')[0]}'s ${lead.type}`, clientId, type: lead.type, city: lead.city, venue: 'Venue to be decided',
    start: lead.eventDate, end: lead.eventDate, guests: lead.guests, budget: lead.budget, taxable: 0, interState: false,
    stage: 'Plan', step: 2, ownerId: lead.ownerId, team: [lead.ownerId], theme: 'Theme to be decided', cover: '/images/marigold-strings.jpg', subEvents: [],
  })
  return eventId
}

// ---------- planning ----------

export function toggleTask(d: DB, taskId: string) {
  const task = d.tasks.find((t) => t.id === taskId)
  if (task) task.done = !task.done
}

export function addTask(d: DB, task: Omit<Task, 'id' | 'done'>) {
  d.tasks.push({ ...task, id: `${task.eventId}-t${d.tasks.filter((t) => t.eventId === task.eventId).length + 1}-${d.tasks.length}`, done: false })
}

export function applyChecklistTemplate(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return
  CHECKLIST_TEMPLATE.forEach((item) => addTask(d, { eventId, title: item.title, group: item.group, ownerId: ev.ownerId, due: daysFromNow(item.days, '18:00'), milestone: item.milestone }))
}

export function addDoc(d: DB, doc: Omit<Doc, 'id' | 'at'>) {
  d.docs.unshift({ ...doc, id: nextId('doc', d.docs), at: nowIso() })
}

// ---------- catalog ----------

export function shareIdea(d: DB, clientId: string, catalogId: string, by: Idea['by']) {
  if (!d.ideas.some((i) => i.clientId === clientId && i.catalogId === catalogId)) d.ideas.unshift({ clientId, catalogId, by, at: nowIso() })
}

/** Reuse a past event as a template: take its theme and add a task to shortlist each vendor it used. */
export function applyCatalogTemplate(d: DB, eventId: string, catalogId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  const item = d.catalog.find((c) => c.id === catalogId)
  if (!ev || !item) return
  ev.theme = `${item.theme} · from “${item.title}”`
  item.vendorIds.forEach((vid, i) => {
    const v = d.vendors.find((x) => x.id === vid)
    if (v) addTask(d, { eventId, title: `Shortlist ${v.name} (${v.category})`, group: 'Vendors', ownerId: ev.ownerId, due: daysFromNow(7 + i, '18:00') })
  })
}

// ---------- design & client review ----------

/** A new design option (from the studio) starts as a Draft until the planner shares it. */
export function addDesign(d: DB, design: Omit<Design, 'id' | 'version' | 'status' | 'updatedAt' | 'comments'>) {
  d.designs.push({ ...design, id: nextId('ds', d.designs), version: 1, status: 'Draft', updatedAt: nowIso(), comments: [] })
}

export function commentOnDesign(d: DB, designId: string, by: 'client' | 'staff', name: string, text: string) {
  const design = d.designs.find((x) => x.id === designId)
  if (!design) return
  design.comments.push({ by, name, text, at: nowIso(), version: design.version })
  if (by === 'client' && design.status === 'Shared') design.status = 'Changes requested'
}

export function setDesignStatus(d: DB, designId: string, status: Design['status']) {
  const design = d.designs.find((x) => x.id === designId)
  if (!design) return
  design.status = status
  design.updatedAt = nowIso()
}

/** Planner uploads a revision: version +1, shared with the client again. */
export function shareNewDesignVersion(d: DB, designId: string, staffName: string) {
  const design = d.designs.find((x) => x.id === designId)
  if (!design) return
  design.version += 1
  design.status = 'Shared'
  design.updatedAt = nowIso()
  design.comments.push({ by: 'staff', name: staffName, text: `Shared v${design.version} with the requested changes.`, at: nowIso(), version: design.version })
}

// ---------- quotes ----------

const findQuote = (d: DB, quoteId: string) => d.quotes.find((q) => q.id === quoteId)

export function updateQuoteLine(d: DB, quoteId: string, lineId: string, patch: Partial<QuoteLine>) {
  const line = findQuote(d, quoteId)?.lines.find((l) => l.id === lineId)
  if (line) Object.assign(line, patch)
}

export function addQuoteLine(d: DB, quoteId: string, category: string) {
  const q = findQuote(d, quoteId)
  if (q) q.lines.push({ id: `${q.id}-n${q.lines.length + 1}`, category, item: 'New item', qty: 1, unit: 'lot', rate: 0 })
}

export function removeQuoteLine(d: DB, quoteId: string, lineId: string) {
  const q = findQuote(d, quoteId)
  if (q) q.lines = q.lines.filter((l) => l.id !== lineId)
}

export function setQuoteField(d: DB, quoteId: string, patch: Partial<Pick<Quote, 'discountPct' | 'interState' | 'status' | 'note'>>) {
  const q = findQuote(d, quoteId)
  if (q) Object.assign(q, patch)
}

/** A brand-new quote number like Q/26-27/026 (the FY part matches the invoice numbers). */
const nextQuoteNo = (d: DB) => `Q/${fyLabel().slice(5)}/${String(Math.max(0, ...d.quotes.map((q) => parseInt(q.no.split('/')[2], 10) || 0)) + 1).padStart(3, '0')}`

/** First quote for an event, as a Draft built from the given lines (usually the auto-estimate). Returns the new id. */
export function createQuote(d: DB, eventId: string, lines: QuoteLine[], createdBy: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return
  const version = Math.max(0, ...d.quotes.filter((q) => q.eventId === eventId).map((q) => q.version)) + 1
  const id = `q-${eventId}-v${version}`
  d.quotes.push({
    id, no: nextQuoteNo(d), eventId, version, status: 'Draft', createdAt: nowIso(), validTill: daysFromNow(15), discountPct: 0, interState: ev.interState,
    createdBy, note: 'Created from the auto-estimate.', lines: lines.map((l, i) => ({ ...l, id: `${id}-${i + 1}` })),
  })
  return id
}

/** Copy a quote into a new Draft version (optionally with different lines). Returns the new id. */
export function newQuoteVersion(d: DB, quoteId: string, lines?: QuoteLine[]) {
  const q = findQuote(d, quoteId)
  if (!q) return
  const version = Math.max(...d.quotes.filter((x) => x.eventId === q.eventId).map((x) => x.version)) + 1
  const id = `q-${q.eventId}-v${version}`
  d.quotes.push({
    ...structuredClone(q), id, version, status: 'Draft', createdAt: nowIso(), validTill: daysFromNow(15), note: lines ? 'Created from the auto-estimate.' : '',
    no: q.no.replace(/\/\d+$/, (m) => `${m}-${version}`),
    lines: (lines ?? q.lines).map((l, i) => ({ ...l, id: `${id}-${i + 1}` })),
  })
  return id
}

export function estimateLines(guests: number, tier: Tier): QuoteLine[] {
  return estimateBudget(guests, tier).lines.map((l, i) => ({ id: `est-${i}`, category: l.category, item: `${l.category} (estimated)`, qty: 1, unit: 'lot', rate: l.amount }))
}

/** Client signs the quote: other open versions are superseded, the contract value follows it, and the advance invoice is resized. */
export function approveQuote(d: DB, quoteId: string) {
  const q = findQuote(d, quoteId)
  if (!q) return
  q.status = 'Approved'
  d.quotes.filter((o) => o.eventId === q.eventId && o.id !== q.id && o.status !== 'Rejected').forEach((o) => (o.status = 'Superseded'))
  const ev = d.events.find((e) => e.id === q.eventId)
  if (!ev) return
  const totals = quoteTotals(q.lines, q.discountPct, q.interState)
  ev.taxable = totals.taxable
  ev.interState = q.interState
  ev.step = Math.max(ev.step, 6)
  const advance = d.invoices.find((i) => i.eventId === ev.id && i.title.startsWith('Advance'))
  if (advance && invoicePaid(advance) === 0) {
    const { title, taxable } = advanceFor(d, ev.id, totals.taxable)
    Object.assign(advance, { title, taxable })
  }
  syncStage(d, ev.id)
}

/** The 30% advance invoice for a contract value; a booking amount invoiced before the quote counts towards it. */
export function advanceFor(d: DB, eventId: string, contractTaxable: number) {
  const booked = d.invoices.filter((i) => i.eventId === eventId && i.title === 'Booking amount').reduce((s, i) => s + i.taxable, 0)
  return { title: booked ? 'Advance (30%, less booking amount)' : 'Advance (30%)', taxable: Math.max(0, Math.round(contractTaxable * 0.3) - booked), booked }
}

// ---------- payments ----------

export function recordPayment(d: DB, invoiceId: string, amount: number, mode: PayMode, ref: string) {
  const inv = d.invoices.find((i) => i.id === invoiceId)
  if (!inv) return
  inv.payments.push({ id: nextId('py', d.invoices.flatMap((i) => i.payments)), date: nowIso(), amount, mode, ref })
  syncStage(d, inv.eventId)
}

/** The spec's gate: an event moves from Plan to Arrange only once its quote is approved and the advance is paid. */
export function canBook(d: DB, eventId: string) {
  const approved = d.quotes.some((q) => q.eventId === eventId && q.status === 'Approved')
  const advance = d.invoices.find((i) => i.eventId === eventId && i.title.startsWith('Advance'))
  return approved && !!advance && invoicePaid(advance) > 0
}

export function syncStage(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (ev && ev.stage === 'Plan' && canBook(d, eventId)) {
    ev.stage = 'Arrange'
    ev.step = 7
  }
}

/** Next number in a "PREFIX/26-27/041" series. */
export const nextNo = (prefix: string, nos: string[]) => `${prefix}/${fyLabel().slice(5)}/${String(Math.max(0, ...nos.map((n) => parseInt(n.split('/')[2], 10) || 0)) + 1).padStart(3, '0')}`

/** Raise the next client invoice (for example the 50% instalment). Returns the new invoice id. */
export function raiseInvoice(d: DB, eventId: string, title: string, taxable: number) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return
  const id = nextId('in', d.invoices)
  d.invoices.push({ id, no: nextNo('KE', d.invoices.map((i) => i.no)), eventId, title, issued: nowIso(), due: daysFromNow(7), taxable, interState: ev.interState, payments: [] })
  return id
}

/** Days an event runs, counting the first and last day. */
export const eventDays = (ev: { start: string; end: string }) => daysUntil(ev.end, new Date(ev.start)) + 1

/** Committed cost of an event: venue hire, confirmed vendors, rentals with damage charges, and staff days. */
export function eventCosts(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return { venue: 0, vendors: 0, rentals: 0, staff: 0, total: 0 }
  const days = eventDays(ev)
  const venue = (d.venues.find((v) => v.id === ev.venueId)?.rate ?? 0) * days
  const vendors = d.bookings.filter((b) => b.eventId === eventId && b.status === 'Confirmed').reduce((s, b) => s + b.amount, 0)
  const rentals = d.rentals.filter((r) => r.eventId === eventId && r.status !== 'Requested').reduce((s, r) => s + rentalTotal(r.lines) + (r.returnCheck?.damage ?? 0), 0)
  const staff = Math.round((ev.team.reduce((s, id) => s + (d.staff.find((x) => x.id === id)?.salary ?? 0), 0) / 26) * days)
  return { venue, vendors, rentals, staff, total: venue + vendors + rentals + staff }
}

// ---------- vendors & booking ----------

/** The functions a booking covers: those its service names ("Sangeet decor"), else all of them ("Decor, all functions"). */
export function bookedFunctions(ev: Pick<EventItem, 'subEvents'>, service: string) {
  const named = ev.subEvents.filter((f) => service.toLowerCase().includes(f.name.toLowerCase()))
  return named.length ? named : ev.subEvents
}

export function addVendor(d: DB, v: Omit<Vendor, 'id' | 'rating' | 'reviews' | 'events' | 'onTime'>) {
  const id = nextId('vd', d.vendors)
  d.vendors.push({ ...v, id, rating: 0, reviews: 0, events: 0, onTime: 100 })
  return id
}

export function shortlistVendor(d: DB, b: Pick<Booking, 'eventId' | 'vendorId' | 'service' | 'amount'>) {
  d.bookings.push({ ...b, id: nextId('bk', d.bookings), status: 'Shortlisted', at: nowIso(), payouts: [] })
}

/** Send a booking request to the vendor portal. Blocked by the spec's gate until the quote is approved and the advance paid. */
export function requestBooking(d: DB, bookingId: string) {
  const b = d.bookings.find((x) => x.id === bookingId)
  if (b?.status === 'Shortlisted' && canBook(d, b.eventId)) Object.assign(b, { status: 'Requested', at: nowIso() })
}

/** The vendor accepts or declines in the vendor portal (staff can also record the answer). */
export function respondToBooking(d: DB, bookingId: string, accept: boolean) {
  const b = d.bookings.find((x) => x.id === bookingId)
  if (b) Object.assign(b, { status: accept ? 'Confirmed' : 'Declined', at: nowIso() })
}

export function removeBooking(d: DB, bookingId: string) {
  d.bookings = d.bookings.filter((b) => b.id !== bookingId)
}

export function releasePayout(d: DB, bookingId: string, amount: number) {
  const b = d.bookings.find((x) => x.id === bookingId)
  if (b) b.payouts.push({ date: nowIso(), amount, ref: `NEFT ${5_226_300_000 + d.bookings.flatMap((x) => x.payouts).length * 7_919}` })
}

/** Closure rating; the first rating of a booking also counts as a new review for the vendor. */
export function rateVendor(d: DB, bookingId: string, stars: number) {
  const b = d.bookings.find((x) => x.id === bookingId)
  const v = d.vendors.find((x) => x.id === b?.vendorId)
  if (!b || !v) return
  if (b.rating === undefined) {
    v.rating = Math.round(((v.rating * v.reviews + stars) / (v.reviews + 1)) * 10) / 10
    v.reviews += 1
  }
  b.rating = stars
}

// ---------- venues ----------

export function chooseVenue(d: DB, eventId: string, venueId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  const v = d.venues.find((x) => x.id === venueId)
  if (ev && v) Object.assign(ev, { venueId, venue: v.name })
}

export function scheduleSiteVisit(d: DB, visit: Omit<SiteVisit, 'id' | 'done'>) {
  d.siteVisits.push({ ...visit, id: nextId('sv', d.siteVisits), done: false })
}

export function completeSiteVisit(d: DB, visitId: string, note: string) {
  const v = d.siteVisits.find((x) => x.id === visitId)
  if (v) Object.assign(v, { done: true, note: note.trim() || v.note })
}

// ---------- catering ----------

/** One caterer per event: its booking amount follows menus × plates, and it is shortlisted when first chosen. */
function syncCatering(d: DB, eventId: string) {
  const plans = d.catering.filter((c) => c.eventId === eventId)
  const vendorId = d.menus.find((m) => m.id === plans[0]?.menuId)?.vendorId
  if (!vendorId) return
  const amount = cateringCost(plans, d.menus)
  const booking = d.bookings.find((b) => b.eventId === eventId && b.vendorId === vendorId && b.status !== 'Declined')
  if (booking) booking.amount = amount
  else shortlistVendor(d, { eventId, vendorId, service: 'Catering, all functions', amount })
}

export function setMenu(d: DB, eventId: string, subEvent: string, menuId: string) {
  const plan = d.catering.find((c) => c.eventId === eventId && c.subEvent === subEvent)
  const guests = d.events.find((e) => e.id === eventId)?.subEvents.find((s) => s.name === subEvent)?.guests ?? 0
  if (plan) plan.menuId = menuId
  else d.catering.push({ eventId, subEvent, menuId, plates: guests, final: false, log: [] })
  syncCatering(d, eventId)
}

/** Guest-count change for one function, logged; locked once the final headcount is sent. */
export function setPlates(d: DB, eventId: string, subEvent: string, plates: number, by: string) {
  const plan = d.catering.find((c) => c.eventId === eventId && c.subEvent === subEvent)
  if (!plan || plan.final || plates === plan.plates || plates < 0) return
  plan.log.push({ at: nowIso(), from: plan.plates, to: plates, by })
  plan.plates = plates
  syncCatering(d, eventId)
}

export function finaliseHeadcount(d: DB, eventId: string) {
  d.catering.filter((c) => c.eventId === eventId).forEach((c) => (c.final = true))
}

export function scheduleTasting(d: DB, t: Omit<Tasting, 'id' | 'done' | 'notes'>) {
  d.tastings.push({ ...t, id: nextId('ts', d.tastings), done: false, notes: '' })
}

export function completeTasting(d: DB, tastingId: string, notes: string) {
  const t = d.tastings.find((x) => x.id === tastingId)
  if (t) Object.assign(t, { done: true, notes: notes.trim() })
}

// ---------- rentals ----------

/** New order to a rental supplier (it reaches them as a request). Returns the order id. */
export function addRentalOrder(d: DB, order: Omit<RentalOrder, 'id' | 'no' | 'status'>) {
  const id = nextId('ro', d.rentals)
  d.rentals.push({ ...order, id, no: nextNo('RO', d.rentals.map((r) => r.no)), status: 'Requested' })
  return id
}

export function setRentalStatus(d: DB, orderId: string, status: RentalStatus) {
  const o = d.rentals.find((r) => r.id === orderId)
  if (o) o.status = status
}

/** Return check: missing items and damage charges, which add to the event's costs. */
export function returnRental(d: DB, orderId: string, check: { missing: number; damage: number; note: string }) {
  const o = d.rentals.find((r) => r.id === orderId)
  if (o) Object.assign(o, { status: 'Returned', returnCheck: { ...check, at: nowIso() } })
}

// ---------- staff, attendance & payroll ----------

export function toggleShift(d: DB, eventId: string, staffId: string, subEvent: string) {
  const i = d.shifts.findIndex((s) => s.eventId === eventId && s.staffId === staffId && s.subEvent === subEvent)
  if (i >= 0) d.shifts.splice(i, 1)
  else d.shifts.push({ eventId, staffId, subEvent })
}

export function addToTeam(d: DB, eventId: string, staffId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (ev && !ev.team.includes(staffId)) ev.team.push(staffId)
}

/** Days ("YYYY-MM-DD") a staff member works an event function. */
export function dutyDays(d: DB, staffId: string) {
  const days = d.shifts
    .filter((s) => s.staffId === staffId)
    .flatMap((s) => d.events.find((e) => e.id === s.eventId)?.subEvents.filter((f) => f.name === s.subEvent) ?? [])
  return new Set(days.map((f) => dayKey(f.date)))
}

/** Attendance for a day: a correction wins, then approved leave, event duty and Sundays. */
export function attendanceOn(d: DB, staffId: string, date: string, duty = dutyDays(d, staffId)): AttendanceStatus {
  const mark = d.attendance.find((a) => a.staffId === staffId && a.date === date)
  if (mark) return mark.status
  if (d.leaves.some((l) => l.staffId === staffId && l.status === 'Approved' && l.from <= date && date <= l.to)) return 'Leave'
  if (duty.has(date)) return 'On event'
  return new Date(`${date}T00:00`).getDay() === 0 ? 'Weekly off' : 'Present'
}

export function setAttendance(d: DB, staffId: string, date: string, status: AttendanceStatus) {
  d.attendance = d.attendance.filter((a) => !(a.staffId === staffId && a.date === date))
  d.attendance.push({ staffId, date, status })
}

export function setLeaveStatus(d: DB, leaveId: string, status: Leave['status']) {
  const l = d.leaves.find((x) => x.id === leaveId)
  if (l) l.status = status
}

/** Payslip for a month: loss of pay for absences (half days count ½) and an allowance per event day. */
export function payslipFor(d: DB, staffId: string, month: string) {
  const days = monthDays(month)
  const duty = dutyDays(d, staffId)
  const marks = days.map((day) => attendanceOn(d, staffId, day, duty))
  const count = (s: AttendanceStatus) => marks.filter((m) => m === s).length
  const lopDays = count('Absent') + count('Half day') / 2
  const salary = d.staff.find((s) => s.id === staffId)?.salary ?? 0
  return { ...payslip(salary, days.length, lopDays, count('On event')), days: days.length, lopDays, eventDays: count('On event'), leaveDays: count('Leave') }
}

export function payPayroll(d: DB, month: string) {
  if (!d.payroll.some((p) => p.month === month)) d.payroll.push({ month, paidOn: nowIso() })
}

/** The spec's second gate: set build starts once vendors, rentals and staff are all confirmed. */
export function arrangeTracks(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  const open = d.bookings.filter((b) => b.eventId === eventId && b.status !== 'Declined')
  const orders = d.rentals.filter((r) => r.eventId === eventId)
  const hasCrew = (fn: string) => d.shifts.some((s) => s.eventId === eventId && s.subEvent === fn && d.staff.find((x) => x.id === s.staffId)?.dept === 'Operations')
  return {
    vendors: open.length > 0 && open.every((b) => b.status === 'Confirmed'),
    rentals: orders.length > 0 && orders.every((r) => r.status !== 'Requested'),
    staff: !!ev?.subEvents.length && ev.subEvents.every((f) => hasCrew(f.name)),
  }
}

// ---------- logistics, run sheet & issues ----------

const hoursFrom = (iso: string, h: number) => new Date(new Date(iso).getTime() + h * 3_600_000).toISOString()

export function toggleOpsItem(d: DB, itemId: string) {
  const o = d.opsItems.find((x) => x.id === itemId)
  if (o) o.done = !o.done
}

export function addOpsItem(d: DB, item: Omit<OpsItem, 'id' | 'done'>) {
  d.opsItems.push({ ...item, id: nextId('op', d.opsItems), done: false })
}

/** The standard load-out, transport, set-up and tear-down plan, timed from the event's start and end. */
export function applyLogisticsTemplate(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return
  LOGISTICS_TEMPLATE.forEach((t) =>
    d.opsItems.push({ id: nextId('op', d.opsItems), eventId, kind: t.kind, title: t.title, detail: t.detail, at: hoursFrom(t.from === 'start' ? ev.start : ev.end, t.hours), done: false }),
  )
}

/** A first run sheet from the functions: crew call, sound check, then the function itself. */
export function applyRunSheetTemplate(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return
  const planner = d.staff.find((s) => s.id === ev.ownerId)?.name ?? 'Planner'
  ev.subEvents.forEach((f) => {
    const add = (hours: number, mins: number, title: string, owner: string) => d.runSheet.push({ id: nextId('rs', d.runSheet), eventId, at: hoursFrom(f.date, hours), mins, title, area: f.area, owner })
    add(-3, 150, `Crew call and set-up for ${f.name}`, 'Crew')
    add(-0.75, 30, 'Sound and lighting check', 'DJ and lighting')
    add(0, 180, f.name, `Planner · ${planner}`)
  })
}

export function addIssue(d: DB, issue: Omit<Issue, 'id' | 'at' | 'resolved'>) {
  d.issues.unshift({ ...issue, id: nextId('is', d.issues), at: nowIso(), resolved: false })
}

export function toggleIssue(d: DB, issueId: string) {
  const i = d.issues.find((x) => x.id === issueId)
  if (i) i.resolved = !i.resolved
}

// ---------- closure ----------

export function saveFeedback(d: DB, f: Omit<Feedback, 'at'>) {
  d.feedback = d.feedback.filter((x) => x.eventId !== f.eventId)
  d.feedback.push({ ...f, at: nowIso() })
}

/** A finished event becomes an Event Catalog entry (once). Returns the catalog id. */
export function saveToCatalog(d: DB, eventId: string) {
  const ev = d.events.find((e) => e.id === eventId)
  if (!ev) return
  const saved = d.catalog.find((c) => c.eventId === eventId)
  if (saved) return saved.id
  const id = nextId('cat', d.catalog)
  const approved = d.designs.filter((x) => x.eventId === eventId && x.status === 'Approved').map((x) => x.image)
  const style = ev.theme.split(' · ')[0]
  d.catalog.unshift({
    id, eventId, title: ev.name, type: ev.type, city: ev.city, venue: ev.venue, date: ev.start, guests: ev.guests, cost: ev.taxable, theme: style,
    photos: [...new Set([ev.cover, ...approved])],
    vendorIds: [...new Set(d.bookings.filter((b) => b.eventId === eventId && b.status === 'Confirmed').map((b) => b.vendorId))],
    tags: [style, plural(eventDays(ev), 'day'), ev.city],
    highlights: ev.subEvents.slice(0, 3).map((f) => `${f.name} at the ${f.area}`),
    rating: d.feedback.find((f) => f.eventId === eventId)?.rating ?? 4.5,
  })
  return id
}

// ---------- portals, chat and settings ----------

/** A bell notification for a role, e.g. telling staff what a client or vendor just did in their portal. */
export function notify(d: DB, n: Omit<Notification, 'id' | 'at' | 'read'>) {
  d.notifications.unshift({ ...n, id: nextId('n', d.notifications), at: nowIso(), read: false })
}

/** `by` is a staff, client or vendor id; posting also marks the thread read for them. */
export function sendMessage(d: DB, threadId: string, by: string, text: string, file?: string) {
  const t = d.threads.find((x) => x.id === threadId)
  if (!t) return
  const at = nowIso()
  t.messages.push({ id: nextId('m', t.messages), by, text, at, ...(file ? { file } : {}) })
  if (!t.members.includes(by)) t.members.push(by)
  t.read[by] = at
}

export function readThread(d: DB, threadId: string, who: string) {
  const t = d.threads.find((x) => x.id === threadId)
  if (t?.members.includes(who)) t.read[who] = nowIso()
}

/** Messages from others since `who` last read the thread (0 when they aren't a member). */
export const unreadCount = (t: Thread, who: string) => (t.members.includes(who) ? t.messages.filter((m) => m.by !== who && (!t.read[who] || m.at > t.read[who])).length : 0)

export function addGuest(d: DB, g: Omit<Guest, 'id'>) {
  d.guests.push({ ...g, id: nextId('gs', d.guests) })
}

export function updateGuest(d: DB, guestId: string, patch: Partial<Omit<Guest, 'id' | 'eventId'>>) {
  const g = d.guests.find((x) => x.id === guestId)
  if (g) Object.assign(g, patch)
}

export function removeGuest(d: DB, guestId: string) {
  d.guests = d.guests.filter((g) => g.id !== guestId)
}

/** The client sends a WhatsApp message to one or many guests; the list shows when each was last messaged. */
export function messageGuests(d: DB, guestIds: string[]) {
  const at = nowIso()
  for (const g of d.guests) if (guestIds.includes(g.id)) g.messaged = at
}

/** The vendor uploads their invoice for a booking in the vendor portal. */
export function uploadVendorBill(d: DB, bookingId: string, file: string) {
  const b = d.bookings.find((x) => x.id === bookingId)
  if (b) b.bill = { file, at: nowIso() }
}

export function updateVendor(d: DB, vendorId: string, patch: Partial<Pick<Vendor, 'contact' | 'phone' | 'rate'>>) {
  const v = d.vendors.find((x) => x.id === vendorId)
  if (v) Object.assign(v, patch)
}

/** The vendor marks a day (YYYY-MM-DD) unavailable in the vendor portal; blocking it again replaces the reason. */
export function blockVendorDay(d: DB, vendorId: string, day: string, reason: string) {
  const v = d.vendors.find((x) => x.id === vendorId)
  if (v) v.blocked = [...(v.blocked ?? []).filter((b) => b.day !== day), { day, reason }].toSorted((a, b) => a.day.localeCompare(b.day))
}

export function unblockVendorDay(d: DB, vendorId: string, day: string) {
  const v = d.vendors.find((x) => x.id === vendorId)
  if (v?.blocked) v.blocked = v.blocked.filter((b) => b.day !== day)
}

export function updateCompany(d: DB, patch: Partial<Omit<Company, 'currentStaffId'>>) {
  Object.assign(d.company, patch)
}
