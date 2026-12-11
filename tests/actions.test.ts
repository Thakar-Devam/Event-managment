import assert from 'node:assert/strict'
import { test } from 'node:test'
import { approveQuote, canBook, createQuote, estimateLines, markLeadWon, newQuoteVersion, recordPayment } from '../src/actions.ts'
import { seed } from '../src/data/index.ts'
import { estimateBudget, invoiceTotal, quoteTotals } from '../src/lib/money.ts'

const fresh = () => structuredClone(seed)

test('approved quotes match the contract value of their event', () => {
  for (const q of seed.quotes.filter((x) => x.status === 'Approved')) {
    const ev = seed.events.find((e) => e.id === q.eventId)!
    assert.equal(quoteTotals(q.lines, q.discountPct, q.interState).taxable, ev.taxable, q.id)
  }
  const sent = seed.quotes.find((q) => q.id === 'q-ev4-v2')!
  assert.equal(quoteTotals(sent.lines, sent.discountPct, sent.interState).taxable, 4_600_000)
})

test('spec rule: vendors can be booked only after quote approval and advance payment', () => {
  const d = fresh()
  assert.equal(canBook(d, 'ev4'), false)
  approveQuote(d, 'q-ev4-v2')
  assert.equal(canBook(d, 'ev4'), false, 'advance still unpaid')
  assert.equal(d.events.find((e) => e.id === 'ev4')!.stage, 'Plan')
  const advance = d.invoices.find((i) => i.id === 'in10')!
  recordPayment(d, advance.id, invoiceTotal(advance), 'Razorpay', 'pay_test')
  assert.equal(canBook(d, 'ev4'), true)
  const ev = d.events.find((e) => e.id === 'ev4')!
  assert.equal(ev.stage, 'Arrange')
  assert.equal(ev.step, 7)
  assert.ok(d.quotes.filter((q) => q.eventId === 'ev4' && q.id !== 'q-ev4-v2').every((q) => q.status === 'Superseded'))
})

test('winning a lead creates a client and a Plan-stage event', () => {
  const d = fresh()
  const events = d.events.length
  const id = markLeadWon(d, 'ld1')
  assert.equal(id, `ev${events + 1}`)
  const ev = d.events.find((e) => e.id === id)!
  assert.equal(ev.stage, 'Plan')
  assert.equal(d.clients.find((c) => c.id === ev.clientId)?.name, 'Ananya Gupta')
  assert.equal(d.leads.find((l) => l.id === 'ld1')?.stage, 'Won')
})

test('a won event gets its first quote from the auto-estimate', () => {
  const d = fresh()
  const ev = markLeadWon(d, 'ld1')!
  const qid = createQuote(d, ev, estimateLines(300, 'Premium'), 'st1')!
  const q = d.quotes.find((x) => x.id === qid)!
  assert.equal(q.version, 1)
  assert.equal(q.status, 'Draft')
  assert.match(q.no, /^Q\/\d{2}-\d{2}\/\d{3}$/)
  assert.ok(d.quotes.every((x) => x === q || x.no !== q.no), 'quote numbers are unique')
  assert.equal(quoteTotals(q.lines, 0, false).taxable, estimateBudget(300, 'Premium').total)
})

test('approving a newer version supersedes the previously approved one', () => {
  const d = fresh()
  const v4 = newQuoteVersion(d, 'q-ev1-v3')!
  approveQuote(d, v4)
  const ev1 = d.quotes.filter((q) => q.eventId === 'ev1')
  assert.deepEqual(ev1.filter((q) => q.status === 'Approved').map((q) => q.id), [v4])
})

test('a booking amount paid before the quote counts towards the 30% advance', () => {
  const d = fresh()
  approveQuote(d, 'q-ev4-v2')
  const ev4 = d.invoices.filter((i) => i.eventId === 'ev4')
  const booking = ev4.find((i) => i.title === 'Booking amount')!
  const advance = ev4.find((i) => i.title.startsWith('Advance'))!
  assert.equal(booking.taxable + advance.taxable, 0.3 * 4_600_000)
  assert.equal(advance.title, 'Advance (30%, less booking amount)')
  // without a booking amount the advance is the full 30%
  d.invoices = d.invoices.filter((i) => i !== booking)
  advance.title = 'Advance (30%)'
  approveQuote(d, 'q-ev4-v2')
  assert.equal(advance.taxable, 0.3 * 4_600_000)
  assert.equal(advance.title, 'Advance (30%)')
})
