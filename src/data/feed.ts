// Notifications per role, and static report series that stand in for past years of history.
import { hoursAgo, lastMonths } from '../lib/format'
import type { Notification } from './types'

export const notifications: Notification[] = [
  { id: 'n1', role: 'staff', kind: 'task', title: 'Today: Ishita & Dev, Baraat 4:30 pm and Pheras 6:30 pm at Thar Dunes', at: hoursAgo(1), read: false, link: '/events/ev2/runsheet' },
  { id: 'n2', role: 'staff', kind: 'lead', title: 'New enquiry from Ananya Gupta via Instagram (Udaipur wedding)', at: hoursAgo(3), read: false, link: '/leads' },
  { id: 'n3', role: 'staff', kind: 'review', title: 'Meera Iyer viewed Quote v2 for the Goa beach wedding', at: hoursAgo(6), read: false, link: '/quotations' },
  { id: 'n4', role: 'staff', kind: 'booking', title: 'Gulmohar Decor confirmed Sangeet decor for Riya & Kunal', at: hoursAgo(9), read: false, link: '/events/ev1/vendors' },
  { id: 'n5', role: 'staff', kind: 'alert', title: 'Invoice overdue: Harpreet & Gurpreet, second instalment', at: hoursAgo(26), read: true, link: '/billing' },
  { id: 'n6', role: 'staff', kind: 'payment', title: '₹4,13,000 received by card for Aarohi’s 1st Birthday', at: hoursAgo(44), read: true, link: '/billing' },
  { id: 'n7', role: 'staff', kind: 'alert', title: 'Rental return pending: 40 brass lanterns from Aditi & Siddharth’s wedding', at: hoursAgo(50), read: true, link: '/events/ev3/closure' },
  { id: 'n8', role: 'client', kind: 'review', title: 'Neha shared Quote v2 for your approval', at: hoursAgo(6), read: false, link: '/client/payments' },
  { id: 'n9', role: 'client', kind: 'payment', title: 'Advance invoice is ready to pay online', at: hoursAgo(70), read: false, link: '/client/payments' },
  { id: 'n10', role: 'client', kind: 'task', title: '3 new design options for your Sangeet are ready', at: hoursAgo(28), read: true, link: '/client/designs' },
  { id: 'n11', role: 'vendor', kind: 'booking', title: 'New booking request: Reception decor for Riya & Kunal', at: hoursAgo(2), read: false, link: '/vendor' },
  { id: 'n12', role: 'vendor', kind: 'payment', title: 'Payout of ₹3,54,000 released for Aditi & Siddharth', at: hoursAgo(30), read: false, link: '/vendor/payments' },
  { id: 'n13', role: 'vendor', kind: 'task', title: 'Load-in time updated for Nimbus Tech Offsite', at: hoursAgo(52), read: true, link: '/vendor/schedule' },
]

/** Collections before the events held in the demo store, so trailing-12-month revenue looks like a real company. */
export const REVENUE_BEFORE = 178_500_000

export const kpiTrends = {
  revenue: { value: '+14.2%', good: true },
  active: { value: '+3', good: true },
  enquiries: { value: '-4.3%', good: false },
  pending: { value: '-6.1%', good: true },
}

/** Quoted vs won value (₹), last 7 months. */
export const pipelineByMonth = lastMonths(7).map((month, i) => ({
  month,
  quoted: [148, 182, 126, 205, 238, 214, 176][i] * 100000,
  won: [82, 104, 61, 118, 149, 131, 92][i] * 100000,
}))

export const eventsByType = {
  total: 86,
  trend: { value: '+18.2%', good: true },
  items: [
    { label: 'Weddings', value: 48, trend: { value: '+12.5%', good: true } },
    { label: 'Corporate & conferences', value: 24, trend: { value: '+9.1%', good: true } },
    { label: 'Birthdays & social', value: 14, trend: { value: '-3.4%', good: false } },
  ],
}

export const eventsByCity = [
  { city: 'Jaipur', value: 31 },
  { city: 'Udaipur', value: 22 },
  { city: 'Jodhpur', value: 14 },
  { city: 'Goa', value: 9 },
]
