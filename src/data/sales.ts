// Enquiries (Lead & Enquiry module) and client invoices with payments (Billing module).
import { daysFromNow as d, fyLabel, hoursAgo } from '../lib/format'
import type { Invoice, Lead } from './types'

export const leads: Lead[] = [
  { id: 'ld1', name: 'Ananya Gupta', phone: '+91 98765 10231', type: 'Wedding', city: 'Udaipur', eventDate: d(160), guests: 300, budget: 6000000, source: 'Instagram', stage: 'New', ownerId: 'st3', createdAt: hoursAgo(3), note: 'Saw our Lake Pichola reel. Wants a palace sangeet with fireworks.', followUps: [] },
  { id: 'ld2', name: 'Vikas Bansal', phone: '+91 98290 44120', type: 'Corporate', city: 'Jaipur', eventDate: d(70), guests: 400, budget: 3000000, source: 'Website', stage: 'New', ownerId: 'st2', createdAt: hoursAgo(20), note: 'Annual sales conference + gala dinner for a steel company.', followUps: [] },
  { id: 'ld3', name: 'Tanya Arora', phone: '+91 99280 77881', type: 'Birthday', city: 'Jaipur', eventDate: d(40), guests: 150, budget: 600000, source: 'Instagram', stage: 'New', ownerId: 'st13', createdAt: d(-2, '18:40'), note: "Daughter's sweet sixteen, neon glow party theme.", followUps: [] },
  { id: 'ld4', name: 'Mohit Agrawal', phone: '+91 98290 31456', type: 'Wedding', city: 'Jaipur', eventDate: d(200), guests: 600, budget: 11000000, source: 'Referral', stage: 'New', ownerId: 'st2', createdAt: d(-1, '11:15'), note: 'Referred by Aditi Rao. Big family wedding, 3 functions.', followUps: [] },
  { id: 'ld5', name: 'Simran Kohli', phone: '+91 98111 90876', type: 'Wedding', city: 'Goa', eventDate: d(140), guests: 120, budget: 4000000, source: 'Wedding portal', stage: 'Contacted', ownerId: 'st3', createdAt: d(-6, '12:00'), note: 'Intimate beach wedding, mostly Delhi guests.', followUps: [{ date: d(-5, '16:00'), note: 'Called. Sent brochure and Goa catalog on WhatsApp.', by: 'st3' }] },
  { id: 'ld6', name: 'Rakesh Purohit', phone: '+91 94141 22334', type: 'Anniversary', city: 'Jodhpur', eventDate: d(55), guests: 200, budget: 1200000, source: 'Phone', stage: 'Contacted', ownerId: 'st13', createdAt: d(-8, '10:30'), note: "Parents' 50th anniversary, haveli dinner.", followUps: [{ date: d(-7, '11:00'), note: 'Shared 3 haveli options. Will decide after family discussion.', by: 'st13' }] },
  { id: 'ld7', name: 'Nandini Reddy', phone: '+91 98490 65432', type: 'Wedding', city: 'Udaipur', eventDate: d(180), guests: 280, budget: 7500000, source: 'Google Ads', stage: 'Contacted', ownerId: 'st2', createdAt: d(-9, '15:20'), note: 'Hyderabad family, wants Telugu + Rajasthani fusion.', followUps: [{ date: d(-8, '12:30'), note: 'Intro call done. Asked for sample budget.', by: 'st2' }] },
  { id: 'ld8', name: 'Aman Khurana', phone: '+91 98100 34512', type: 'Corporate', city: 'Jaisalmer', eventDate: d(90), guests: 80, budget: 1800000, source: 'Referral', stage: 'Contacted', ownerId: 'st2', createdAt: d(-12, '09:45'), note: 'Leadership offsite with desert camp stay.', followUps: [{ date: d(-11, '17:00'), note: 'Sent camp options and a 2-night itinerary.', by: 'st2' }] },
  { id: 'ld9', name: 'Pallavi Saxena', phone: '+91 99290 11223', type: 'Wedding', city: 'Jaipur', eventDate: d(130), guests: 350, budget: 5500000, source: 'Walk-in', stage: 'Meeting', ownerId: 'st3', createdAt: d(-14, '13:10'), note: 'Walked in with mother; prefers lawn venue.', followUps: [{ date: d(-13, '13:30'), note: 'Shortlisted 2 venues.', by: 'st3' }, { date: d(-4, '11:00'), note: 'Site visit at Noor Mahal Lawns done. Loved the lawn.', by: 'st3' }] },
  { id: 'ld10', name: 'Devansh Malik', phone: '+91 98111 55667', type: 'Conference', city: 'Jaipur', eventDate: d(100), guests: 500, budget: 4500000, source: 'Website', stage: 'Meeting', ownerId: 'st2', createdAt: d(-16, '10:00'), note: 'Healthcare conference, needs AV + live streaming.', followUps: [{ date: d(-10, '15:00'), note: 'Met at their office. Sharing AV plan by Friday.', by: 'st2' }] },
  { id: 'ld11', name: 'Kritika Bhandari', phone: '+91 97820 33445', type: 'Wedding', city: 'Pushkar', eventDate: d(110), guests: 220, budget: 4800000, source: 'Instagram', stage: 'Meeting', ownerId: 'st13', createdAt: d(-18, '19:00'), note: 'Wants a lakeside haldi + camel baraat.', followUps: [{ date: d(-6, '12:00'), note: 'Video call with couple. Very keen on Pushkar fair vibe.', by: 'st13' }] },
  { id: 'ld12', name: 'Sahil Chopra', phone: '+91 98113 22110', type: 'Wedding', city: 'Udaipur', eventDate: d(170), guests: 260, budget: 9000000, source: 'Referral', stage: 'Proposal', ownerId: 'st2', createdAt: d(-21, '12:00'), note: 'Sahil & Noor. Proposal v1 sent at ₹86.4 L.', followUps: [{ date: d(-15, '16:00'), note: 'Site visit with couple at Lakeview Haveli.', by: 'st2' }, { date: d(-3, '11:30'), note: 'Proposal sent. Follow up on Monday.', by: 'st2' }] },
  { id: 'ld13', name: 'Rhea Fernandes', phone: '+91 98220 44556', type: 'Wedding', city: 'Goa', eventDate: d(125), guests: 150, budget: 4200000, source: 'Wedding portal', stage: 'Proposal', ownerId: 'st3', createdAt: d(-24, '14:00'), note: 'Church wedding + beach reception.', followUps: [{ date: d(-9, '18:00'), note: 'Proposal shared. Comparing with one more planner.', by: 'st3' }] },
  { id: 'ld14', name: 'Neeraj Sinha', phone: '+91 98300 66778', type: 'Corporate', city: 'Udaipur', eventDate: d(65), guests: 250, budget: 2800000, source: 'Google Ads', stage: 'Proposal', ownerId: 'st2', createdAt: d(-19, '11:00'), note: 'Orbit Logistics dealer meet.', followUps: [{ date: d(-7, '10:00'), note: 'Revised proposal with 2 resort options sent.', by: 'st2' }] },
  { id: 'ld15', name: 'Meera Iyer', phone: '+91 98330 61234', type: 'Wedding', city: 'Goa', eventDate: d(95), guests: 180, budget: 5500000, source: 'Wedding portal', stage: 'Won', ownerId: 'st3', createdAt: d(-62, '12:00'), note: 'Converted. See client Meera Iyer.', eventId: 'ev4', followUps: [{ date: d(-48, '17:00'), note: 'Booking amount received. Handed over to Neha.', by: 'st3' }] },
  { id: 'ld16', name: 'Karan Bhatia', phone: '+91 98450 36912', type: 'Corporate', city: 'Jaipur', eventDate: d(14), guests: 220, budget: 3800000, source: 'Website', stage: 'Won', ownerId: 'st2', createdAt: d(-70, '10:00'), note: 'Converted. Nimbus Technologies offsite.', eventId: 'ev12', followUps: [{ date: d(-55, '15:00'), note: 'PO received from Nimbus procurement.', by: 'st2' }] },
  { id: 'ld17', name: 'Gaurav Tandon', phone: '+91 98290 99001', type: 'Wedding', city: 'Jaipur', eventDate: d(80), guests: 250, budget: 2000000, source: 'Google Ads', stage: 'Lost', ownerId: 'st3', createdAt: d(-26, '16:00'), note: 'Lost: budget mismatch (₹20 L vs ₹35 L quote).', followUps: [{ date: d(-20, '12:00'), note: 'Client chose a venue-provided package.', by: 'st3' }] },
  { id: 'ld18', name: 'Ritu Mathur', phone: '+91 99500 12121', type: 'Birthday', city: 'Jaipur', eventDate: d(30), guests: 80, budget: 300000, source: 'Walk-in', stage: 'Lost', ownerId: 'st13', createdAt: d(-30, '12:00'), note: 'Lost: date not available.', followUps: [] },
]

let seq = 30
const no = () => `KE/${fyLabel().slice(5)}/${String(++seq).padStart(3, '0')}`

/** Invoices follow the 30/50/20 schedule on the contract value (taxable). */
export const invoices: Invoice[] = [
  // ev1 Riya & Kunal: advance paid, second instalment due before the event
  { id: 'in1', no: no(), eventId: 'ev1', title: 'Advance (30%)', issued: d(-62), due: d(-55), taxable: 2100000, interState: false, payments: [{ id: 'py1', date: d(-56, '13:20'), amount: 2478000, mode: 'NEFT', ref: 'HDFCN52260418823' }] },
  { id: 'in2', no: no(), eventId: 'ev1', title: 'Second instalment (50%)', issued: d(-4), due: d(8), taxable: 3500000, interState: false, payments: [] },
  // ev2 Ishita & Dev: live today, final 20% due after the event
  { id: 'in3', no: no(), eventId: 'ev2', title: 'Advance (30%)', issued: d(-120), due: d(-113), taxable: 2040000, interState: false, payments: [{ id: 'py2', date: d(-115, '11:00'), amount: 2407200, mode: 'RTGS', ref: 'ICICR42260211567' }] },
  { id: 'in4', no: no(), eventId: 'ev2', title: 'Second instalment (50%)', issued: d(-36), due: d(-30), taxable: 3400000, interState: false, payments: [{ id: 'py3', date: d(-31, '15:45'), amount: 4012000, mode: 'RTGS', ref: 'ICICR42261109934' }] },
  { id: 'in5', no: no(), eventId: 'ev2', title: 'Final (20%)', issued: d(-2), due: d(7), taxable: 1360000, interState: false, payments: [] },
  // ev3 Aditi & Siddharth: completed, final partly paid and overdue
  { id: 'in6', no: no(), eventId: 'ev3', title: 'Advance (30%)', issued: d(-190), due: d(-183), taxable: 3000000, interState: false, payments: [{ id: 'py4', date: d(-186, '12:10'), amount: 3540000, mode: 'RTGS', ref: 'SBINR52250923001' }] },
  { id: 'in7', no: no(), eventId: 'ev3', title: 'Second instalment (50%)', issued: d(-50), due: d(-44), taxable: 5000000, interState: false, payments: [{ id: 'py5', date: d(-45, '16:30'), amount: 5900000, mode: 'RTGS', ref: 'SBINR52261024117' }] },
  { id: 'in8', no: no(), eventId: 'ev3', title: 'Final (20%)', issued: d(-11), due: d(-4), taxable: 2000000, interState: false, payments: [{ id: 'py6', date: d(-6, '11:05'), amount: 1000000, mode: 'NEFT', ref: 'SBINN52261203345' }] },
  // ev4 Meera & Rahul (Goa → IGST): advance waits for quote approval, paid from the client portal
  { id: 'in9', no: no(), eventId: 'ev4', title: 'Booking amount', issued: d(-49), due: d(-45), taxable: 150000, interState: true, payments: [{ id: 'py7', date: d(-48, '17:00'), amount: 177000, mode: 'UPI', ref: 'UPI/431127765510' }] },
  { id: 'in10', no: no(), eventId: 'ev4', title: 'Advance (30%, less booking amount)', issued: d(-3), due: d(4), taxable: 1230000, interState: true, payments: [] },
  // ev5 Zoya & Arman: booking amount only
  { id: 'in11', no: no(), eventId: 'ev5', title: 'Booking amount', issued: d(-12), due: d(-8), taxable: 200000, interState: false, payments: [{ id: 'py8', date: d(-10, '13:00'), amount: 236000, mode: 'Razorpay', ref: 'pay_P8sK2LmQ71xZta' }] },
  // ev6 Harpreet & Gurpreet: second instalment overdue
  { id: 'in12', no: no(), eventId: 'ev6', title: 'Advance (30%)', issued: d(-88), due: d(-81), taxable: 1140000, interState: false, payments: [{ id: 'py9', date: d(-84, '12:00'), amount: 1345200, mode: 'NEFT', ref: 'PUNBN42260912876' }] },
  { id: 'in13', no: no(), eventId: 'ev6', title: 'Second instalment (50%)', issued: d(-16), due: d(-10), taxable: 1900000, interState: false, payments: [] },
  // ev7 Lakshmi & Karthik
  { id: 'in14', no: no(), eventId: 'ev7', title: 'Advance (30%)', issued: d(-24), due: d(-17), taxable: 1530000, interState: false, payments: [{ id: 'py10', date: d(-20, '10:40'), amount: 1805400, mode: 'NEFT', ref: 'CNRBN52261119002' }] },
  // ev8 Aarohi's birthday: small event, paid up front
  { id: 'in15', no: no(), eventId: 'ev8', title: 'Advance (30%)', issued: d(-34), due: d(-30), taxable: 210000, interState: false, payments: [{ id: 'py11', date: d(-33, '19:20'), amount: 247800, mode: 'Razorpay', ref: 'pay_P2hD9QwE45kLmn' }] },
  { id: 'in16', no: no(), eventId: 'ev8', title: 'Second instalment (50%)', issued: d(-5), due: d(-1), taxable: 350000, interState: false, payments: [{ id: 'py12', date: d(-2, '12:30'), amount: 413000, mode: 'Card', ref: 'pay_PB7cX1vR33qWer' }] },
  // ev9 FinEdge (B2B, Delhi → IGST): booking amount
  { id: 'in17', no: no(), eventId: 'ev9', title: 'Booking amount', issued: d(-7), due: d(-3), taxable: 150000, interState: true, payments: [{ id: 'py13', date: d(-5, '14:15'), amount: 177000, mode: 'NEFT', ref: 'YESBN52261204556' }] },
  // ev10 Zenith Pharma (B2B, Gujarat → IGST): fully paid
  { id: 'in18', no: no(), eventId: 'ev10', title: 'Advance (30%)', issued: d(-100), due: d(-93), taxable: 690000, interState: true, payments: [{ id: 'py14', date: d(-95, '11:30'), amount: 814200, mode: 'RTGS', ref: 'KKBKR42260903311' }] },
  { id: 'in19', no: no(), eventId: 'ev10', title: 'Second instalment (50%)', issued: d(-75), due: d(-70), taxable: 1150000, interState: true, payments: [{ id: 'py15', date: d(-71, '15:00'), amount: 1357000, mode: 'RTGS', ref: 'KKBKR42260928750' }] },
  { id: 'in20', no: no(), eventId: 'ev10', title: 'Final (20%)', issued: d(-40), due: d(-30), taxable: 460000, interState: true, payments: [{ id: 'py16', date: d(-33, '12:45'), amount: 542800, mode: 'NEFT', ref: 'KKBKN42261106612' }] },
  // ev11 Kapoors' anniversary: fully paid
  { id: 'in21', no: no(), eventId: 'ev11', title: 'Advance (30%)', issued: d(-75), due: d(-70), taxable: 222000, interState: false, payments: [{ id: 'py17', date: d(-72, '18:00'), amount: 261960, mode: 'Cheque', ref: 'CHQ 004512' }] },
  { id: 'in22', no: no(), eventId: 'ev11', title: 'Second instalment (50%)', issued: d(-60), due: d(-57), taxable: 370000, interState: false, payments: [{ id: 'py18', date: d(-58, '12:00'), amount: 436600, mode: 'UPI', ref: 'UPI/430987112345' }] },
  { id: 'in23', no: no(), eventId: 'ev11', title: 'Final (20%)', issued: d(-26), due: d(-20), taxable: 148000, interState: false, payments: [{ id: 'py19', date: d(-24, '10:30'), amount: 174640, mode: 'UPI', ref: 'UPI/431544890021' }] },
  // ev12 Nimbus (B2B, Karnataka → IGST)
  { id: 'in24', no: no(), eventId: 'ev12', title: 'Advance (30%)', issued: d(-54), due: d(-47), taxable: 960000, interState: true, payments: [{ id: 'py20', date: d(-50, '16:00'), amount: 1132800, mode: 'RTGS', ref: 'HDFCR52261020990' }] },
  { id: 'in25', no: no(), eventId: 'ev12', title: 'Second instalment (50%)', issued: d(-20), due: d(-16), taxable: 1600000, interState: true, payments: [{ id: 'py21', date: d(-15, '11:20'), amount: 1888000, mode: 'RTGS', ref: 'HDFCR52261124431' }] },
]
