// Seed for in-app chat (staff, client and vendor threads) and the client portal's guest list.
import { hoursAgo } from '../lib/format'
import type { ChatMessage, Guest, Thread } from './types'

/** Messages from [author, text, hours ago, file?] rows. */
const msgs = (...rows: [by: string, text: string, hours: number, file?: string][]): ChatMessage[] =>
  rows.map(([by, text, h, file], i) => ({ id: `m${i + 1}`, by, text, at: hoursAgo(h), ...(file ? { file } : {}) }))
const readAt = (rows: Record<string, number>) => Object.fromEntries(Object.entries(rows).map(([who, h]) => [who, hoursAgo(h)]))

export const threads: Thread[] = [
  {
    id: 'th1', title: 'Meera & Rahul · Wedding team', eventId: 'ev4', members: ['cl4', 'st5', 'st7', 'st13', 'st1'],
    messages: msgs(
      ['st5', 'Hi Meera and Rahul! This group is for everything about the wedding. Sneha (design) and Farah (guest relations) are here too.', 74],
      ['cl4', 'Perfect, thank you Neha!', 73],
      ['st7', 'Three Sangeet options are up in your portal: a boho beach deck, a fairy-light lawn and Moroccan lanterns.', 28, 'Sangeet options.pdf'],
      ['cl4', 'We love Option A! Could the lanterns from Option C line the walkway?', 26],
      ['st7', 'Yes, that works. I’ll add them to Option A in the next version.', 25],
      ['st5', 'Quote v2 is in Quote & payments: the fireworks and drone show are out, and there’s an 8% off-season discount.', 6],
      ['cl4', 'Thanks! Rahul’s parents want to check the guest count first. We’ll confirm by tomorrow.', 5],
      ['st13', 'Meera, you can add guests under Guest list in the portal. We use it to plan rooms and plates.', 4],
    ),
    read: readAt({ cl4: 4, st5: 4, st7: 25, st13: 4, st1: 30 }),
  },
  {
    id: 'th2', members: ['cl4', 'st5'],
    messages: msgs(
      ['st5', 'Hi Meera, shall we do a video call on Saturday at 11 to go through the quote?', 50],
      ['cl4', 'Saturday works. Can Rahul join from Pune?', 49],
      ['st5', 'Of course. I’ll send one link for both of you.', 48.5],
      ['cl4', 'Also, is the beach permission sorted? My dad keeps asking!', 3],
    ),
    read: readAt({ st5: 48.5, cl4: 3 }),
  },
  {
    id: 'th3', title: 'Riya & Kunal · Vendors', eventId: 'ev1', members: ['st4', 'st9', 'vd4', 'vd2', 'vd7', 'st1'],
    messages: msgs(
      ['st4', 'Welcome, partners! Load-in at Lakeview Haveli starts at 8 am the day before each function. The venue rules are in your portal.', 144],
      ['vd7', 'Noted. We’ll share the shot list by Friday.', 120],
      ['vd2', 'The tasting menu is ready whenever the couple can make it.', 118],
      ['st9', 'For decor and lighting: the haveli gives us 60 kVA, anything more runs on our generator.', 30],
      ['vd4', 'Sangeet decor confirmed from our side. Sharing the marigold canopy mock-up.', 9, 'Sangeet canopy mock-up.jpg'],
      ['st4', 'Looks stunning, Ritu! The Reception decor request is in your portal too.', 8],
    ),
    read: readAt({ st4: 8, st9: 30, vd4: 9, vd2: 118, vd7: 120, st1: 8 }),
  },
  {
    id: 'th4', members: ['st4', 'vd4'],
    messages: msgs(['st4', 'Ritu, the Reception decor request for Riya & Kunal is in your portal. Same palette as the Sangeet, with more white florals.', 2]),
    read: readAt({ st4: 2, vd4: 20 }),
  },
  {
    id: 'th5', title: 'Ishita & Dev · Event day', eventId: 'ev2', members: ['st6', 'st9', 'st11', 'st12', 'vd4', 'vd1', 'vd15', 'st1'],
    messages: msgs(
      ['st6', 'Team, the Baraat is at 4:30 pm and the pheras at 6:30 pm today. The run sheet is live in the app.', 5],
      ['st11', 'Mandap frame is up. Florals are on the way.', 4],
      ['vd4', 'Florals reached the camp. Starting on the mandap now.', 3, 'Mandap progress.jpg'],
      ['st9', 'Generator tested, both lines are fine.', 2],
      ['vd15', 'Dhol team has reached the camp gate.', 1],
      ['st6', 'Great work, everyone. Guests gather at the camp gate 15 minutes before the Baraat.', 0.4],
    ),
    read: readAt({ st6: 0.4, st9: 2, st11: 4, st12: 1, vd4: 3, vd1: 5, vd15: 1, st1: 2 }),
  },
  {
    id: 'th6', title: 'Kesariya team', members: ['st1', 'st2', 'st3', 'st4', 'st5', 'st6', 'st7', 'st8', 'st9', 'st10', 'st11', 'st12', 'st13', 'st14'],
    messages: msgs(
      ['st10', 'Last month’s payroll is ready to run in Staff & Payroll.', 20],
      ['st1', 'Thanks Pooja, I’ll run it this evening.', 19],
      ['st3', 'New Instagram enquiry for an Udaipur wedding. I’m calling them today.', 3],
    ),
    read: readAt({ st1: 19, st2: 3, st3: 3, st4: 19, st5: 19, st6: 19, st7: 19, st8: 19, st9: 19, st10: 19, st11: 19, st12: 19, st13: 19, st14: 19 }),
  },
  {
    id: 'th7', members: ['st10', 'vd4'],
    messages: msgs(
      ['st10', 'Ritu, we’ve released ₹3,54,000 for Aditi & Siddharth’s wedding. The UTR is in your portal.', 30],
      ['vd4', 'Received, thank you Pooja!', 28],
    ),
    read: readAt({ st10: 28, vd4: 28 }),
  },
]

let gs = 0
const g = (name: string, side: Guest['side'], group: Guest['group'], pax: number, rsvp: Guest['rsvp'], meal: Guest['meal'], stay: boolean): Guest => {
  gs += 1
  return { id: `gs${gs}`, eventId: 'ev4', name, side, group, phone: `+91 98${200 + gs} ${String(10000 + gs * 3571).slice(-5)}`, pax, rsvp, meal, stay }
}

/** Meera & Rahul's guest list as the couple is building it in the client portal. */
export const guests: Guest[] = [
  g('Venkatesh & Lalitha Iyer', 'Bride', 'Family', 2, 'Attending', 'Veg', true),
  g('Karthik Iyer', 'Bride', 'Family', 1, 'Attending', 'Non-veg', true),
  g('Padma Subramanian', 'Bride', 'Family', 1, 'Attending', 'Veg', true),
  g('Ramesh & Uma Krishnan', 'Bride', 'Family', 4, 'Attending', 'Veg', true),
  g('Shalini Raghavan', 'Bride', 'Family', 3, 'Awaiting', 'Veg', true),
  g('Anand & Priya Venkat', 'Bride', 'Family', 2, 'Attending', 'Veg', true),
  g('Lakshmi Narayan', 'Bride', 'Family', 2, 'Declined', 'Veg', false),
  g('Divya Menon', 'Bride', 'Friends', 1, 'Attending', 'Non-veg', true),
  g('Tanvi Shah', 'Bride', 'Friends', 2, 'Attending', 'Non-veg', true),
  g('Nikhil Bansal', 'Bride', 'Friends', 1, 'Awaiting', 'Non-veg', true),
  g('Sara D’Costa', 'Bride', 'Friends', 2, 'Attending', 'Non-veg', false),
  g('Aparna & Vivek Rao', 'Bride', 'Friends', 2, 'Attending', 'Veg', true),
  g('Office team (Mumbai)', 'Bride', 'Colleagues', 6, 'Awaiting', 'Non-veg', true),
  g('Sanjay & Kavita Desai', 'Groom', 'Family', 2, 'Attending', 'Veg', true),
  g('Riddhi Desai', 'Groom', 'Family', 1, 'Attending', 'Veg', true),
  g('Hemant & Rekha Desai', 'Groom', 'Family', 4, 'Attending', 'Jain', true),
  g('Bharat & Nisha Mehta', 'Groom', 'Family', 3, 'Awaiting', 'Jain', true),
  g('Manish & Deepa Thakkar', 'Groom', 'Family', 2, 'Attending', 'Veg', true),
  g('Pallavi Desai', 'Groom', 'Family', 1, 'Awaiting', 'Veg', true),
  g('Dhruv Patel', 'Groom', 'Friends', 1, 'Attending', 'Non-veg', true),
  g('Rohit & Anjali Pawar', 'Groom', 'Friends', 2, 'Attending', 'Non-veg', true),
  g('Cycling club (Pune)', 'Groom', 'Friends', 5, 'Awaiting', 'Non-veg', true),
  g('Varun Gokhale', 'Groom', 'Friends', 1, 'Declined', 'Non-veg', false),
  g('Gaurav & Shruti Sinha', 'Groom', 'Friends', 2, 'Declined', 'Non-veg', false),
  g('Office team (Pune)', 'Groom', 'Colleagues', 4, 'Attending', 'Non-veg', true),
]
