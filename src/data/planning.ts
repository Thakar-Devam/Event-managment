// Event Planning, Design, Client Review, Documents and Event Catalog data.
import { daysFromNow as d, hoursAgo } from '../lib/format'
import type { CatalogItem, Design, Doc, EventType, Idea, Task } from './types'

/** The spec's end-to-end flow: 3 phases, 11 steps. */
export const LIFECYCLE = [
  { n: 1, phase: 'Plan', label: 'Enquiry' },
  { n: 2, phase: 'Plan', label: 'Client onboarding' },
  { n: 3, phase: 'Plan', label: 'Event planning' },
  { n: 4, phase: 'Plan', label: 'Design options' },
  { n: 5, phase: 'Plan', label: 'Client review' },
  { n: 6, phase: 'Plan', label: 'Quote & advance' },
  { n: 7, phase: 'Arrange', label: 'Vendors booked' },
  { n: 8, phase: 'Arrange', label: 'Rentals & materials' },
  { n: 9, phase: 'Arrange', label: 'Staff assigned' },
  { n: 10, phase: 'Execute', label: 'Set build & event day' },
  { n: 11, phase: 'Execute', label: 'Closure & feedback' },
] as const

const t = (eventId: string, n: number, title: string, group: Task['group'], ownerId: string, due: number, done: boolean, milestone = false): Task => ({
  id: `${eventId}-t${n}`,
  eventId,
  title,
  group,
  ownerId,
  due: d(due, '18:00'),
  done,
  milestone,
})

export const tasks: Task[] = [
  // ev1 Riya & Kunal: planning done, vendors in progress
  t('ev1', 1, 'Kick-off call with Riya and both families', 'Planning', 'st4', -70, true),
  t('ev1', 2, 'Finalise functions and guest split per function', 'Planning', 'st4', -60, true),
  t('ev1', 3, 'Site visit at Lakeview Haveli with the couple', 'Planning', 'st4', -52, true, true),
  t('ev1', 4, 'Block 60 rooms for 3 nights', 'Planning', 'st8', -40, true),
  t('ev1', 5, 'Mood board and theme sign-off', 'Design', 'st7', -45, true, true),
  t('ev1', 6, 'Sangeet stage design v2', 'Design', 'st7', -20, true),
  t('ev1', 7, 'Reception backdrop v3 for client approval', 'Design', 'st7', 3, false),
  t('ev1', 8, 'Book decor with Gulmohar Decor Studio', 'Vendors', 'st8', -15, true),
  t('ev1', 9, 'Book photo & film with Golden Hour Films', 'Vendors', 'st8', -18, true),
  t('ev1', 10, 'Catering tasting with Shahi Rasoi (4 pm)', 'Vendors', 'st4', 2, false),
  t('ev1', 11, 'Confirm Sufi Sur Ensemble for sangeet', 'Vendors', 'st8', 5, false),
  t('ev1', 12, 'Book baraat horse and dhol', 'Vendors', 'st8', 10, false),
  t('ev1', 13, 'Share guest list template with families', 'Guests & logistics', 'st13', -30, true),
  t('ev1', 14, 'Airport transfer plan (12 Innovas)', 'Guests & logistics', 'st12', 12, false),
  t('ev1', 15, 'Order welcome hampers', 'Guests & logistics', 'st8', 15, false),
  t('ev1', 16, 'Collect second instalment', 'Finance', 'st10', 8, false, true),
  t('ev1', 17, 'Final headcount from client', 'Planning', 'st4', 23, false, true),
  // ev2 Ishita & Dev: event day today
  t('ev2', 1, 'Load-out from Jaipur warehouse', 'Guests & logistics', 'st12', -3, true, true),
  t('ev2', 2, 'Set build: dune amphitheatre and mandap', 'Guests & logistics', 'st11', -2, true),
  t('ev2', 3, 'Sangeet sound check', 'Vendors', 'st9', -1, true),
  t('ev2', 4, 'Baraat assembly at camp gate, 4:15 pm', 'Guests & logistics', 'st11', 0, false),
  t('ev2', 5, 'Sunset pheras: mic and lighting check', 'Vendors', 'st9', 0, false),
  t('ev2', 6, 'Farewell brunch setup', 'Guests & logistics', 'st14', 1, false),
  t('ev2', 7, 'Collect final instalment', 'Finance', 'st10', 7, false, true),
  // ev3 Aditi & Siddharth: completed, closure open
  t('ev3', 1, 'Tear-down and load-in to warehouse', 'Closure', 'st11', -11, true),
  t('ev3', 2, 'Rental return check with suppliers', 'Closure', 'st8', -9, false),
  t('ev3', 3, 'Collect final balance', 'Finance', 'st10', -4, false, true),
  t('ev3', 4, 'Photo & film handover to client', 'Closure', 'st7', 5, false),
  t('ev3', 5, 'Client feedback call', 'Closure', 'st13', 1, false),
  // ev4 Meera & Rahul: waiting for quote approval and advance
  t('ev4', 1, 'Kick-off video call with Meera and Rahul', 'Planning', 'st5', -45, true),
  t('ev4', 2, 'Hold beach deck dates at Coconut Grove', 'Planning', 'st5', -40, true, true),
  t('ev4', 3, 'Share 3 sangeet design options', 'Design', 'st7', -1, true),
  t('ev4', 4, 'Quote v2 approval from client', 'Finance', 'st5', 2, false, true),
  t('ev4', 5, 'Collect advance (30%)', 'Finance', 'st10', 4, false, true),
  t('ev4', 6, 'Shortlist Goa decor and catering vendors', 'Vendors', 'st5', 10, false),
  t('ev4', 7, 'Beach event permission from the panchayat', 'Guests & logistics', 'st9', 20, false),
  // ev5 Zoya & Arman
  t('ev5', 1, 'Kick-off meeting with Zoya’s family', 'Planning', 'st4', -15, true),
  t('ev5', 2, 'Site visit at Noor Mahal Lawns', 'Planning', 'st4', 6, false, true),
  t('ev5', 3, 'Shortlist qawwali artists', 'Vendors', 'st4', 14, false),
  // ev6 Harpreet & Gurpreet
  t('ev6', 1, 'Gurudwara booking letter', 'Planning', 'st6', -30, true),
  t('ev6', 2, 'Rental order: phulkari drapes and seating', 'Vendors', 'st8', 4, false),
  t('ev6', 3, 'Follow up on overdue instalment', 'Finance', 'st10', 1, false, true),
  // ev8 Aarohi's birthday
  t('ev8', 1, 'Jungle backdrop and balloon arch', 'Design', 'st4', 3, false),
  t('ev8', 2, 'Kids play-zone vendor confirmation', 'Vendors', 'st4', 4, false),
  t('ev8', 3, 'Return gift hampers (120)', 'Guests & logistics', 'st14', 6, false),
  // ev12 Nimbus offsite
  t('ev12', 1, 'Rooming list from Nimbus HR', 'Guests & logistics', 'st6', 2, false),
  t('ev12', 2, 'Desert safari vendor booking', 'Vendors', 'st6', 5, false),
  t('ev12', 3, 'Awards night AV plan', 'Vendors', 'st9', 7, false, true),
]

/** Checklist template applied to events that don't have tasks yet (Settings → Templates). */
export const CHECKLIST_TEMPLATE: { title: string; group: Task['group']; days: number; milestone?: boolean }[] = [
  { title: 'Kick-off call with the client', group: 'Planning', days: 2 },
  { title: 'Venue site visit', group: 'Planning', days: 7, milestone: true },
  { title: 'Mood board and theme sign-off', group: 'Design', days: 14, milestone: true },
  { title: 'Shortlist vendors for each category', group: 'Vendors', days: 18 },
  { title: 'Share quote for approval', group: 'Finance', days: 21, milestone: true },
  { title: 'Guest list and RSVP tracker', group: 'Guests & logistics', days: 30 },
  { title: 'Book transport and transfers', group: 'Guests & logistics', days: 40 },
  { title: 'Final headcount', group: 'Planning', days: 50, milestone: true },
]

const sw = { rani: '#c2185b', marigold: '#f59e0b', ivory: '#f7efe2', maroon: '#7b2d26', blush: '#f4c2c2', sage: '#9caf88', teal: '#0f766e', white: '#ffffff', sand: '#e9d8b4', terracotta: '#c2643c', gold: '#c9a227', emerald: '#047857' }

export const designs: Design[] = [
  {
    id: 'ds1', eventId: 'ev1', subEvent: 'Sangeet', title: 'Lakeside sangeet stage', version: 2, status: 'Approved', image: '/images/sangeet-drapes.jpg',
    palette: [sw.rani, sw.marigold, sw.ivory, sw.maroon], notes: 'Draped stage with a fairy-light canopy over the dance floor, LED wall for performances.', updatedAt: d(-20),
    comments: [
      { by: 'client', name: 'Riya Sharma', text: 'Love it! Can we add more fairy lights over the dance floor?', at: d(-26, '21:10'), version: 1 },
      { by: 'staff', name: 'Sneha Kulkarni', text: 'Added a fairy-light canopy and warmer uplighting in v2.', at: d(-21, '12:30'), version: 2 },
      { by: 'client', name: 'Riya Sharma', text: 'Perfect, approved ✨', at: d(-20, '19:45'), version: 2 },
    ],
  },
  {
    id: 'ds2', eventId: 'ev1', subEvent: 'Haldi', title: 'Marigold poolside haldi', version: 1, status: 'Approved', image: '/images/haldi-stage.jpg',
    palette: [sw.marigold, '#facc15', sw.ivory], notes: 'Low seating with marigold strings, brass urlis and a yellow canopy by the pool.', updatedAt: d(-30),
    comments: [{ by: 'client', name: 'Riya Sharma', text: 'Exactly what I imagined. Approved!', at: d(-30, '18:00'), version: 1 }],
  },
  {
    id: 'ds3', eventId: 'ev1', subEvent: 'Baraat & Pheras', title: 'Mandap on the terrace', version: 1, status: 'Approved', image: '/images/mandap-garlands.jpg',
    palette: [sw.marigold, sw.rani, '#16a34a'], notes: 'Rajni-gandha and marigold garland mandap facing the lake.', updatedAt: d(-28),
    comments: [{ by: 'client', name: 'Neelam Malhotra', text: 'Beautiful. Please keep the mandap open on the lake side.', at: d(-28, '11:00'), version: 1 }],
  },
  {
    id: 'ds4', eventId: 'ev1', subEvent: 'Reception', title: 'Durbar hall reception', version: 3, status: 'Shared', image: '/images/banquet-chandeliers.jpg',
    palette: [sw.gold, sw.blush, sw.ivory], notes: 'Warm gold and blush florals, chandeliers, stage lowered to 2 ft with a ramp.', updatedAt: hoursAgo(20),
    comments: [
      { by: 'client', name: 'Riya Sharma', text: 'It feels too formal. Can we try warmer tones?', at: d(-12, '20:00'), version: 1 },
      { by: 'staff', name: 'Sneha Kulkarni', text: 'v2 uses warm gold and blush florals.', at: d(-8, '13:15'), version: 2 },
      { by: 'client', name: 'Riya Sharma', text: 'Much closer! Can the stage be lower so our grandparents can climb easily?', at: d(-5, '22:30'), version: 2 },
      { by: 'staff', name: 'Sneha Kulkarni', text: 'Done: stage lowered to 2 ft with a ramp on the left. Please review v3.', at: hoursAgo(20), version: 3 },
    ],
  },
  {
    id: 'ds5', eventId: 'ev4', subEvent: 'Sangeet', title: 'Option A · Boho beach deck', version: 1, status: 'Shared', image: '/images/beach-sunset.jpg',
    palette: [sw.white, sw.teal, sw.sand], notes: 'Pampas grass, macramé and lanterns on the beach deck at sunset.', updatedAt: hoursAgo(28),
    comments: [],
  },
  {
    id: 'ds6', eventId: 'ev4', subEvent: 'Sangeet', title: 'Option B · Fairy-light lawn', version: 1, status: 'Shared', image: '/images/reception-tables.jpg',
    palette: [sw.white, sw.blush, '#d6b98c'], notes: 'Long tables under a fairy-light canopy with pastel florals.', updatedAt: hoursAgo(28),
    comments: [],
  },
  {
    id: 'ds7', eventId: 'ev4', subEvent: 'Sangeet', title: 'Option C · Moroccan lanterns', version: 1, status: 'Shared', image: '/images/jaipur-venue-night.jpg',
    palette: [sw.gold, sw.maroon, sw.teal], notes: 'Lantern-lit walkway, low seating and a mirror-work stage.', updatedAt: hoursAgo(28),
    comments: [],
  },
  {
    id: 'ds8', eventId: 'ev4', subEvent: 'Wedding', title: 'Beach mandap at sunset', version: 1, status: 'Changes requested', image: '/images/beach-mandap.jpg',
    palette: [sw.white, sw.teal, '#fbcfe8'], notes: 'Open mandap on the sand with floral strings and an ocean backdrop.', updatedAt: d(-6),
    comments: [
      { by: 'client', name: 'Meera Iyer', text: 'Can we use white and teal florals instead of red?', at: d(-5, '21:40'), version: 1 },
      { by: 'staff', name: 'Neha Joshi', text: 'Noted! Sneha is reworking the florals. v2 coming this week.', at: d(-4, '10:05'), version: 1 },
    ],
  },
  {
    id: 'ds9', eventId: 'ev3', subEvent: 'Wedding', title: 'Palace courtyard ceremony', version: 2, status: 'Approved', image: '/images/palace-ceremony.jpg',
    palette: [sw.blush, sw.sage, sw.ivory], notes: 'Pastel floral pillars with an elephant sculpture at the steps.', updatedAt: d(-60),
    comments: [{ by: 'client', name: 'Aditi Rao', text: 'Dreamy. Approved!', at: d(-60, '19:00'), version: 2 }],
  },
  {
    id: 'ds10', eventId: 'ev2', subEvent: 'Pheras at sunset', title: 'Sunset mandap in the dunes', version: 1, status: 'Approved', image: '/images/marigold-strings.jpg',
    palette: [sw.terracotta, sw.ivory, sw.sand], notes: 'Terracotta and ivory drapes, rajnigandha strings and brass lamps.', updatedAt: d(-40),
    comments: [{ by: 'client', name: 'Ishita Verma', text: 'Love the terracotta!', at: d(-40, '20:20'), version: 1 }],
  },
]

export const moodboards: Record<string, string[]> = {
  ev1: ['/images/lake-palace-sunset.jpg', '/images/sangeet-drapes.jpg', '/images/haldi-stage.jpg', '/images/mandap-garlands.jpg', '/images/banquet-chandeliers.jpg', '/images/udaipur-palace.jpg'],
  ev2: ['/images/desert-sunset.jpg', '/images/marigold-strings.jpg', '/images/haldi-ceremony.jpg'],
  ev3: ['/images/palace-ceremony.jpg', '/images/reception-tables.jpg', '/images/mehendi-hands.jpg'],
  ev4: ['/images/beach-mandap.jpg', '/images/beach-sunset.jpg', '/images/reception-tables.jpg'],
}

export const docs: Doc[] = [
  { id: 'doc1', eventId: 'ev1', name: 'Signed contract – Riya & Kunal.pdf', kind: 'Contract', size: '1.2 MB', by: 'st2', at: d(-62) },
  { id: 'doc2', eventId: 'ev1', name: 'Quote v3 (approved).pdf', kind: 'Quote', size: '420 KB', by: 'st4', at: d(-58) },
  { id: 'doc3', eventId: 'ev1', name: 'Sangeet stage v2.png', kind: 'Design', size: '3.4 MB', by: 'st7', at: d(-21) },
  { id: 'doc4', eventId: 'ev1', name: 'Guest list (draft).xlsx', kind: 'Guest list', size: '96 KB', by: 'st13', at: d(-10) },
  { id: 'doc5', eventId: 'ev2', name: 'Signed contract – Ishita & Dev.pdf', kind: 'Contract', size: '1.1 MB', by: 'st2', at: d(-118) },
  { id: 'doc6', eventId: 'ev2', name: 'Desert camp event permit.pdf', kind: 'Permit', size: '640 KB', by: 'st9', at: d(-20) },
  { id: 'doc7', eventId: 'ev3', name: 'Signed contract – Aditi & Siddharth.pdf', kind: 'Contract', size: '1.3 MB', by: 'st2', at: d(-188) },
  { id: 'doc8', eventId: 'ev3', name: 'Damage report – rentals.pdf', kind: 'Other', size: '210 KB', by: 'st8', at: d(-9) },
  { id: 'doc9', eventId: 'ev4', name: 'Booking form – Meera & Rahul.pdf', kind: 'Contract', size: '380 KB', by: 'st3', at: d(-48) },
  { id: 'doc10', eventId: 'ev4', name: 'Quote v2.pdf', kind: 'Quote', size: '410 KB', by: 'st5', at: hoursAgo(30) },
  { id: 'doc11', eventId: 'ev12', name: 'Nimbus purchase order.pdf', kind: 'Contract', size: '250 KB', by: 'st2', at: d(-55) },
]

export const catalog: CatalogItem[] = [
  {
    id: 'cat1', title: 'Royal Rajput Wedding at Amer', type: 'Wedding', city: 'Jaipur', venue: 'Amer View Palace Hotel', date: d(-320), guests: 500, cost: 13500000, theme: 'Royal Rajasthani',
    photos: ['/images/palace-ceremony.jpg', '/images/haldi-stage.jpg', '/images/sangeet-drapes.jpg', '/images/thali.jpg'], vendorIds: ['vd4', 'vd6', 'vd1', 'vd9', 'vd15'],
    tags: ['Palace', 'Marigold', '3 days'], highlights: ['Elephant welcome at the palace gate', 'Live Rajasthani thali for 500', '200-drone show at the sangeet'], rating: 4.9,
  },
  {
    id: 'cat2', title: 'Sunset Beach Wedding, Candolim', type: 'Wedding', city: 'Goa', venue: 'Coconut Grove Beach Resort', date: d(-260), guests: 180, cost: 5200000, theme: 'Beach boho',
    photos: ['/images/beach-mandap.jpg', '/images/beach-sunset.jpg', '/images/reception-tables.jpg'], vendorIds: ['vd22', 'vd3', 'vd6'],
    tags: ['Beach', 'Sunset', 'Intimate'], highlights: ['Pheras timed to the sunset', 'Barefoot after-party on the deck'], rating: 4.8,
  },
  {
    id: 'cat3', title: 'Lakeside Sangeet & Wedding', type: 'Wedding', city: 'Udaipur', venue: 'Lakeview Haveli, Lake Pichola', date: d(-410), guests: 320, cost: 8800000, theme: 'Lake palace',
    photos: ['/images/lake-palace-sunset.jpg', '/images/udaipur-palace.jpg', '/images/mandap-garlands.jpg', '/images/haldi-petals.jpg'], vendorIds: ['vd7', 'vd2', 'vd14', 'vd16'],
    tags: ['Lakeside', 'Heritage', 'Sufi night'], highlights: ['Boat entry for the bride', 'Sufi night on the ghats'], rating: 4.9,
  },
  {
    id: 'cat4', title: 'Desert Starlight Wedding', type: 'Wedding', city: 'Jaisalmer', venue: 'Thar Dunes Luxury Camp', date: d(-370), guests: 220, cost: 7400000, theme: 'Desert boho',
    photos: ['/images/desert-sunset.jpg', '/images/marigold-strings.jpg', '/images/haldi-ceremony.jpg'], vendorIds: ['vd23', 'vd19', 'vd6'],
    tags: ['Desert', 'Folk music', 'Camp'], highlights: ['Manganiyar folk musicians at dusk', 'Camel-cart baraat'], rating: 4.7,
  },
  {
    id: 'cat5', title: 'Pastel Garden Reception', type: 'Wedding', city: 'Jaipur', venue: 'Banyan Tree Lawns', date: d(-150), guests: 400, cost: 4600000, theme: 'Pastel floral',
    photos: ['/images/reception-tables.jpg', '/images/banquet-chandeliers.jpg', '/images/mehendi-hands.jpg'], vendorIds: ['vd4', 'vd5', 'vd1'],
    tags: ['Garden', 'Pastel', 'Evening'], highlights: ['Hanging floral installations', 'Live counters for 400'], rating: 4.6,
  },
  {
    id: 'cat6', title: 'Zenith Pharma Gala & Awards', type: 'Corporate', city: 'Udaipur', venue: 'Aravalli Lake Resort', date: d(-41), guests: 180, cost: 2700000, theme: 'Corporate gala',
    photos: ['/images/gala-dinner.jpg', '/images/conference-hall.jpg'], vendorIds: ['vd20', 'vd9', 'vd2'],
    tags: ['Dealer meet', 'Awards', 'Gala'], highlights: ['Two-day business sessions', 'Lake-view awards gala'], rating: 4.7, eventId: 'ev10',
  },
  {
    id: 'cat7', title: 'Jungle Safari 1st Birthday', type: 'Birthday', city: 'Jaipur', venue: 'The Courtyard Banquet', date: d(-200), guests: 120, cost: 750000, theme: 'Kids theme',
    photos: ['/images/birthday-setup.jpg', '/images/birthday-balloons.jpg'], vendorIds: ['vd4', 'vd5'],
    tags: ['Kids', 'Balloons', 'Play zone'], highlights: ['Balloon jungle arch', 'Kids play zone with an anchor'], rating: 4.8,
  },
  {
    id: 'cat8', title: 'FinTech Leaders Summit 2025', type: 'Conference', city: 'Jaipur', venue: 'Pink City Convention Centre', date: d(-300), guests: 550, cost: 5800000, theme: 'Modern corporate',
    photos: ['/images/conference-hall.jpg', '/images/gala-dinner.jpg'], vendorIds: ['vd20', 'vd1'],
    tags: ['Conference', 'Live stream', '2 days'], highlights: ['Live streaming to 12,000 viewers', 'Sponsor expo with 30 booths'], rating: 4.6,
  },
  {
    id: 'cat9', title: 'Haldi & Mehendi Mela', type: 'Wedding', city: 'Jodhpur', venue: 'Blue City Heritage Fort Resort', date: d(-120), guests: 260, cost: 1800000, theme: 'Marigold mela',
    photos: ['/images/haldi-petals.jpg', '/images/haldi-stage.jpg', '/images/mehendi-hands.jpg'], vendorIds: ['vd11', 'vd15', 'vd5'],
    tags: ['Haldi', 'Mehendi', 'Folk'], highlights: ['Mela stalls with bangles and chaat', 'Mehendi for 150 guests'], rating: 4.8,
  },
]

export const ideas: Idea[] = [
  { clientId: 'cl4', catalogId: 'cat2', by: 'staff', at: d(-30) },
  { clientId: 'cl4', catalogId: 'cat4', by: 'client', at: d(-25) },
]

/** Pool the Design Studio's simulated "AI theme ideas" draw from. */
export const THEME_IDEAS: { name: string; vibes: string[]; types: EventType[]; palette: string[]; image: string; description: string; decor: [number, number] }[] = [
  { name: 'Rajwada Marigold', vibes: ['Royal', 'Heritage'], types: ['Wedding', 'Anniversary'], palette: [sw.marigold, sw.rani, sw.maroon, sw.ivory], image: '/images/haldi-stage.jpg', description: 'Marigold torans, brass urlis and rani-pink drapes with a jharokha-style stage.', decor: [1200000, 2200000] },
  { name: 'Lake Palace Ivory', vibes: ['Royal', 'Minimal'], types: ['Wedding', 'Corporate'], palette: [sw.ivory, sw.gold, '#d6b98c'], image: '/images/udaipur-palace.jpg', description: 'Ivory florals, gold candle clusters and floating diyas along the water.', decor: [1500000, 2800000] },
  { name: 'Desert Boho Sunset', vibes: ['Boho', 'Rustic'], types: ['Wedding', 'Corporate', 'Birthday'], palette: [sw.terracotta, sw.sand, sw.ivory], image: '/images/desert-sunset.jpg', description: 'Pampas, kilim rugs, low seating and lanterns timed with the sunset.', decor: [900000, 1600000] },
  { name: 'Coastal Teal & White', vibes: ['Tropical', 'Minimal', 'Boho'], types: ['Wedding', 'Birthday', 'Anniversary'], palette: [sw.white, sw.teal, '#fbcfe8'], image: '/images/beach-mandap.jpg', description: 'Open mandap on the sand, white orchids, teal accents and driftwood signage.', decor: [800000, 1500000] },
  { name: 'Pastel Garden Party', vibes: ['Pastel', 'Minimal'], types: ['Wedding', 'Birthday', 'Anniversary'], palette: [sw.blush, sw.sage, sw.ivory], image: '/images/reception-tables.jpg', description: 'Hanging floral clouds, pastel linens and a fairy-light canopy over long tables.', decor: [700000, 1300000] },
  { name: 'Mughal Emerald Night', vibes: ['Royal', 'Heritage'], types: ['Wedding', 'Corporate'], palette: [sw.emerald, sw.gold, sw.ivory], image: '/images/jaipur-venue-night.jpg', description: 'Arched mirror-work panels, emerald drapes and a qawwali stage lit in gold.', decor: [1100000, 2000000] },
  { name: 'Mehendi Mela', vibes: ['Boho', 'Heritage', 'Tropical'], types: ['Wedding', 'Birthday'], palette: [sw.marigold, '#16a34a', sw.rani], image: '/images/haldi-petals.jpg', description: 'Mela stalls, bangle counters, colourful umbrellas and swings for photos.', decor: [500000, 900000] },
  { name: 'Corporate Gala Noir', vibes: ['Minimal', 'Royal'], types: ['Corporate', 'Conference'], palette: ['#16171c', sw.gold, sw.white], image: '/images/gala-dinner.jpg', description: 'Black-and-gold stage, LED wall for awards and sleek cocktail lounges.', decor: [600000, 1400000] },
]
