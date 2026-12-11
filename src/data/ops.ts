// Staff scheduling and payroll (module 13), and the Execute phase: logistics, run sheet, issues, closure (modules 14–17).
import { addMonths, daysFromNow as d, hoursAgo, inputDate } from '../lib/format'
import { events } from './events'
import type { AttendanceMark, Feedback, Issue, Leave, OpsItem, RunItem, Shift } from './types'

// Team members work every function of their events except these gaps, which keep the staff track open on ev1, ev6 and ev7.
const UNASSIGNED = ['ev1:st9:Mehendi', 'ev1:st9:Haldi', 'ev1:st11:Mehendi', 'ev1:st11:Haldi', 'ev1:st11:Reception', 'ev6:st11:Reception', 'ev7:st7:', 'ev7:st9:']

export const shifts: Shift[] = events
  .filter((e) => e.stage !== 'Plan')
  .flatMap((e) => e.team.flatMap((staffId) => e.subEvents.map((s) => ({ eventId: e.id, staffId, subEvent: s.name }))))
  .filter((s) => !UNASSIGNED.some((u) => `${s.eventId}:${s.staffId}:${s.subEvent}`.startsWith(u)))

export const leaves: Leave[] = [
  { id: 'lv1', staffId: 'st3', from: inputDate(5), to: inputDate(6), kind: 'Casual', reason: 'Cousin’s wedding in Kota', status: 'Pending' },
  { id: 'lv2', staffId: 'st11', from: inputDate(19), to: inputDate(21), kind: 'Earned', reason: 'Family function in the village', status: 'Pending' },
  { id: 'lv3', staffId: 'st14', from: inputDate(-3), to: inputDate(-3), kind: 'Sick', reason: 'Viral fever', status: 'Approved' },
  { id: 'lv4', staffId: 'st7', from: inputDate(-9), to: inputDate(-9), kind: 'Casual', reason: 'Personal work', status: 'Approved' },
  { id: 'lv5', staffId: 'st10', from: inputDate(24), to: inputDate(28), kind: 'Earned', reason: 'Year-end holiday', status: 'Approved' },
]

export const attendance: AttendanceMark[] = [
  { staffId: 'st13', date: inputDate(-4), status: 'Absent' },
  { staffId: 'st12', date: inputDate(-6), status: 'Half day' },
  { staffId: 'st2', date: inputDate(-18), status: 'Absent' },
  { staffId: 'st14', date: inputDate(-22), status: 'Half day' },
  { staffId: 'st3', date: inputDate(-30), status: 'Absent' },
]

const thisMonth = inputDate(0).slice(0, 7)
/** Months whose payroll has been paid. Last month's run is still open, so the demo can pay it. */
export const payroll: { month: string; paidOn: string }[] = [{ month: addMonths(thisMonth, -2), paidOn: `${addMonths(thisMonth, -1)}-01` }]

let n = 0
const op = (eventId: string, kind: OpsItem['kind'], title: string, detail: string, at: string, done: boolean): OpsItem => ({ id: `op${++n}`, eventId, kind, title, detail, at, done })

export const opsItems: OpsItem[] = [
  // ev2 Ishita & Dev: live today
  op('ev2', 'Load-out', 'Mandap structure, drapes and florals', '2 trucks from the Sitapura warehouse', d(-3, '05:30'), true),
  op('ev2', 'Load-out', 'Lighting rig and silent generators', 'Roshni Lights truck', d(-3, '06:00'), true),
  op('ev2', 'Transport', 'Trucks leave Jaipur for Jaisalmer (560 km)', 'Driver Hanuman Singh · +91 94140 22001', d(-3, '07:00'), true),
  op('ev2', 'Transport', 'Guest shuttles from Jaisalmer airport', '6 cars · Rajputana Travels', d(-1, '09:00'), true),
  op('ev2', 'Set-up', 'Tent village and Sangeet stage build', '18 crew · Deepak Meena', d(-2, '08:00'), true),
  op('ev2', 'Set-up', 'Sunset mandap build and florals', '12 crew with the Gulmohar team', d(0, '09:00'), true),
  op('ev2', 'On-site', 'Ambulance and first-aid on standby', 'Camp medical tent', d(0, '15:00'), true),
  op('ev2', 'On-site', 'Fire extinguishers placed at the pyro zone', '4 CO₂ extinguishers', d(0, '15:30'), false),
  op('ev2', 'On-site', 'Wind check on the mandap drapes', 'Tie-downs on all 4 pillars', d(0, '16:00'), false),
  op('ev2', 'Tear-down', 'Sangeet stage and tent village tear-down', '16 crew', d(1, '09:00'), false),
  op('ev2', 'Transport', 'Return trucks to the Jaipur warehouse', '2 trucks', d(1, '15:00'), false),
  // ev3 Aditi & Siddharth: completed, film still to hand over
  op('ev3', 'Load-out', 'Décor, florals and props', '3 trucks from the Sitapura warehouse', d(-16, '06:00'), true),
  op('ev3', 'Set-up', 'Grand mandap and Sangeet stage build', '20 crew · Deepak Meena', d(-15, '08:00'), true),
  op('ev3', 'On-site', 'Baraat horse: vet certificate checked', 'Ghodi from the Amer stables', d(-12, '15:00'), true),
  op('ev3', 'Tear-down', 'Full tear-down and pack-up', '18 crew', d(-11, '07:00'), true),
  op('ev3', 'Transport', 'Return trucks to the warehouse and suppliers', '3 trucks', d(-11, '14:00'), true),
  op('ev3', 'Handover', 'Same-day edit reel (90 seconds)', 'Shared with the couple on WhatsApp', d(-12, '23:30'), true),
  op('ev3', 'Handover', 'Edited photos (1,240) in the online gallery', 'Pixel Kahani Studios', d(-3, '18:00'), true),
  op('ev3', 'Handover', 'Highlights film (4 minutes)', 'Pixel Kahani Studios', d(5, '18:00'), false),
  op('ev3', 'Handover', 'Full wedding film and raw footage drive', 'Courier to Aditi’s home in Jaipur', d(25, '18:00'), false),
  // ev12 Nimbus offsite: planned
  op('ev12', 'Load-out', 'Stage, LED wall and awards props', 'Brightline AV truck and 1 company truck', d(13, '06:00'), false),
  op('ev12', 'Set-up', 'Aravalli Hall stage and LED wall', '10 crew · Ravi Saini', d(13, '10:00'), false),
  op('ev12', 'Transport', 'Coaches from Jaipur airport', '5 coaches · Rajputana Travels', d(14, '07:30'), false),
  op('ev12', 'On-site', 'Desert safari safety briefing', 'Resort adventure partner', d(15, '08:30'), false),
  op('ev12', 'Set-up', 'Poolside awards-night décor', 'Gulmohar team, load-in 11 am', d(15, '11:00'), false),
  op('ev12', 'Tear-down', 'Tear-down and AV return', '8 crew', d(16, '17:00'), false),
]

let r = 0
const run = (at: string, mins: number, title: string, area: string, owner: string): RunItem => ({ id: `rs${++r}`, eventId: 'ev2', at, mins, title, area, owner })

/** Minute-by-minute plan for the live wedding; status comes from the clock. */
export const runSheet: RunItem[] = [
  run(d(-1, '08:00'), 180, 'Crew call and Mehendi set-up', 'Dune Courtyard', 'Crew · Deepak Meena'),
  run(d(-1, '11:00'), 240, 'Mehendi & Haldi', 'Dune Courtyard', 'Planner · Arjun Shekhawat'),
  run(d(-1, '13:00'), 120, 'Lunch at the live chaat counters', 'Dune Courtyard', 'Annapurna Caterers'),
  run(d(-1, '17:00'), 60, 'Sound check for the Sangeet stage', 'Dune Amphitheatre', 'DJ Beats by Raj'),
  run(d(-1, '19:30'), 150, 'Sangeet performances', 'Dune Amphitheatre', 'Planner · Arjun Shekhawat'),
  run(d(-1, '22:00'), 90, 'Folk night', 'Dune Amphitheatre', 'Desert Echo Folk Artists'),
  run(d(0, '07:30'), 150, 'Breakfast for guests', 'Main Tent', 'Annapurna Caterers'),
  run(d(0, '09:00'), 300, 'Mandap décor final touches', 'Sunset Mandap', 'Gulmohar Decor Studio'),
  run(d(0, '13:00'), 120, 'Lunch service', 'Main Tent', 'Annapurna Caterers'),
  run(d(0, '14:30'), 60, 'Sound and lighting check', 'Sunset Mandap', 'Roshni Lights & Sound'),
  run(d(0, '15:30'), 45, 'Sehra bandi for the groom', 'Groom’s tent', 'Planner · Arjun Shekhawat'),
  run(d(0, '16:30'), 75, 'Baraat with dhol and camel cart', 'Camp gate to the mandap', 'Dhol Baaje Band'),
  run(d(0, '17:50'), 20, 'Jaimala', 'Sunset Mandap', 'Planner · Arjun Shekhawat'),
  run(d(0, '18:30'), 90, 'Pheras at sunset', 'Sunset Mandap', 'Pandit Ramesh Sharma'),
  run(d(0, '20:00'), 15, 'Cold pyro and couple entry', 'Dune Amphitheatre', 'LightCraft Pyro & SFX'),
  run(d(0, '20:15'), 165, 'Dinner with live folk music', 'Dune Amphitheatre', 'Annapurna Caterers'),
  run(d(0, '23:00'), 30, 'Vidaai', 'Camp gate', 'Planner · Arjun Shekhawat'),
  run(d(1, '09:00'), 240, 'Tear-down: Sangeet stage and tents', 'Dune Amphitheatre', 'Crew · Deepak Meena'),
  run(d(1, '11:00'), 150, 'Farewell brunch', 'Main Tent', 'Annapurna Caterers'),
  run(d(1, '14:00'), 120, 'Guest departures to the airport', 'Camp gate', 'Rajputana Travels'),
]

export const issues: Issue[] = [
  { id: 'is1', eventId: 'ev2', at: d(-1, '17:10'), title: 'Generator 2 tripped during the Sangeet sound check', owner: 'Roshni Lights & Sound', severity: 'High', resolved: true },
  { id: 'is2', eventId: 'ev2', at: hoursAgo(1), title: 'Dhol team’s tempo broke down on the way; back-up car sent', owner: 'Arjun Shekhawat', severity: 'Medium', resolved: false },
  { id: 'is3', eventId: 'ev2', at: hoursAgo(2), title: '8 Jain thalis needed at dinner', owner: 'Annapurna Caterers', severity: 'Low', resolved: false },
  { id: 'is4', eventId: 'ev3', at: d(-13, '21:40'), title: 'Two chairs broke during the Sangeet', owner: 'Deepak Meena', severity: 'Low', resolved: true },
]

export const feedback: Feedback[] = [
  { eventId: 'ev10', rating: 5, text: 'Flawless two days. Our dealers are still talking about the lakeside gala.', by: 'Alok Tiwari', at: d(-36, '11:00') },
  { eventId: 'ev11', rating: 5, text: 'Mummy and Papa felt like newly-weds again. Thank you, Neha!', by: 'Sunita Kapoor', at: d(-24, '20:00') },
]

/** Standard logistics plan, in hours from the event's start or end (applied from the Logistics tab). */
export const LOGISTICS_TEMPLATE: { kind: OpsItem['kind']; title: string; detail: string; from: 'start' | 'end'; hours: number }[] = [
  { kind: 'Load-out', title: 'Décor, props and florals', detail: '2 trucks from the Sitapura warehouse', from: 'start', hours: -30 },
  { kind: 'Transport', title: 'Trucks leave for the venue', detail: 'Driver details shared on WhatsApp', from: 'start', hours: -29 },
  { kind: 'Set-up', title: 'Stage, mandap and seating build', detail: '12 crew', from: 'start', hours: -24 },
  { kind: 'Set-up', title: 'Final décor and lighting walk-through', detail: 'Planner with the decor and lighting leads', from: 'start', hours: -3 },
  { kind: 'On-site', title: 'Vendor check-in at the venue', detail: 'Gate list shared with security', from: 'start', hours: -2 },
  { kind: 'On-site', title: 'Fire extinguishers and first-aid kit in place', detail: 'Venue safety officer', from: 'start', hours: -1 },
  { kind: 'Tear-down', title: 'Tear-down and pack-up', detail: '10 crew', from: 'end', hours: 1 },
  { kind: 'Transport', title: 'Return trucks to the warehouse and suppliers', detail: '2 trucks', from: 'end', hours: 4 },
]
