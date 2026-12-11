import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addMonths, inr, inrCompact, monthGrid, relDays } from '../src/lib/format.ts'
import { estimateBudget, invoiceStatus, paymentSchedule, quoteTotals, suggestTier, TIERS, withGst } from '../src/lib/money.ts'

test('quote: discount before tax, CGST + SGST within the state', () => {
  assert.deepEqual(quoteTotals([{ qty: 2, rate: 50_000 }], 10), {
    subtotal: 100_000,
    discount: 10_000,
    taxable: 90_000,
    cgst: 8_100,
    sgst: 8_100,
    igst: 0,
    gst: 16_200,
    total: 106_200,
  })
})

test('quote: IGST across states', () => {
  const t = withGst(4_600_000, true)
  assert.equal(t.igst, 828_000)
  assert.equal(t.cgst + t.sgst, 0)
  assert.equal(t.total, 5_428_000)
})

test('estimate lines add up to guests × tier rate', () => {
  const { total, lines } = estimateBudget(333, 'Premium')
  assert.equal(total, 333 * TIERS.Premium)
  assert.equal(
    lines.reduce((s, l) => s + l.amount, 0),
    total,
  )
})

test('payment schedule is 30/50/20 and adds up exactly', () => {
  const s = paymentSchedule(1_000_001)
  assert.deepEqual(
    s.map((x) => x.pct),
    [30, 50, 20],
  )
  assert.equal(
    s.reduce((sum, x) => sum + x.amount, 0),
    1_000_001,
  )
})

test('invoice status', () => {
  const now = new Date('2026-12-09T12:00:00')
  const base = { taxable: 100_000, interState: false }
  assert.equal(invoiceStatus({ ...base, due: '2026-12-01', payments: [{ amount: 118_000 }] }, now), 'Paid')
  assert.equal(invoiceStatus({ ...base, due: '2026-12-01', payments: [] }, now), 'Overdue')
  assert.equal(invoiceStatus({ ...base, due: '2026-12-20', payments: [{ amount: 50_000 }] }, now), 'Partially paid')
  assert.equal(invoiceStatus({ ...base, due: '2026-12-20', payments: [] }, now), 'Due')
})

test('Indian formatting: lakh/crore grouping and relative days', () => {
  assert.equal(inr(612_917), '₹6,12,917')
  assert.equal(inrCompact(12_500_000), '₹1.25Cr')
  assert.equal(inrCompact(2_840_000), '₹28.4L')
  const now = new Date('2026-12-09T09:00:00')
  assert.equal(relDays('2026-12-21T18:00:00', now), 'in 12 days')
  assert.equal(relDays('2026-12-10T08:00:00', now), 'tomorrow')
})

test('calendar: month grid starts on Monday and covers the whole month', () => {
  const grid = monthGrid('2026-12') // 1 Dec 2026 is a Tuesday
  assert.equal(grid.length, 42)
  assert.equal(grid[0], '2026-11-30')
  assert.equal(grid[1], '2026-12-01')
  assert.ok(grid.includes('2026-12-31'))
  assert.equal(addMonths('2026-12', 1), '2027-01')
  assert.equal(addMonths('2027-01', -1), '2026-12')
})

test('package tier follows the budget per guest', () => {
  assert.equal(suggestTier(5_500_000, 180), 'Luxury') // ₹30.6k per guest, Goa destination wedding
  assert.equal(suggestTier(3_800_000, 400), 'Classic') // ₹9.5k per guest
  assert.equal(suggestTier(3_800_000, 220), 'Premium') // ₹17.3k per guest, corporate offsite
})
