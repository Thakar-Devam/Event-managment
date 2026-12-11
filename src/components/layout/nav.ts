import {
  Armchair,
  CalendarClock,
  CalendarDays,
  ChartColumn,
  House,
  IdCard,
  Images,
  Inbox,
  Landmark,
  LayoutDashboard,
  MessagesSquare,
  Palette,
  PartyPopper,
  PenTool,
  ReceiptText,
  Settings,
  Star,
  Store,
  UserRound,
  Users,
  UsersRound,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import type { Role } from '../../data'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}
export interface NavGroup {
  label: string
  items: NavItem[]
}

/** Who is "logged in" to each portal in the demo. */
export const PORTAL = { clientId: 'cl4', eventId: 'ev4', vendorId: 'vd4' } as const

export const navByRole: Record<Role, NavGroup[]> = {
  staff: [
    {
      label: 'Overview',
      items: [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
        { to: '/calendar', label: 'Calendar', icon: CalendarDays },
        { to: '/messages', label: 'Messages', icon: MessagesSquare },
      ],
    },
    {
      label: 'Sales',
      items: [
        { to: '/leads', label: 'Leads & Enquiries', icon: Inbox },
        { to: '/clients', label: 'Clients', icon: Users },
      ],
    },
    {
      label: 'Events',
      items: [
        { to: '/events', label: 'Events', icon: PartyPopper },
        { to: '/catalog', label: 'Event Catalog', icon: Images },
        { to: '/design-studio', label: 'Design Studio', icon: PenTool },
      ],
    },
    {
      label: 'Resources',
      items: [
        { to: '/vendors', label: 'Vendors', icon: Store },
        { to: '/venues', label: 'Venues', icon: Landmark },
        { to: '/catering', label: 'Catering', icon: UtensilsCrossed },
        { to: '/rentals', label: 'Rentals', icon: Armchair },
        { to: '/staff', label: 'Staff & Payroll', icon: IdCard },
      ],
    },
    {
      label: 'Finance',
      items: [
        { to: '/quotations', label: 'Quotations', icon: ReceiptText },
        { to: '/billing', label: 'Billing & Payments', icon: Wallet },
        { to: '/reports', label: 'Reports', icon: ChartColumn },
      ],
    },
    { label: 'Tools', items: [{ to: '/settings', label: 'Settings', icon: Settings }] },
  ],
  client: [
    {
      label: 'My wedding',
      items: [
        { to: '/client', label: 'Home', icon: House, end: true },
        { to: '/client/ideas', label: 'Explore ideas', icon: Images },
        { to: '/client/designs', label: 'Designs & approvals', icon: Palette },
        { to: '/client/payments', label: 'Quote & payments', icon: Wallet },
        { to: '/client/guests', label: 'Guest list', icon: UsersRound },
      ],
    },
    {
      label: 'Talk to us',
      items: [
        { to: '/client/messages', label: 'Messages', icon: MessagesSquare },
        { to: '/client/feedback', label: 'Feedback', icon: Star },
      ],
    },
  ],
  vendor: [
    {
      label: 'Work',
      items: [
        { to: '/vendor', label: 'Booking requests', icon: Inbox, end: true },
        { to: '/vendor/calendar', label: 'Calendar', icon: CalendarDays },
        { to: '/vendor/schedule', label: 'Schedule', icon: CalendarClock },
        { to: '/vendor/payments', label: 'Invoices & payouts', icon: Wallet },
      ],
    },
    {
      label: 'Account',
      items: [
        { to: '/vendor/messages', label: 'Messages', icon: MessagesSquare },
        { to: '/vendor/profile', label: 'Profile', icon: UserRound },
      ],
    },
  ],
}
