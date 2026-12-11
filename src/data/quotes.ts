// Budget Estimation & Quotation: versioned quotes per event. Approved totals match each event's contract value.
import { daysFromNow as d, fyLabel } from '../lib/format'
import { ESTIMATE_SPLIT } from '../lib/money'
import type { Quote, QuoteLine } from './types'

let seq = 10
const qno = () => `Q/${fyLabel().slice(5)}/${String(++seq).padStart(3, '0')}`

type Row = [category: string, item: string, qty: number, unit: string, rate: number]
const lines = (key: string, rows: Row[]): QuoteLine[] => rows.map(([category, item, qty, unit, rate], i) => ({ id: `${key}-${i + 1}`, category, item, qty, unit, rate }))

const ev1Final: Row[] = [
  ['Venue', 'Lakeview Haveli: exclusive buy-out', 3, 'night', 480000],
  ['Decor & Design', 'Mehendi decor: courtyard florals and seating', 1, 'lot', 280000],
  ['Decor & Design', 'Haldi decor: marigold poolside', 1, 'lot', 140000],
  ['Decor & Design', 'Sangeet stage, LED wall and lounge', 1, 'lot', 560000],
  ['Decor & Design', 'Mandap and phera decor (fresh florals)', 1, 'lot', 460000],
  ['Decor & Design', 'Reception backdrop and table styling', 1, 'lot', 340000],
  ['Decor & Design', 'Lighting and special effects (uplights, cold pyro)', 1, 'lot', 265000],
  ['Catering', 'Catering for 5 functions (Shahi Rasoi)', 1200, 'plate', 1600],
  ['Entertainment', 'Sangeet DJ and sound', 1, 'night', 120000],
  ['Entertainment', 'Sufi night: Sufi Sur Ensemble', 1, 'show', 180000],
  ['Entertainment', 'Baraat dhol and band', 1, 'lot', 55000],
  ['Photography', 'Photo + cinematic film, 3 days', 1, 'lot', 320000],
  ['Logistics & Rentals', 'Guest transfers (Innova)', 40, 'car-day', 4500],
  ['Logistics & Rentals', 'Furniture, props and rentals', 1, 'lot', 240000],
  ['Management fee', 'Planning, design and on-ground coordination', 1, 'lot', 500000],
]
const ev1Extras: Row[] = [
  ['Entertainment', 'Fireworks at the sangeet', 1, 'lot', 350000],
  ['Decor & Design', 'Floral upgrade: imported blooms', 1, 'lot', 250000],
]

const ev4Final: Row[] = [
  ['Venue', 'Coconut Grove: beach deck and lawns', 2, 'day', 625000],
  ['Decor & Design', 'Mehendi: boho palm garden', 1, 'lot', 210000],
  ['Decor & Design', 'Sangeet: beach deck stage and fairy lights', 1, 'lot', 390000],
  ['Decor & Design', 'Wedding: beach mandap, florals and aisle', 1, 'lot', 460000],
  ['Decor & Design', 'After-party: poolside neon', 1, 'lot', 140000],
  ['Decor & Design', 'Welcome hampers and signage', 1, 'lot', 200000],
  ['Catering', 'Coastal Spice Kitchen: 3 meals', 520, 'plate', 2100],
  ['Entertainment', 'DJ and sound', 2, 'night', 75000],
  ['Entertainment', 'Live acoustic band at sunset', 1, 'show', 120000],
  ['Photography', 'Photo + film, 2 days', 1, 'lot', 280000],
  ['Logistics & Rentals', 'Airport transfers (Mopa / Dabolim)', 30, 'trip', 3500],
  ['Logistics & Rentals', 'Furniture and props rental', 1, 'lot', 163000],
  ['Management fee', 'Planning and coordination', 1, 'lot', 440000],
]

const generic: Record<string, string> = {
  Venue: 'Venue and hospitality',
  'Decor & Design': 'Decor, florals and lighting',
  Catering: 'Catering (all functions)',
  Entertainment: 'Entertainment and artists',
  Photography: 'Photography and film',
  'Logistics & Rentals': 'Transport, rentals and logistics',
  'Management fee': 'Planning and coordination fee',
}

/** One line per category, split like a typical budget and adding up exactly to `total`. */
function splitRows(total: number): Row[] {
  const rows: Row[] = ESTIMATE_SPLIT.map(([category, share]) => [category, generic[category], 1, 'lot', Math.round(total * share)])
  rows[rows.length - 1][4] += total - rows.reduce((s, r) => s + r[4], 0)
  return rows
}

const base = { validDays: 15 }
function quote(eventId: string, version: number, status: Quote['status'], created: number, createdBy: string, rows: Row[], discountPct = 0, interState = false, note = ''): Quote {
  return {
    id: `q-${eventId}-v${version}`,
    no: qno(),
    eventId,
    version,
    status,
    createdAt: d(created),
    validTill: d(created + base.validDays),
    discountPct,
    interState,
    createdBy,
    note,
    lines: lines(`q-${eventId}-v${version}`, rows),
  }
}

export const quotes: Quote[] = [
  quote('ev1', 1, 'Superseded', -68, 'st4', [...ev1Final, ...ev1Extras, ['Entertainment', 'Celebrity anchor for the sangeet', 1, 'lot', 450000]], 0, false, 'First draft after the site visit.'),
  quote('ev1', 2, 'Superseded', -64, 'st4', [...ev1Final, ...ev1Extras], 5, false, 'Removed the celebrity anchor; 5% package discount.'),
  quote('ev1', 3, 'Approved', -62, 'st4', ev1Final, 0, false, 'Fireworks dropped (venue rule) and local florals. Signed by Alok Sharma.'),
  quote('ev4', 1, 'Superseded', -20, 'st5', [...ev4Final, ['Entertainment', 'Fireworks at sunset', 1, 'lot', 250000], ['Entertainment', 'Drone show', 1, 'lot', 200000]], 5, true, 'Over budget for the couple.'),
  quote('ev4', 2, 'Sent', -1, 'st5', ev4Final, 8, true, 'Fireworks and drone show removed; 8% discount for off-season dates.'),
  quote('ev2', 1, 'Approved', -122, 'st6', splitRows(6800000)),
  quote('ev3', 1, 'Approved', -192, 'st5', splitRows(10000000)),
  quote('ev5', 1, 'Draft', -3, 'st4', splitRows(5800000), 0, false, 'Waiting for the venue site visit before sharing.'),
  quote('ev6', 1, 'Approved', -90, 'st6', splitRows(3800000)),
  quote('ev7', 1, 'Approved', -26, 'st5', splitRows(5100000)),
  quote('ev8', 1, 'Approved', -36, 'st4', splitRows(700000)),
  quote('ev9', 1, 'Draft', -2, 'st4', splitRows(5500000), 0, true, 'Needs AV quote from Brightline.'),
  quote('ev10', 1, 'Approved', -102, 'st6', splitRows(2300000), 0, true),
  quote('ev11', 1, 'Approved', -77, 'st5', splitRows(740000)),
  quote('ev12', 1, 'Approved', -56, 'st6', splitRows(3200000), 0, true),
]
