import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addGuest, blockVendorDay, bookedFunctions, messageGuests, notify, readThread, removeGuest, sendMessage, unblockVendorDay, unreadCount, updateGuest, uploadVendorBill } from '../src/actions.ts'
import { seed } from '../src/data/index.ts'

const fresh = () => structuredClone(seed)

test('chat: unread counts follow who wrote and who has read', () => {
  const d = fresh()
  const t = d.threads.find((x) => x.id === 'th2')! // Meera ↔ Neha, Meera wrote last
  assert.equal(unreadCount(t, 'st5'), 1)
  assert.equal(unreadCount(t, 'cl4'), 0)
  assert.equal(unreadCount(t, 'st1'), 0, 'non-members have nothing unread')
  sendMessage(d, 'th2', 'st5', 'Permission is filed; we hear back next week.')
  assert.equal(unreadCount(t, 'st5'), 0, 'replying marks the thread read')
  assert.equal(unreadCount(t, 'cl4'), 1)
  readThread(d, 'th2', 'cl4')
  assert.equal(unreadCount(t, 'cl4'), 0)
  assert.equal(new Set(t.messages.map((m) => m.id)).size, t.messages.length, 'message ids stay unique')
})

test('chat: posting in a thread you are not in adds you to it', () => {
  const d = fresh()
  sendMessage(d, 'th4', 'st1', 'Ananya here, looping in.', 'Reception brief.pdf')
  const t = d.threads.find((x) => x.id === 'th4')!
  assert.ok(t.members.includes('st1'))
  assert.equal(t.messages.at(-1)?.file, 'Reception brief.pdf')
})

test('guest list: add, update and remove an invitation', () => {
  const d = fresh()
  const before = d.guests.length
  addGuest(d, { eventId: 'ev4', name: 'Test Family', side: 'Bride', group: 'Family', phone: '+91 90000 00000', pax: 3, rsvp: 'Awaiting', meal: 'Veg', stay: true })
  const added = d.guests.at(-1)!
  assert.equal(d.guests.length, before + 1)
  assert.equal(new Set(d.guests.map((g) => g.id)).size, d.guests.length)
  updateGuest(d, added.id, { rsvp: 'Attending', pax: 4 })
  assert.equal(added.rsvp, 'Attending')
  assert.equal(added.pax, 4)
  removeGuest(d, added.id)
  assert.equal(d.guests.length, before)
})

test('guest list: WhatsApp marks only the guests messaged', () => {
  const d = fresh()
  const [a, b, c] = d.guests
  messageGuests(d, [a.id, b.id])
  assert.ok(a.messaged && a.messaged === b.messaged)
  assert.equal(c.messaged, undefined)
})

test('vendor bills and portal notifications', () => {
  const d = fresh()
  uploadVendorBill(d, 'bk1', 'GDS-INV-118.pdf')
  assert.equal(d.bookings.find((b) => b.id === 'bk1')?.bill?.file, 'GDS-INV-118.pdf')
  notify(d, { role: 'staff', kind: 'booking', title: 'Bill uploaded', link: '/billing' })
  assert.equal(d.notifications[0].title, 'Bill uploaded')
  assert.equal(d.notifications[0].read, false)
  assert.equal(new Set(d.notifications.map((n) => n.id)).size, d.notifications.length)
})

test('vendor calendar: block and unblock a day', () => {
  const d = fresh()
  const v = d.vendors.find((x) => x.id === 'vd5')!
  assert.equal(v.blocked, undefined)
  blockVendorDay(d, 'vd5', '2027-01-20', 'Another client')
  blockVendorDay(d, 'vd5', '2027-01-05', 'Holiday')
  blockVendorDay(d, 'vd5', '2027-01-20', 'Family function')
  assert.deepEqual(v.blocked, [
    { day: '2027-01-05', reason: 'Holiday' },
    { day: '2027-01-20', reason: 'Family function' },
  ], 'one entry per day, soonest first, latest reason wins')
  unblockVendorDay(d, 'vd5', '2027-01-05')
  assert.deepEqual(v.blocked?.map((b) => b.day), ['2027-01-20'])
})

test('vendor calendar: a booking covers the functions its service names, else all', () => {
  const ev = { subEvents: ['Mehendi', 'Sangeet', 'Reception'].map((name) => ({ name, date: '', area: '', guests: 0 })) }
  assert.deepEqual(bookedFunctions(ev, 'Sangeet decor').map((f) => f.name), ['Sangeet'])
  assert.deepEqual(bookedFunctions(ev, 'Decor, all functions').map((f) => f.name), ['Mehendi', 'Sangeet', 'Reception'])
})
