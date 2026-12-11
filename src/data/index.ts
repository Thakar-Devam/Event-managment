// Seed for the in-memory demo store. Everything here resets on browser refresh.
import { bookings, catering, menus, rentals, siteVisits, tastings, venues } from './arrange'
import { events } from './events'
import { notifications } from './feed'
import { attendance, feedback, issues, leaves, opsItems, payroll, runSheet, shifts } from './ops'
import { clients, company, staff } from './people'
import { catalog, designs, docs, ideas, tasks } from './planning'
import { guests, threads } from './portal'
import { quotes } from './quotes'
import { invoices, leads } from './sales'
import { vendors } from './vendors'

export const seed = {
  company, staff, clients, events, leads, invoices, vendors, notifications, tasks, designs, docs, catalog, ideas, quotes,
  bookings, venues, siteVisits, menus, catering, tastings, rentals, shifts, attendance, leaves, payroll, opsItems, runSheet, issues, feedback,
  threads, guests,
}

export type DB = typeof seed
export * from './types'
