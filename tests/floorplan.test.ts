import assert from 'node:assert/strict'
import { test } from 'node:test'
import { autoArrange, overlaps } from '../src/lib/floorplan.ts'

const venues: [number, number][] = [
  [60, 40],
  [40, 28],
  [30, 20],
]

test('auto-arrange: nothing overlaps and everything stays inside the venue', () => {
  for (const [w, h] of venues) {
    const { items } = autoArrange(250, w, h)
    for (const a of items) {
      assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.w <= w && a.y + a.h <= h, `${a.id} inside ${w}×${h}`)
      for (const b of items) if (a !== b) assert.ok(!overlaps(a, b), `${a.id} vs ${b.id} in ${w}×${h}`)
    }
  }
})

test('auto-arrange: one table per 10 guests while the venue has room, and says when it does not', () => {
  const lawn = autoArrange(350, 60, 40)
  assert.equal(lawn.fits, true)
  assert.equal(lawn.items.filter((i) => i.kind === 'table').length, 35)
  const deck = autoArrange(600, 30, 20)
  assert.equal(deck.fits, false)
  assert.equal(deck.items.filter((i) => i.kind === 'table').length * 10, deck.capacity)
})
