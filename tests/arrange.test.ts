import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  approveQuote, arrangeTracks, attendanceOn, eventCosts, payslipFor, raiseInvoice, recordPayment, requestBooking, respondToBooking, returnRental, saveToCatalog, setMenu, setPlates, toggleShift,
} from '../src/actions.ts'
import { seed } from '../src/data/index.ts'
import { inputDate, inrWords } from '../src/lib/format.ts'
import { cateringCost, invoiceTotal, payslip } from '../src/lib/money.ts'

const fresh = () => structuredClone(seed)

test('spec rule: a booking request waits for the approved quote and the paid advance', () => {
  const d = fresh()
  const option = d.bookings.find((b) => b.id === 'bk35')! // ev4, Plan stage
  requestBooking(d, option.id)
  assert.equal(option.status, 'Shortlisted')
  approveQuote(d, 'q-ev4-v2')
  const advance = d.invoices.find((i) => i.id === 'in10')!
  recordPayment(d, advance.id, invoiceTotal(advance), 'UPI', 'test')
  requestBooking(d, option.id)
  assert.equal(option.status, 'Requested')
  respondToBooking(d, option.id, true)
  assert.equal(option.status, 'Confirmed')
})

test('set build waits for all three arrangement tracks', () => {
  const d = fresh()
  assert.deepEqual(arrangeTracks(d, 'ev2'), { vendors: true, rentals: true, staff: true })
  const ev6 = arrangeTracks(d, 'ev6')
  assert.equal(ev6.staff, false, 'Reception has no crew yet')
  toggleShift(d, 'ev6', 'st11', 'Reception')
  assert.equal(arrangeTracks(d, 'ev6').staff, true)
})

test("headcount changes are logged and the caterer's booking follows the plates", () => {
  const d = fresh()
  const caterer = () => d.bookings.find((b) => b.eventId === 'ev1' && b.vendorId === 'vd2')!
  const plan = d.catering.find((c) => c.eventId === 'ev1' && c.subEvent === 'Haldi')!
  setPlates(d, 'ev1', 'Haldi', 170, 'Kabir Sethi')
  assert.equal(plan.plates, 170)
  assert.deepEqual(plan.log.at(-1)?.from, 150)
  assert.equal(caterer().amount, cateringCost(d.catering.filter((c) => c.eventId === 'ev1'), d.menus))
  // a final headcount is locked
  const final = d.catering.find((c) => c.eventId === 'ev2')!
  const plates = final.plates
  setPlates(d, 'ev2', final.subEvent, plates + 10, 'x')
  assert.equal(final.plates, plates)
  // choosing a first menu shortlists that caterer
  setMenu(d, 'ev7', 'Reception', 'mn2')
  assert.ok(d.bookings.some((b) => b.eventId === 'ev7' && b.vendorId === 'vd1' && b.status === 'Shortlisted'))
})

test('damage charges from the return check add to the event cost', () => {
  const d = fresh()
  const before = eventCosts(d, 'ev3').total
  returnRental(d, 'ro5', { missing: 2, damage: 1800, note: '2 lanterns missing' })
  assert.equal(d.rentals.find((r) => r.id === 'ro5')!.status, 'Returned')
  assert.equal(eventCosts(d, 'ev3').total, before + 1800)
})

test('attendance: corrections win, then leave, event duty and Sundays', () => {
  const d = fresh()
  assert.equal(attendanceOn(d, 'st14', inputDate(-3)), 'Leave')
  assert.equal(attendanceOn(d, 'st13', inputDate(-4)), 'Absent')
  assert.equal(attendanceOn(d, 'st6', inputDate(0)), 'On event', 'planner at the live wedding')
})

test('payslip: no PF/ESI/TDS, event-day allowance, loss of pay', () => {
  assert.deepEqual(payslip(30000, 30, 1.5, 4), { basic: 15000, hra: 7500, special: 7500, allowance: 4000, lop: 1500, gross: 34000, net: 32500 })
  const d = fresh()
  const slip = payslipFor(d, 'st14', '2026-11')
  assert.equal(slip.net, slip.gross - slip.lop)
})

test('a finished event is saved to the catalog once', () => {
  const d = fresh()
  const id = saveToCatalog(d, 'ev3')!
  assert.equal(saveToCatalog(d, 'ev3'), id)
  const item = d.catalog.find((c) => c.id === id)!
  assert.equal(item.eventId, 'ev3')
  assert.ok(item.vendorIds.includes('vd4'))
  assert.equal(d.catalog.filter((c) => c.eventId === 'ev3').length, 1)
})

test('new invoices continue the KE/<FY>/<seq> series', () => {
  const d = fresh()
  const id = raiseInvoice(d, 'ev1', 'Final (20%)', 1_400_000)!
  const inv = d.invoices.find((i) => i.id === id)!
  assert.match(inv.no, /^KE\/\d{2}-\d{2}\/056$/)
})

test('amount in words, Indian system', () => {
  assert.equal(inrWords(2_478_000), 'Twenty-Four Lakh Seventy-Eight Thousand Rupees Only')
  assert.equal(inrWords(100_100_105), 'Ten Crore One Lakh One Hundred Five Rupees Only')
})
