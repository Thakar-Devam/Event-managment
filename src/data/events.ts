// 12 events across every stage. Hero events with deep data:
// ev1 Riya & Kunal (Arrange) · ev2 Ishita & Dev (Execute, today) · ev3 Aditi & Siddharth (Completed) · ev4 Meera & Rahul (Plan, client-portal user)
import { daysFromNow as d } from '../lib/format'
import type { EventItem } from './types'

export const events: EventItem[] = [
  {
    id: 'ev1', venueId: 'vn1', name: "Riya & Kunal's Royal Wedding", clientId: 'cl1', type: 'Wedding', city: 'Udaipur', venue: 'Lakeview Haveli, Lake Pichola',
    start: d(38, '14:00'), end: d(41, '23:00'), guests: 350, budget: 8500000, taxable: 7000000, interState: false, stage: 'Arrange', step: 7,
    ownerId: 'st4', team: ['st4', 'st7', 'st8', 'st9', 'st11'], theme: 'Royal Rajasthani · marigold & rani pink', cover: '/images/lake-palace-sunset.jpg',
    subEvents: [
      { name: 'Mehendi', date: d(38, '14:00'), area: 'Haveli Courtyard', guests: 180 },
      { name: 'Haldi', date: d(39, '10:00'), area: 'Poolside Deck', guests: 150 },
      { name: 'Sangeet', date: d(39, '19:30'), area: 'Lakeside Lawn', guests: 350 },
      { name: 'Baraat & Pheras', date: d(40, '17:30'), area: 'Mandap Terrace', guests: 350 },
      { name: 'Reception', date: d(41, '20:00'), area: 'Durbar Hall', guests: 320 },
    ],
  },
  {
    id: 'ev2', venueId: 'vn2', name: "Ishita & Dev's Desert Wedding", clientId: 'cl2', type: 'Wedding', city: 'Jaisalmer', venue: 'Thar Dunes Luxury Camp',
    start: d(-1, '11:00'), end: d(1, '14:00'), guests: 260, budget: 7800000, taxable: 6800000, interState: false, stage: 'Execute', step: 10,
    ownerId: 'st6', team: ['st6', 'st7', 'st9', 'st11', 'st12', 'st14'], theme: 'Desert boho · terracotta & ivory', cover: '/images/desert-sunset.jpg',
    subEvents: [
      { name: 'Mehendi & Haldi', date: d(-1, '11:00'), area: 'Dune Courtyard', guests: 120 },
      { name: 'Sangeet under the stars', date: d(-1, '19:30'), area: 'Dune Amphitheatre', guests: 260 },
      { name: 'Baraat', date: d(0, '16:30'), area: 'Camp Gate → Mandap', guests: 260 },
      { name: 'Pheras at sunset', date: d(0, '18:30'), area: 'Sunset Mandap', guests: 260 },
      { name: 'Farewell brunch', date: d(1, '11:00'), area: 'Main Tent', guests: 180 },
    ],
  },
  {
    id: 'ev3', venueId: 'vn3', name: "Aditi & Siddharth's Palace Wedding", clientId: 'cl3', type: 'Wedding', city: 'Jaipur', venue: 'Amer View Palace Hotel',
    start: d(-14, '11:00'), end: d(-12, '23:30'), guests: 450, budget: 12000000, taxable: 10000000, interState: false, stage: 'Completed', step: 11,
    ownerId: 'st5', team: ['st5', 'st7', 'st8', 'st9', 'st11', 'st14'], theme: 'Pastel floral · blush & sage', cover: '/images/palace-ceremony.jpg',
    subEvents: [
      { name: 'Haldi', date: d(-14, '11:00'), area: 'Garden Court', guests: 200 },
      { name: 'Mehendi', date: d(-14, '17:00'), area: 'Palace Courtyard', guests: 260 },
      { name: 'Sangeet', date: d(-13, '19:30'), area: 'Sheesh Mahal Lawn', guests: 450 },
      { name: 'Wedding', date: d(-12, '19:00'), area: 'Grand Mandap', guests: 450 },
    ],
  },
  {
    id: 'ev4', venueId: 'vn4', name: "Meera & Rahul's Beach Wedding", clientId: 'cl4', type: 'Wedding', city: 'Goa', venue: 'Coconut Grove Beach Resort, Candolim',
    start: d(95, '15:00'), end: d(96, '23:30'), guests: 180, budget: 5500000, taxable: 4600000, interState: true, stage: 'Plan', step: 6,
    ownerId: 'st5', team: ['st5', 'st7', 'st13'], theme: 'Beach boho · white & teal', cover: '/images/beach-mandap.jpg',
    subEvents: [
      { name: 'Mehendi', date: d(95, '15:00'), area: 'Palm Garden', guests: 120 },
      { name: 'Sangeet', date: d(95, '20:00'), area: 'Beach Deck', guests: 180 },
      { name: 'Wedding at sunset', date: d(96, '17:00'), area: 'Beach Mandap', guests: 180 },
      { name: 'After-party', date: d(96, '21:30'), area: 'Poolside', guests: 140 },
    ],
  },
  {
    id: 'ev5', venueId: 'vn5', name: "Zoya & Arman's Nikah & Walima", clientId: 'cl5', type: 'Wedding', city: 'Jaipur', venue: 'Noor Mahal Lawns',
    start: d(119, '18:00'), end: d(121, '23:30'), guests: 500, budget: 7000000, taxable: 5800000, interState: false, stage: 'Plan', step: 3,
    ownerId: 'st4', team: ['st4', 'st7'], theme: 'Mughal garden · emerald & gold', cover: '/images/jaipur-venue-night.jpg',
    subEvents: [
      { name: 'Mehendi & Qawwali', date: d(119, '18:00'), area: 'Garden Pavilion', guests: 300 },
      { name: 'Nikah', date: d(120, '13:00'), area: 'Main Lawn', guests: 500 },
      { name: 'Walima', date: d(121, '20:00'), area: 'Grand Marquee', guests: 500 },
    ],
  },
  {
    id: 'ev6', venueId: 'vn6', name: "Harpreet & Gurpreet's Anand Karaj", clientId: 'cl6', type: 'Wedding', city: 'Jaipur', venue: 'Gurudwara & Banyan Tree Lawns',
    start: d(20, '18:00'), end: d(21, '23:00'), guests: 400, budget: 4500000, taxable: 3800000, interState: false, stage: 'Arrange', step: 8,
    ownerId: 'st6', team: ['st6', 'st8', 'st11'], theme: 'Phulkari · mustard, pink & green', cover: '/images/marigold-strings.jpg',
    subEvents: [
      { name: 'Jaggo night', date: d(20, '20:00'), area: 'Banyan Lawns', guests: 300 },
      { name: 'Anand Karaj', date: d(21, '09:30'), area: 'Gurudwara Sahib', guests: 400 },
      { name: 'Reception', date: d(21, '19:30'), area: 'Banyan Lawns', guests: 400 },
    ],
  },
  {
    id: 'ev7', venueId: 'vn7', name: "Lakshmi & Karthik's Muhurtham", clientId: 'cl7', type: 'Wedding', city: 'Jodhpur', venue: 'Blue City Heritage Fort Resort',
    start: d(75, '17:00'), end: d(76, '22:30'), guests: 300, budget: 6200000, taxable: 5100000, interState: false, stage: 'Arrange', step: 7,
    ownerId: 'st5', team: ['st5', 'st7', 'st9'], theme: 'Temple traditional · gold & maroon', cover: '/images/mandap-garlands.jpg',
    subEvents: [
      { name: 'Nalangu', date: d(75, '17:00'), area: 'Fort Courtyard', guests: 150 },
      { name: 'Muhurtham', date: d(76, '07:30'), area: 'Temple Mandapam', guests: 300 },
      { name: 'Reception', date: d(76, '19:30'), area: 'Rampart Lawn', guests: 300 },
    ],
  },
  {
    id: 'ev8', venueId: 'vn8', name: "Aarohi's 1st Birthday", clientId: 'cl8', type: 'Birthday', city: 'Jaipur', venue: 'The Courtyard Banquet, Vaishali Nagar',
    start: d(9, '17:00'), end: d(9, '22:00'), guests: 120, budget: 850000, taxable: 700000, interState: false, stage: 'Arrange', step: 9,
    ownerId: 'st4', team: ['st4', 'st14'], theme: 'Jungle safari · pastel', cover: '/images/birthday-setup.jpg',
    subEvents: [{ name: 'Birthday party', date: d(9, '17:00'), area: 'Banquet Hall', guests: 120 }],
  },
  {
    id: 'ev9', venueId: 'vn9', name: 'FinEdge Bharat Summit 2027', clientId: 'cl9', type: 'Conference', city: 'Jaipur', venue: 'Pink City Convention Centre',
    start: d(150, '09:30'), end: d(151, '18:00'), guests: 600, budget: 6500000, taxable: 5500000, interState: true, stage: 'Plan', step: 2,
    ownerId: 'st4', team: ['st4', 'st9'], theme: 'Modern corporate · navy & saffron', cover: '/images/conference-hall.jpg',
    subEvents: [
      { name: 'Day 1 · Keynotes', date: d(150, '09:30'), area: 'Main Hall', guests: 600 },
      { name: 'Awards Night', date: d(150, '19:30'), area: 'Convention Lawn', guests: 450 },
      { name: 'Day 2 · Workshops', date: d(151, '10:00'), area: 'Breakout Rooms', guests: 400 },
    ],
  },
  {
    id: 'ev10', venueId: 'vn10', name: 'Zenith Pharma Dealer Meet', clientId: 'cl10', type: 'Corporate', city: 'Udaipur', venue: 'Aravalli Lake Resort',
    start: d(-42, '10:00'), end: d(-41, '23:00'), guests: 180, budget: 2800000, taxable: 2300000, interState: true, stage: 'Completed', step: 11,
    ownerId: 'st6', team: ['st6', 'st9', 'st12'], theme: 'Corporate gala · teal & silver', cover: '/images/banquet-chandeliers.jpg',
    subEvents: [
      { name: 'Business sessions', date: d(-42, '10:00'), area: 'Conference Hall', guests: 180 },
      { name: 'Gala & awards', date: d(-41, '19:30'), area: 'Lakeside Lawn', guests: 180 },
    ],
  },
  {
    id: 'ev11', venueId: 'vn11', name: "Kapoors' 25th Anniversary", clientId: 'cl11', type: 'Anniversary', city: 'Jaipur', venue: 'Sunbird Rooftop, MI Road',
    start: d(-27, '19:30'), end: d(-27, '23:30'), guests: 150, budget: 900000, taxable: 740000, interState: false, stage: 'Completed', step: 11,
    ownerId: 'st5', team: ['st5', 'st14'], theme: 'Silver jubilee · silver & white', cover: '/images/reception-tables.jpg',
    subEvents: [{ name: 'Anniversary dinner', date: d(-27, '19:30'), area: 'Rooftop', guests: 150 }],
  },
  {
    id: 'ev12', venueId: 'vn12', name: 'Nimbus Tech Annual Offsite', clientId: 'cl12', type: 'Corporate', city: 'Jaipur', venue: 'Aravalli Hills Resort, Kukas',
    start: d(14, '10:00'), end: d(16, '16:00'), guests: 220, budget: 3800000, taxable: 3200000, interState: true, stage: 'Arrange', step: 9,
    ownerId: 'st6', team: ['st6', 'st9', 'st12'], theme: 'Team offsite · Nimbus blue & white', cover: '/images/gala-dinner.jpg',
    subEvents: [
      { name: 'Arrival & leadership talk', date: d(14, '10:00'), area: 'Aravalli Hall', guests: 220 },
      { name: 'Team-building & desert safari', date: d(15, '09:00'), area: 'Resort grounds', guests: 220 },
      { name: 'Awards night', date: d(15, '19:30'), area: 'Poolside Lawn', guests: 220 },
    ],
  },
]
