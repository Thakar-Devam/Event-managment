import assert from 'node:assert/strict'
import { test } from 'node:test'
import { checkMedia } from '../src/lib/whatsapp.ts'

const MB = 1024 * 1024

test('WhatsApp attachments: type and size limits', () => {
  assert.deepEqual(checkMedia('Save the date.MP4', 15 * MB), { kind: 'video' })
  assert.deepEqual(checkMedia('card.png', 5 * MB), { kind: 'image' })
  assert.deepEqual(checkMedia('Itinerary.pdf', 40 * MB), { kind: 'document' })
  assert.match((checkMedia('teaser.mp4', 17 * MB) as { error: string }).error, /up to 16 MB.*17\.0 MB/)
  assert.match((checkMedia('photo.jpg', 6 * MB) as { error: string }).error, /up to 5 MB/)
  assert.match((checkMedia('IMG_2041.MOV', MB) as { error: string }).error, /MP4/)
  assert.ok('error' in checkMedia('song.wav', MB))
  assert.ok('error' in checkMedia('README', 10))
})
