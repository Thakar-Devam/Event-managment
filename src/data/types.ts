export type Role = 'staff' | 'client' | 'vendor'
// Option lists double as the union types, so filters and forms can't drift from the data.
export const EVENT_TYPES = ['Wedding', 'Corporate', 'Conference', 'Birthday', 'Anniversary'] as const
export type EventType = (typeof EVENT_TYPES)[number]
/** The three phases of the spec's top-level flow, plus done. */
export const STAGES = ['Plan', 'Arrange', 'Execute', 'Completed'] as const
export type Stage = (typeof STAGES)[number]
export const LEAD_STAGES = ['New', 'Contacted', 'Meeting', 'Proposal', 'Won', 'Lost'] as const
export type LeadStage = (typeof LEAD_STAGES)[number]
export const LEAD_SOURCES = ['Instagram', 'Website', 'Referral', 'Walk-in', 'Phone', 'Wedding portal', 'Google Ads'] as const
export type LeadSource = (typeof LEAD_SOURCES)[number]
export const PAY_MODES = ['UPI', 'NEFT', 'RTGS', 'Card', 'Cheque', 'Razorpay'] as const
export type PayMode = (typeof PAY_MODES)[number]

export interface Company {
  product: string
  name: string
  short: string
  address: string
  city: string
  state: string
  stateCode: string
  gstin: string
  pan: string
  sac: string
  phone: string
  email: string
  currentStaffId: string
}

export interface Staff {
  id: string
  name: string
  role: string
  dept: 'Management' | 'Sales' | 'Planning' | 'Design' | 'Operations' | 'Procurement' | 'Accounts'
  phone: string
  email: string
  salary: number
  joined: string
}

export interface Contact {
  name: string
  relation: string
  phone: string
}

export interface Client {
  id: string
  name: string
  /** couple partner or company contact person */
  partner?: string
  org?: string
  type: EventType
  phone: string
  email: string
  city: string
  since: string
  source: LeadSource
  budget: number
  guests: number
  preferences: string[]
  family: Contact[]
  contractSigned: boolean
}

export interface SubEvent {
  name: string
  date: string
  area: string
  guests: number
}

export interface EventItem {
  id: string
  name: string
  clientId: string
  type: EventType
  city: string
  venue: string
  start: string
  end: string
  guests: number
  budget: number
  /** agreed contract value before GST */
  taxable: number
  interState: boolean
  stage: Stage
  /** current step 1–11 of the lifecycle */
  step: number
  ownerId: string
  team: string[]
  theme: string
  /** photo in /public/images */
  cover: string
  subEvents: SubEvent[]
  /** booked or held venue (Venue module); unset until one is chosen */
  venueId?: string
}

export interface FollowUp {
  date: string
  note: string
  by: string
}

export interface Lead {
  id: string
  name: string
  phone: string
  type: EventType
  city: string
  eventDate: string
  guests: number
  budget: number
  source: LeadSource
  stage: LeadStage
  ownerId: string
  createdAt: string
  note: string
  followUps: FollowUp[]
  /** set once the lead is won */
  eventId?: string
}

export interface Payment {
  id: string
  date: string
  amount: number
  mode: PayMode
  ref: string
}

export interface Invoice {
  id: string
  no: string
  eventId: string
  title: string
  issued: string
  due: string
  taxable: number
  interState: boolean
  payments: Payment[]
}

export const VENDOR_CATEGORIES = [
  'Catering',
  'Decor',
  'Florist',
  'Photography',
  'DJ & Sound',
  'Lighting',
  'Transport',
  'Mehendi',
  'Makeup',
  'Tent & Furniture',
  'Entertainment',
  'Officiant',
  'Invitations',
  'AV & Staging',
] as const
export type VendorCategory = (typeof VENDOR_CATEGORIES)[number]

export interface Vendor {
  id: string
  name: string
  category: VendorCategory
  city: string
  contact: string
  phone: string
  rating: number
  reviews: number
  /** rate card as shown to staff, e.g. "₹1,600–2,400 / plate" */
  rate: string
  events: number
  onTime: number
  rentalSupplier?: boolean
  /** days the vendor marked unavailable in the vendor portal, soonest first */
  blocked?: { day: string; reason: string }[]
}

export interface Notification {
  id: string
  role: Role
  kind: 'payment' | 'booking' | 'lead' | 'review' | 'task' | 'alert'
  title: string
  at: string
  read: boolean
  link?: string
}

export interface Task {
  id: string
  eventId: string
  title: string
  group: 'Planning' | 'Design' | 'Vendors' | 'Guests & logistics' | 'Finance' | 'Closure'
  ownerId: string
  due: string
  done: boolean
  milestone?: boolean
}

export type DesignStatus = 'Draft' | 'Shared' | 'Changes requested' | 'Approved'

export interface DesignComment {
  by: 'client' | 'staff'
  name: string
  text: string
  at: string
  version: number
}

export interface Design {
  id: string
  eventId: string
  subEvent: string
  title: string
  version: number
  status: DesignStatus
  image: string
  palette: string[]
  notes: string
  updatedAt: string
  comments: DesignComment[]
}

export interface Doc {
  id: string
  eventId: string
  name: string
  kind: 'Contract' | 'Quote' | 'Design' | 'Permit' | 'Guest list' | 'Other'
  size: string
  by: string
  at: string
}

export interface CatalogItem {
  id: string
  title: string
  type: EventType
  city: string
  venue: string
  date: string
  guests: number
  cost: number
  theme: string
  photos: string[]
  vendorIds: string[]
  tags: string[]
  highlights: string[]
  rating: number
  /** the finished event this entry was saved from */
  eventId?: string
}

export type QuoteStatus = 'Draft' | 'Sent' | 'Approved' | 'Rejected' | 'Superseded'

export interface QuoteLine {
  id: string
  category: string
  item: string
  qty: number
  unit: string
  rate: number
}

export interface Quote {
  id: string
  no: string
  eventId: string
  version: number
  status: QuoteStatus
  createdAt: string
  validTill: string
  discountPct: number
  interState: boolean
  createdBy: string
  note: string
  lines: QuoteLine[]
}

/** A catalog item shared with a client by the planner, or saved by the client (portal → Explore ideas). */
export interface Idea {
  clientId: string
  catalogId: string
  by: 'staff' | 'client'
  at: string
}

// ---------- Arrange: vendor booking, venues, catering, rentals, staff ----------

export const BOOKING_STATUSES = ['Shortlisted', 'Requested', 'Confirmed', 'Declined'] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export interface VendorPayout {
  date: string
  amount: number
  ref: string
}

/** A vendor shortlisted for or booked on an event. Amounts are the vendor's price before GST (claimed back as input credit). */
export interface Booking {
  id: string
  eventId: string
  vendorId: string
  service: string
  amount: number
  status: BookingStatus
  /** when the status last changed */
  at: string
  payouts: VendorPayout[]
  /** stars given at closure */
  rating?: number
  /** the vendor's own invoice, uploaded in the vendor portal (the demo keeps the file name only) */
  bill?: { file: string; at: string }
}

export interface Venue {
  id: string
  name: string
  city: string
  kind: string
  capacity: number
  rooms: number
  /** hire per day, before GST */
  rate: number
  rating: number
  image: string
  areas: string[]
  rules: string[]
  /** days (YYYY-MM-DD) other companies have booked */
  busy: string[]
}

export interface SiteVisit {
  id: string
  venueId: string
  eventId: string
  date: string
  by: string
  note: string
  done: boolean
}

export interface Menu {
  id: string
  name: string
  vendorId: string
  style: 'Buffet' | 'Thali' | 'Live counters'
  veg: boolean
  perPlate: number
  courses: [course: string, dishes: string][]
}

/** Menu and plate count for one function of an event. */
export interface CateringPlan {
  eventId: string
  subEvent: string
  menuId: string
  plates: number
  /** headcount locked with the caterer */
  final: boolean
  log: { at: string; from: number; to: number; by: string }[]
}

export interface Tasting {
  id: string
  eventId: string
  vendorId: string
  date: string
  done: boolean
  notes: string
}

export const RENTAL_STATUSES = ['Requested', 'Confirmed', 'Delivered', 'Returned'] as const
export type RentalStatus = (typeof RENTAL_STATUSES)[number]

export interface RentalOrder {
  id: string
  no: string
  eventId: string
  vendorId: string
  status: RentalStatus
  delivery: string
  pickup: string
  /** rate is per unit for the whole hire */
  lines: { item: string; qty: number; rate: number }[]
  returnCheck?: { at: string; missing: number; damage: number; note: string }
}

/** A staff member assigned to one function of an event. */
export interface Shift {
  eventId: string
  staffId: string
  subEvent: string
}

export const ATTENDANCE = ['Present', 'On event', 'Half day', 'Absent', 'Leave', 'Weekly off'] as const
export type AttendanceStatus = (typeof ATTENDANCE)[number]

/** A correction to one day; other days follow from shifts, approved leave and Sundays. */
export interface AttendanceMark {
  staffId: string
  date: string
  status: AttendanceStatus
}

export interface Leave {
  id: string
  staffId: string
  from: string
  to: string
  kind: 'Casual' | 'Sick' | 'Earned'
  reason: string
  status: 'Pending' | 'Approved' | 'Rejected'
}

// ---------- Execute: logistics, run sheet, closure ----------

/** Logistics checklist rows, plus photo and video handover items at closure. */
export interface OpsItem {
  id: string
  eventId: string
  kind: 'Load-out' | 'Transport' | 'Set-up' | 'On-site' | 'Tear-down' | 'Handover'
  title: string
  detail: string
  at: string
  done: boolean
}

export interface RunItem {
  id: string
  eventId: string
  at: string
  mins: number
  title: string
  area: string
  /** team or vendor running it */
  owner: string
}

export interface Issue {
  id: string
  eventId: string
  at: string
  title: string
  owner: string
  severity: 'Low' | 'Medium' | 'High'
  resolved: boolean
}

export interface Feedback {
  eventId: string
  rating: number
  text: string
  by: string
  at: string
}

/** In-app chat (spec module 20). Members and authors are staff, client or vendor ids. */
export interface ChatMessage {
  id: string
  by: string
  text: string
  at: string
  /** a shared file or photo; the demo keeps the name only */
  file?: string
}

export interface Thread {
  id: string
  /** group chats have a title; a direct chat is named after the other member */
  title?: string
  eventId?: string
  members: string[]
  messages: ChatMessage[]
  /** when each member last read the thread */
  read: Record<string, string>
}

export const RSVPS = ['Attending', 'Awaiting', 'Declined'] as const
export type Rsvp = (typeof RSVPS)[number]
export const MEALS = ['Veg', 'Non-veg', 'Jain'] as const
export type Meal = (typeof MEALS)[number]
export const GUEST_GROUPS = ['Family', 'Friends', 'Colleagues'] as const

/** One invitation (a person or a household) on the client's guest list. */
export interface Guest {
  id: string
  eventId: string
  name: string
  side: 'Bride' | 'Groom'
  group: (typeof GUEST_GROUPS)[number]
  phone: string
  /** people on this invitation */
  pax: number
  rsvp: Rsvp
  meal: Meal
  /** needs a room at the venue */
  stay: boolean
  /** when the client last sent them a WhatsApp message from the guest list */
  messaged?: string
}
