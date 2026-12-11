// Arrange phase: venues, catering, vendor bookings and rental orders (modules 8–12).
import { daysFromNow as d, fyLabel, hoursAgo, inputDate } from '../lib/format'
import { cateringCost } from '../lib/money'
import type { Booking, CateringPlan, Menu, RentalOrder, SiteVisit, Tasting, Venue, VendorPayout } from './types'

const busy = (...days: number[]) => days.map((n) => inputDate(n))

export const venues: Venue[] = [
  {
    id: 'vn1', name: 'Lakeview Haveli, Lake Pichola', city: 'Udaipur', kind: 'Heritage haveli', capacity: 400, rooms: 60, rate: 385000, rating: 4.8, image: '/images/lake-palace-sunset.jpg',
    areas: ['Haveli Courtyard', 'Poolside Deck', 'Lakeside Lawn', 'Mandap Terrace', 'Durbar Hall'],
    rules: ['Music off by 10:30 pm on the lakeside lawn', 'Cold pyro only, no open fireworks', 'Outside caterers allowed with a ₹75,000 kitchen fee', 'Décor set-up from 8 am on the event day', 'Boat entries need a lake authority permit'],
    busy: busy(4, 5, 11, 12, 18, 25, 26, 33, 34, 36, 43, 44),
  },
  {
    id: 'vn2', name: 'Thar Dunes Luxury Camp', city: 'Jaisalmer', kind: 'Luxury desert camp', capacity: 300, rooms: 45, rate: 450000, rating: 4.7, image: '/images/desert-sunset.jpg',
    areas: ['Dune Courtyard', 'Dune Amphitheatre', 'Sunset Mandap', 'Main Tent'],
    rules: ['Silent generators only', 'No plastic décor on the dunes', 'Camel rides end at sunset', 'Bonfires only in the marked pits'],
    busy: busy(-5, -4, 3, 4, 9, 10, 16, 17, 23, 30, 31),
  },
  {
    id: 'vn3', name: 'Amer View Palace Hotel', city: 'Jaipur', kind: 'Palace hotel', capacity: 600, rooms: 120, rate: 725000, rating: 4.9, image: '/images/palace-ceremony.jpg',
    areas: ['Garden Court', 'Palace Courtyard', 'Sheesh Mahal Lawn', 'Grand Mandap'],
    rules: ['Music off by 10 pm (heritage zone)', 'No nails or tape on the heritage walls', 'Horse and elephant entries need approval', 'Liquor only through the hotel bar licence'],
    busy: busy(-18, -17, -9, 2, 3, 6, 7, 13, 14, 21, 27, 28),
  },
  {
    id: 'vn4', name: 'Coconut Grove Beach Resort, Candolim', city: 'Goa', kind: 'Beach resort', capacity: 250, rooms: 80, rate: 320000, rating: 4.6, image: '/images/beach-mandap.jpg',
    areas: ['Palm Garden', 'Beach Deck', 'Beach Mandap', 'Poolside'],
    rules: ['Beach events end by 10 pm (coastal rules)', 'No fire on the sand', 'Outside bars need a shack licence', 'Rain plan needed from June to September'],
    busy: busy(8, 9, 15, 22, 23, 29, 88, 89, 92, 93, 99, 100),
  },
  {
    id: 'vn5', name: 'Noor Mahal Lawns', city: 'Jaipur', kind: 'Garden lawns', capacity: 800, rooms: 0, rate: 240000, rating: 4.5, image: '/images/jaipur-venue-night.jpg',
    areas: ['Garden Pavilion', 'Main Lawn', 'Grand Marquee'],
    rules: ['Music off by 10 pm', 'Parking for 150 cars; valet needed beyond that', 'Outside caterers allowed', 'Marquee set-up needs 2 days'],
    busy: busy(1, 2, 8, 15, 16, 22, 29, 115, 116, 123),
  },
  {
    id: 'vn6', name: 'Banyan Tree Lawns', city: 'Jaipur', kind: 'Garden lawns', capacity: 600, rooms: 0, rate: 225000, rating: 4.4, image: '/images/marigold-strings.jpg',
    areas: ['Banyan Lawns', 'Gurudwara Sahib (nearby)'],
    rules: ['Music off by 10 pm', 'No décor nailed to the banyan trees', 'Outside caterers allowed'],
    busy: busy(3, 10, 11, 17, 18, 24, 25, 31),
  },
  {
    id: 'vn7', name: 'Blue City Heritage Fort Resort', city: 'Jodhpur', kind: 'Fort resort', capacity: 400, rooms: 70, rate: 410000, rating: 4.8, image: '/images/mandap-garlands.jpg',
    areas: ['Fort Courtyard', 'Temple Mandapam', 'Rampart Lawn'],
    rules: ['Heritage walls: no fixings', 'Music off by 10 pm on the ramparts', 'Fire rituals only in the mandapam'],
    busy: busy(6, 7, 14, 20, 21, 27, 72, 73, 79),
  },
  {
    id: 'vn8', name: 'The Courtyard Banquet, Vaishali Nagar', city: 'Jaipur', kind: 'Banquet hall', capacity: 250, rooms: 0, rate: 120000, rating: 4.3, image: '/images/banquet-chandeliers.jpg',
    areas: ['Banquet Hall', 'Kids Zone'],
    rules: ['Hall time 5 pm to 11 pm', 'Balloon décor allowed; no confetti cannons', 'In-house catering preferred'],
    busy: busy(1, 2, 5, 7, 8, 12, 14, 15, 19, 21),
  },
  {
    id: 'vn9', name: 'Pink City Convention Centre', city: 'Jaipur', kind: 'Convention centre', capacity: 1200, rooms: 0, rate: 350000, rating: 4.5, image: '/images/conference-hall.jpg',
    areas: ['Main Hall', 'Convention Lawn', 'Breakout Rooms'],
    rules: ['LED walls need rigging approval', 'Load-in through gate 3 only', 'Security deposit ₹2,00,000'],
    busy: busy(4, 5, 18, 19, 32, 33, 146, 147, 154),
  },
  {
    id: 'vn10', name: 'Aravalli Lake Resort', city: 'Udaipur', kind: 'Lake resort', capacity: 300, rooms: 90, rate: 250000, rating: 4.6, image: '/images/udaipur-palace.jpg',
    areas: ['Conference Hall', 'Lakeside Lawn'],
    rules: ['Music off by 10 pm', 'In-house AV available', 'Outside caterers not allowed'],
    busy: busy(2, 9, 16, 23, 30),
  },
  {
    id: 'vn11', name: 'Sunbird Rooftop, MI Road', city: 'Jaipur', kind: 'Rooftop', capacity: 180, rooms: 0, rate: 150000, rating: 4.4, image: '/images/reception-tables.jpg',
    areas: ['Rooftop'],
    rules: ['Music off by 11 pm', 'Wind-safe décor only', 'Lift capacity 8 people'],
    busy: busy(5, 6, 12, 13, 19, 20),
  },
  {
    id: 'vn12', name: 'Aravalli Hills Resort, Kukas', city: 'Jaipur', kind: 'Hill resort', capacity: 350, rooms: 110, rate: 200000, rating: 4.6, image: '/images/gala-dinner.jpg',
    areas: ['Aravalli Hall', 'Resort grounds', 'Poolside Lawn'],
    rules: ['Corporate groups get a 10 pm music cut-off', 'Adventure activities through the resort partner', 'Room block confirmed 30 days ahead'],
    busy: busy(3, 4, 10, 11, 17, 18, 24),
  },
  {
    id: 'vn13', name: 'Jharokha Palace Hotel', city: 'Udaipur', kind: 'Palace hotel', capacity: 500, rooms: 95, rate: 650000, rating: 4.8, image: '/images/udaipur-palace.jpg',
    areas: ['Jharokha Courtyard', 'Lake Terrace', 'Darbar Hall'],
    rules: ['In-house catering only', 'Music off by 10 pm', 'Two-night minimum stay for weddings'],
    busy: busy(2, 3, 9, 10, 16, 17, 38, 39, 40),
  },
  {
    id: 'vn14', name: 'Palm Cove Beach Club', city: 'Goa', kind: 'Beach club', capacity: 150, rooms: 40, rate: 210000, rating: 4.4, image: '/images/beach-sunset.jpg',
    areas: ['Sand Lawn', 'Covered Deck'],
    rules: ['Beach events end by 10 pm (coastal rules)', 'Covered deck is the rain plan', 'Outside caterers allowed'],
    busy: busy(6, 13, 20, 94, 95),
  },
  {
    id: 'vn15', name: 'Saffron Courtyard Banquets', city: 'Jaipur', kind: 'Banquet hall', capacity: 400, rooms: 0, rate: 160000, rating: 4.2, image: '/images/sangeet-drapes.jpg',
    areas: ['Saffron Hall', 'Open Courtyard'],
    rules: ['Hall time 6 pm to midnight', 'In-house décor team available', 'Outside caterers allowed'],
    busy: busy(1, 4, 8, 11, 15, 22, 29),
  },
]

export const siteVisits: SiteVisit[] = [
  { id: 'sv1', venueId: 'vn1', eventId: 'ev1', date: d(-52, '11:00'), by: 'st4', note: 'Couple loved the lake-facing mandap terrace. Checked the generator backup and the boat jetty.', done: true },
  { id: 'sv2', venueId: 'vn4', eventId: 'ev4', date: d(12, '11:00'), by: 'st5', note: 'Walk-through with Meera and Rahul; check high-tide timing for the sunset pheras.', done: false },
  { id: 'sv3', venueId: 'vn14', eventId: 'ev4', date: d(-20, '12:00'), by: 'st5', note: 'Back-up option. Smaller lawn, but the covered deck works as a rain plan.', done: true },
  { id: 'sv4', venueId: 'vn9', eventId: 'ev9', date: d(6, '15:00'), by: 'st4', note: 'Hall capacity and breakout rooms for 600; LED wall rigging points.', done: false },
  { id: 'sv5', venueId: 'vn5', eventId: 'ev5', date: d(-15, '17:00'), by: 'st4', note: 'Garden pavilion seats 300 for the qawwali; parking for 150 cars.', done: true },
  { id: 'sv6', venueId: 'vn7', eventId: 'ev7', date: d(-30, '10:30'), by: 'st5', note: 'Temple mandapam approved by the family priest.', done: true },
]

export const menus: Menu[] = [
  { id: 'mn1', name: 'Rajwada Royal Thali', vendorId: 'vd1', style: 'Thali', veg: true, perPlate: 2400, courses: [['Welcome', 'Kesar thandai · Aam panna · Masala chaas'], ['Starters', 'Paneer tikka · Dahi ke kebab · Mirchi vada'], ['Mains', 'Dal baati churma · Gatte ki sabzi · Ker sangri · Paneer lababdar'], ['Breads & rice', 'Missi roti · Bajra roti · Jeera rice'], ['Desserts', 'Ghewar · Moong dal halwa · Kulfi']] },
  { id: 'mn2', name: 'North Indian Wedding Buffet', vendorId: 'vd1', style: 'Buffet', veg: false, perPlate: 1900, courses: [['Starters', 'Paneer tikka · Chicken malai tikka · Hara bhara kebab · Amritsari fish'], ['Mains', 'Dal makhani · Butter chicken · Shahi paneer · Mutton rogan josh'], ['Rice & breads', 'Veg dum biryani · Butter naan · Laccha paratha'], ['Desserts', 'Gulab jamun · Rasmalai · Ice-cream counter']] },
  { id: 'mn3', name: 'Live Chaat & Street Food', vendorId: 'vd1', style: 'Live counters', veg: true, perPlate: 750, courses: [['Chaat', 'Pani puri · Aloo tikki · Raj kachori · Dahi bhalla'], ['Live counters', 'Pav bhaji · Masala dosa · Pyaaz kachori'], ['Sweets', 'Jalebi with rabri · Kulfi falooda']] },
  { id: 'mn4', name: 'Mewari Brunch', vendorId: 'vd2', style: 'Buffet', veg: true, perPlate: 950, courses: [['Brunch', 'Dal pakwan · Kachori sabzi · Besan chilla'], ['Live', 'Jalebi and poha counter'], ['Drinks', 'Kesar milk · Masala chai · Coconut water']] },
  { id: 'mn5', name: 'Mewar Wedding Feast', vendorId: 'vd2', style: 'Buffet', veg: false, perPlate: 1800, courses: [['Starters', 'Soola kebab · Bharwan mirch · Paneer tikka'], ['Mains', 'Laal maas · Safed maas · Gatte ki sabzi · Dal panchmel'], ['Breads & rice', 'Bajra roti · Missi roti · Kesar pulao'], ['Desserts', 'Malpua with rabri · Mawa kachori · Kulfi']] },
  { id: 'mn6', name: 'Continental & Pan-Asian', vendorId: 'vd2', style: 'Buffet', veg: false, perPlate: 1900, courses: [['Starters', 'Bruschetta · Dim sums · Tempura prawns'], ['Mains', 'Grilled fish · Thai green curry · Penne arrabbiata · Hakka noodles'], ['Desserts', 'Tiramisu · Baked cheesecake · Chocolate fountain']] },
  { id: 'mn7', name: 'Corporate Lunch Buffet', vendorId: 'vd1', style: 'Buffet', veg: false, perPlate: 1100, courses: [['Salads', 'Greek salad · Kachumber · Sprouts chaat'], ['Mains', 'Dal tadka · Chicken curry · Paneer butter masala · Veg pulao'], ['Live', 'Pasta station'], ['Desserts', 'Brownie · Gajar halwa']] },
  { id: 'mn8', name: 'Kids Party Menu', vendorId: 'vd1', style: 'Buffet', veg: true, perPlate: 850, courses: [['For kids', 'Mini pizzas · Pasta in white sauce · Fries · Corn cups'], ['For adults', 'Paneer tikka · Dal makhani · Veg biryani'], ['Desserts', 'Cupcakes · Sundae bar']] },
  { id: 'mn9', name: 'Mewari Live Counters', vendorId: 'vd2', style: 'Live counters', veg: true, perPlate: 850, courses: [['Chaat', 'Dal pakwan chaat · Pani puri · Matar kachori'], ['Live', 'Mirchi bada · Moong dal pakode · Tandoori momos'], ['Sweets', 'Jalebi · Kulfi']] },
  { id: 'mn10', name: 'Goan Coastal Feast', vendorId: 'vd3', style: 'Buffet', veg: false, perPlate: 2300, courses: [['Starters', 'Prawn rava fry · Chicken cafreal · Mushroom xacuti'], ['Mains', 'Goan fish curry rice · Chicken xacuti · Veg caldine · Pork vindaloo'], ['Breads', 'Poee · Sannas'], ['Desserts', 'Bebinca · Serradura']] },
  { id: 'mn11', name: 'Beach Brunch', vendorId: 'vd3', style: 'Buffet', veg: true, perPlate: 1300, courses: [['Brunch', 'Omelette station · Pancakes · Goan pao bhaji'], ['Light', 'Tropical fruit bar · Smoothie bowls'], ['Drinks', 'Kokum sherbet · Cold coffee']] },
  { id: 'mn12', name: 'Rajasthani Brunch', vendorId: 'vd1', style: 'Buffet', veg: true, perPlate: 650, courses: [['Brunch', 'Poha · Pyaaz kachori · Aloo puri · Mirchi vada'], ['Light', 'Fruit station · Dahi · Sprouts'], ['Drinks', 'Masala chai · Filter coffee · Fresh juices']] },
]

const plan = (eventId: string, subEvent: string, menuId: string, plates: number, final: boolean, log: CateringPlan['log'] = []): CateringPlan => ({ eventId, subEvent, menuId, plates, final, log })

export const catering: CateringPlan[] = [
  plan('ev1', 'Mehendi', 'mn9', 180, false),
  plan('ev1', 'Haldi', 'mn4', 150, false),
  plan('ev1', 'Sangeet', 'mn6', 350, false, [{ at: d(-6, '17:20'), from: 300, to: 350, by: 'Riya Sharma' }]),
  plan('ev1', 'Baraat & Pheras', 'mn5', 350, false),
  plan('ev1', 'Reception', 'mn5', 320, false),
  plan('ev2', 'Mehendi & Haldi', 'mn3', 120, true),
  plan('ev2', 'Sangeet under the stars', 'mn2', 260, true),
  plan('ev2', 'Pheras at sunset', 'mn1', 275, true, [{ at: hoursAgo(20), from: 260, to: 275, by: 'Arjun Shekhawat' }]),
  plan('ev2', 'Farewell brunch', 'mn12', 180, true),
  plan('ev3', 'Haldi', 'mn12', 200, true),
  plan('ev3', 'Mehendi', 'mn3', 260, true),
  plan('ev3', 'Sangeet', 'mn2', 450, true),
  plan('ev3', 'Wedding', 'mn1', 450, true, [{ at: d(-20, '12:00'), from: 420, to: 450, by: 'Aditi Rao' }]),
  plan('ev4', 'Mehendi', 'mn11', 120, false),
  plan('ev4', 'Sangeet', 'mn10', 180, false),
  plan('ev4', 'Wedding at sunset', 'mn10', 180, false),
  plan('ev6', 'Jaggo night', 'mn2', 300, false),
  plan('ev6', 'Anand Karaj', 'mn12', 400, false),
  plan('ev6', 'Reception', 'mn2', 400, false, [{ at: d(-3, '12:00'), from: 350, to: 400, by: 'Harpreet Kaur' }]),
  plan('ev8', 'Birthday party', 'mn8', 120, false),
  plan('ev10', 'Business sessions', 'mn4', 180, true),
  plan('ev10', 'Gala & awards', 'mn6', 180, true),
  plan('ev11', 'Anniversary dinner', 'mn2', 150, true),
  plan('ev12', 'Arrival & leadership talk', 'mn7', 220, false),
  plan('ev12', 'Team-building & desert safari', 'mn7', 220, false),
  plan('ev12', 'Awards night', 'mn2', 220, false),
]

export const tastings: Tasting[] = [
  { id: 'ts1', eventId: 'ev1', vendorId: 'vd2', date: d(-10, '13:00'), done: true, notes: 'Loved the laal maas; less chilli for the Sangeet menu. Add a Jain counter.' },
  { id: 'ts2', eventId: 'ev6', vendorId: 'vd1', date: d(3, '13:30'), done: false, notes: '' },
  { id: 'ts3', eventId: 'ev4', vendorId: 'vd3', date: d(18, '12:30'), done: false, notes: '' },
  { id: 'ts4', eventId: 'ev12', vendorId: 'vd1', date: d(-5, '13:00'), done: true, notes: 'HR team approved. Swap the pasta for a Rajasthani dish on day 2.' },
]

/** The caterer's price follows the menus and plate counts. */
const food = (eventId: string) => cateringCost(catering.filter((c) => c.eventId === eventId), menus)

let utr = 5_226_104_118
const pay = (date: string, amount: number): VendorPayout => ({ date, amount, ref: `NEFT ${(utr += 7_919).toString()}` })
const bk = (id: number, eventId: string, vendorId: string, service: string, amount: number, status: Booking['status'], at: string, payouts: VendorPayout[] = [], rating?: number): Booking => ({
  id: `bk${id}`, eventId, vendorId, service, amount, status, at, payouts, rating,
})

export const bookings: Booking[] = [
  // ev1 Riya & Kunal: arranging; decor and photography booked, several options still shortlisted
  bk(1, 'ev1', 'vd4', 'Sangeet decor', 750000, 'Confirmed', hoursAgo(9)),
  bk(2, 'ev1', 'vd4', 'Reception decor', 550000, 'Requested', hoursAgo(2)),
  bk(3, 'ev1', 'vd2', 'Catering, all functions', food('ev1'), 'Confirmed', d(-20, '16:00'), [pay(d(-18, '15:00'), 500000)]),
  bk(4, 'ev1', 'vd7', 'Photo & film, 4 days', 420000, 'Confirmed', d(-25, '12:00'), [pay(d(-24, '15:00'), 126000)]),
  bk(5, 'ev1', 'vd6', 'Photo & film, 4 days', 360000, 'Declined', d(-25, '12:00')),
  bk(6, 'ev1', 'vd9', 'Lighting, all functions', 320000, 'Shortlisted', d(-6, '11:00')),
  bk(7, 'ev1', 'vd21', 'Lighting and cold pyro', 280000, 'Shortlisted', d(-6, '11:00')),
  bk(8, 'ev1', 'vd16', 'Sufi night at the Sangeet', 180000, 'Shortlisted', d(-4, '18:00')),
  bk(9, 'ev1', 'vd19', 'Folk night at the Sangeet', 150000, 'Shortlisted', d(-4, '18:00')),
  bk(10, 'ev1', 'vd5', 'Mandap and varmala flowers', 240000, 'Requested', d(-3, '12:30')),
  bk(11, 'ev1', 'vd11', 'Mehendi artists (6)', 63000, 'Confirmed', d(-15, '14:00')),
  bk(12, 'ev1', 'vd12', 'Bridal makeup, 3 looks', 135000, 'Confirmed', d(-18, '14:00'), [pay(d(-17, '15:00'), 40000)]),
  bk(13, 'ev1', 'vd17', 'Pheras ceremony', 21000, 'Confirmed', d(-12, '10:00')),
  bk(14, 'ev1', 'vd8', 'DJ, Sangeet and Reception', 150000, 'Shortlisted', d(-5, '16:00')),
  bk(15, 'ev1', 'vd15', 'Baraat dhol and band', 55000, 'Shortlisted', d(-5, '16:00')),
  // ev2 Ishita & Dev: live today, everything confirmed
  bk(16, 'ev2', 'vd4', 'Decor, all functions', 1450000, 'Confirmed', d(-60, '12:00'), [pay(d(-58, '15:00'), 580000), pay(d(-10, '15:00'), 580000)]),
  bk(17, 'ev2', 'vd1', 'Catering, all functions', food('ev2'), 'Confirmed', d(-50, '12:00'), [pay(d(-48, '15:00'), Math.round(food('ev2') * 0.4))]),
  bk(18, 'ev2', 'vd6', 'Photo & film, 3 days', 250000, 'Confirmed', d(-70, '12:00'), [pay(d(-68, '15:00'), 75000)]),
  bk(19, 'ev2', 'vd8', 'DJ, 2 nights', 150000, 'Confirmed', d(-40, '12:00'), [pay(d(-39, '15:00'), 45000)]),
  bk(20, 'ev2', 'vd9', 'Lighting and generators', 260000, 'Confirmed', d(-40, '12:00'), [pay(d(-39, '15:00'), 104000)]),
  bk(21, 'ev2', 'vd21', 'Cold pyro, 8 shots', 96000, 'Confirmed', d(-30, '12:00')),
  bk(22, 'ev2', 'vd19', 'Folk night', 90000, 'Confirmed', d(-30, '12:00'), [pay(d(-29, '15:00'), 30000)]),
  bk(23, 'ev2', 'vd15', 'Baraat dhol', 55000, 'Confirmed', d(-30, '12:00')),
  bk(24, 'ev2', 'vd17', 'Pheras ceremony', 21000, 'Confirmed', d(-30, '12:00')),
  bk(25, 'ev2', 'vd10', 'Guest cars, 3 days (12 cars)', 162000, 'Confirmed', d(-20, '12:00'), [pay(d(-19, '15:00'), 50000)]),
  // ev3 Aditi & Siddharth: completed, most payouts released
  bk(26, 'ev3', 'vd4', 'Decor, all functions', 1180000, 'Confirmed', d(-90, '12:00'), [pay(d(-40, '15:00'), 826000), pay(hoursAgo(30), 354000)]),
  bk(27, 'ev3', 'vd1', 'Catering, all functions', food('ev3'), 'Confirmed', d(-80, '12:00'), [pay(d(-60, '15:00'), Math.round(food('ev3') * 0.4)), pay(d(-10, '15:00'), food('ev3') - Math.round(food('ev3') * 0.4))]),
  bk(28, 'ev3', 'vd6', 'Photo & film, 3 days', 250000, 'Confirmed', d(-100, '12:00'), [pay(d(-95, '15:00'), 75000), pay(d(-11, '15:00'), 100000)]),
  bk(29, 'ev3', 'vd5', 'Mandap and floral décor', 185000, 'Confirmed', d(-60, '12:00'), [pay(d(-59, '15:00'), 185000)]),
  bk(30, 'ev3', 'vd8', 'DJ, Sangeet', 75000, 'Confirmed', d(-60, '12:00'), [pay(d(-12, '15:00'), 75000)]),
  bk(31, 'ev3', 'vd16', 'Sufi night', 180000, 'Confirmed', d(-60, '12:00'), [pay(d(-55, '15:00'), 90000), pay(d(-12, '15:00'), 90000)]),
  bk(32, 'ev3', 'vd12', 'Bridal makeup, 2 looks', 90000, 'Confirmed', d(-70, '12:00'), [pay(d(-13, '15:00'), 90000)]),
  bk(33, 'ev3', 'vd9', 'Lighting, all functions', 220000, 'Confirmed', d(-60, '12:00'), [pay(d(-58, '15:00'), 110000)]),
  // ev4 Meera & Rahul: Plan stage, so options stay shortlisted until the quote and advance clear
  bk(34, 'ev4', 'vd22', 'Decor, all functions', 680000, 'Shortlisted', d(-20, '12:00')),
  bk(35, 'ev4', 'vd4', 'Decor, all functions', 820000, 'Shortlisted', d(-20, '12:00')),
  bk(36, 'ev4', 'vd3', 'Catering, all functions', food('ev4'), 'Shortlisted', d(-18, '12:00')),
  bk(37, 'ev4', 'vd7', 'Photo & film, 2 days', 320000, 'Shortlisted', d(-15, '12:00')),
  bk(38, 'ev4', 'vd6', 'Photo & film, 2 days', 280000, 'Shortlisted', d(-15, '12:00')),
  bk(39, 'ev5', 'vd16', 'Qawwali night', 180000, 'Shortlisted', d(-6, '12:00')),
  // ev6 Harpreet & Gurpreet
  bk(40, 'ev6', 'vd4', 'Phulkari décor, all functions', 540000, 'Confirmed', d(-45, '12:00'), [pay(d(-44, '15:00'), 216000)]),
  bk(41, 'ev6', 'vd1', 'Catering, all functions', food('ev6'), 'Confirmed', d(-50, '12:00'), [pay(d(-49, '15:00'), 400000)]),
  bk(42, 'ev6', 'vd8', 'DJ, Jaggo night', 75000, 'Confirmed', d(-30, '12:00')),
  bk(43, 'ev6', 'vd15', 'Jaggo dhol', 55000, 'Confirmed', d(-30, '12:00')),
  bk(44, 'ev6', 'vd6', 'Photo & film, 2 days', 190000, 'Confirmed', d(-40, '12:00'), [pay(d(-39, '15:00'), 57000)]),
  // ev7 Lakshmi & Karthik
  bk(45, 'ev7', 'vd4', 'Temple-style décor', 690000, 'Requested', d(-2, '12:00')),
  bk(46, 'ev7', 'vd7', 'Photo & film, 2 days', 290000, 'Confirmed', d(-12, '12:00'), [pay(d(-11, '15:00'), 87000)]),
  bk(47, 'ev7', 'vd24', 'Guest transfers, 2 days', 76000, 'Shortlisted', d(-7, '12:00')),
  bk(48, 'ev7', 'vd10', 'Guest transfers, 2 days', 88000, 'Shortlisted', d(-7, '12:00')),
  bk(49, 'ev7', 'vd5', 'Jasmine and marigold florals', 140000, 'Shortlisted', d(-5, '12:00')),
  // ev8 Aarohi's birthday
  bk(50, 'ev8', 'vd4', 'Jungle safari décor', 140000, 'Confirmed', d(-25, '12:00'), [pay(d(-24, '15:00'), 56000)]),
  bk(51, 'ev8', 'vd1', 'Kids and adults menu', food('ev8'), 'Confirmed', d(-25, '12:00')),
  bk(52, 'ev8', 'vd6', '4-hour shoot', 45000, 'Confirmed', d(-20, '12:00')),
  bk(53, 'ev8', 'vd8', 'DJ and anchor', 40000, 'Confirmed', d(-20, '12:00')),
  // ev12 Nimbus offsite
  bk(54, 'ev12', 'vd4', 'Stage and awards-night décor', 380000, 'Confirmed', d(-30, '12:00'), [pay(d(-29, '15:00'), 152000)]),
  bk(55, 'ev12', 'vd20', 'AV and LED wall, 2 days', 360000, 'Confirmed', d(-35, '12:00'), [pay(d(-34, '15:00'), 108000)]),
  bk(56, 'ev12', 'vd1', 'Catering, 3 days', food('ev12'), 'Confirmed', d(-25, '12:00')),
  bk(57, 'ev12', 'vd10', 'Coaches: airport and safari', 135000, 'Confirmed', d(-20, '12:00')),
  bk(58, 'ev12', 'vd8', 'Awards-night DJ', 75000, 'Requested', d(-1, '12:00')),
  bk(65, 'ev9', 'vd20', 'AV, LED walls and live stream', 650000, 'Shortlisted', d(-3, '12:00')),
  // completed and paid in full, rated at closure
  bk(59, 'ev10', 'vd2', 'Catering, 2 days', food('ev10'), 'Confirmed', d(-80, '12:00'), [pay(d(-38, '15:00'), food('ev10'))], 5),
  bk(60, 'ev10', 'vd20', 'AV and staging', 310000, 'Confirmed', d(-80, '12:00'), [pay(d(-38, '15:00'), 310000)], 4),
  bk(61, 'ev10', 'vd7', 'Event photography', 120000, 'Confirmed', d(-80, '12:00'), [pay(d(-38, '15:00'), 120000)], 5),
  bk(62, 'ev11', 'vd1', 'Anniversary dinner', food('ev11'), 'Confirmed', d(-60, '12:00'), [pay(d(-25, '15:00'), food('ev11'))], 5),
  bk(63, 'ev11', 'vd5', 'Silver and white florals', 60000, 'Confirmed', d(-60, '12:00'), [pay(d(-25, '15:00'), 60000)], 4),
  bk(64, 'ev11', 'vd8', 'DJ', 40000, 'Confirmed', d(-60, '12:00'), [pay(d(-25, '15:00'), 40000)], 4),
]

const ro = (n: number) => `RO/${fyLabel().slice(5)}/${String(n).padStart(3, '0')}`

export const rentals: RentalOrder[] = [
  {
    id: 'ro1', no: ro(41), eventId: 'ev1', vendorId: 'vd14', status: 'Confirmed', delivery: d(37, '08:00'), pickup: d(42, '10:00'),
    lines: [{ item: 'Brass urlis', qty: 30, rate: 600 }, { item: 'Carved jharokha frames', qty: 12, rate: 3500 }, { item: 'Velvet maharaja sofas', qty: 10, rate: 4500 }, { item: 'Vintage gramophone props', qty: 2, rate: 2500 }],
  },
  {
    id: 'ro2', no: ro(44), eventId: 'ev1', vendorId: 'vd13', status: 'Requested', delivery: d(37, '07:00'), pickup: d(42, '12:00'),
    lines: [{ item: 'Chiavari chairs', qty: 350, rate: 160 }, { item: 'Round tables (10 seats)', qty: 36, rate: 900 }, { item: 'Carved wooden mandap', qty: 1, rate: 65000 }, { item: 'Silent generator 125 kVA', qty: 2, rate: 28000 }],
  },
  {
    id: 'ro3', no: ro(36), eventId: 'ev2', vendorId: 'vd23', status: 'Delivered', delivery: d(-3, '10:00'), pickup: d(2, '12:00'),
    lines: [{ item: 'Deluxe Swiss tents', qty: 24, rate: 19500 }, { item: 'Floor cushions and bolsters', qty: 120, rate: 350 }, { item: 'Brass lanterns', qty: 80, rate: 400 }, { item: 'Dhurrie rugs', qty: 40, rate: 900 }],
  },
  {
    id: 'ro4', no: ro(31), eventId: 'ev3', vendorId: 'vd13', status: 'Returned', delivery: d(-15, '07:00'), pickup: d(-11, '12:00'),
    lines: [{ item: 'Chiavari chairs', qty: 450, rate: 160 }, { item: 'Round tables (10 seats)', qty: 46, rate: 900 }, { item: 'Lounge sofas', qty: 20, rate: 2500 }],
    returnCheck: { at: d(-11, '15:00'), missing: 0, damage: 4500, note: '3 chairs returned with broken legs' },
  },
  {
    id: 'ro5', no: ro(32), eventId: 'ev3', vendorId: 'vd14', status: 'Delivered', delivery: d(-15, '09:00'), pickup: d(-10, '12:00'),
    lines: [{ item: 'Brass lanterns', qty: 40, rate: 450 }, { item: 'Floral arches', qty: 6, rate: 6500 }],
  },
  {
    id: 'ro6', no: ro(43), eventId: 'ev6', vendorId: 'vd13', status: 'Confirmed', delivery: d(19, '08:00'), pickup: d(22, '12:00'),
    lines: [{ item: 'Chairs with covers', qty: 400, rate: 120 }, { item: 'Phulkari canopies', qty: 8, rate: 4500 }, { item: 'Charpai seating', qty: 20, rate: 800 }, { item: 'Round tables (10 seats)', qty: 40, rate: 900 }],
  },
  {
    id: 'ro7', no: ro(42), eventId: 'ev8', vendorId: 'vd13', status: 'Confirmed', delivery: d(9, '09:00'), pickup: d(10, '10:00'),
    lines: [{ item: 'Kids table and chair sets', qty: 12, rate: 1200 }, { item: 'Balloon arch frames', qty: 4, rate: 2500 }, { item: 'Jungle animal cut-outs', qty: 20, rate: 600 }],
  },
  {
    id: 'ro8', no: ro(40), eventId: 'ev12', vendorId: 'vd13', status: 'Confirmed', delivery: d(13, '08:00'), pickup: d(17, '12:00'),
    lines: [{ item: 'Stage riser 24 × 16 ft', qty: 1, rate: 38000 }, { item: 'Lounge sets', qty: 12, rate: 4000 }, { item: 'Bean bags', qty: 40, rate: 350 }, { item: 'Round tables (10 seats)', qty: 24, rate: 900 }],
  },
  {
    id: 'ro9', no: ro(22), eventId: 'ev10', vendorId: 'vd14', status: 'Returned', delivery: d(-43, '08:00'), pickup: d(-40, '12:00'),
    lines: [{ item: 'Chiavari chairs', qty: 180, rate: 160 }, { item: 'Cocktail tables', qty: 20, rate: 700 }],
    returnCheck: { at: d(-40, '16:00'), missing: 0, damage: 0, note: 'All items back in good condition' },
  },
  {
    id: 'ro10', no: ro(27), eventId: 'ev11', vendorId: 'vd13', status: 'Returned', delivery: d(-28, '10:00'), pickup: d(-26, '12:00'),
    lines: [{ item: 'Chairs with covers', qty: 150, rate: 120 }, { item: 'Round tables (10 seats)', qty: 15, rate: 900 }],
    returnCheck: { at: d(-26, '15:00'), missing: 0, damage: 0, note: 'All items back in good condition' },
  },
  {
    id: 'ro11', no: ro(45), eventId: 'ev7', vendorId: 'vd14', status: 'Requested', delivery: d(74, '08:00'), pickup: d(77, '12:00'),
    lines: [{ item: 'Brass urlis', qty: 20, rate: 600 }, { item: 'Banana-leaf mandap frame', qty: 1, rate: 30000 }, { item: 'Brass deepak stands', qty: 24, rate: 450 }],
  },
]
