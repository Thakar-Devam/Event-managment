import { PORTAL } from '../../components/layout/nav'
import { useDemo } from '../../store'

/** The logged-in vendor and their bookings. Shortlists are internal to the event company, so vendors never see them. */
export function useVendorPortal() {
  const { db } = useDemo()
  const vendor = db.vendors.find((v) => v.id === PORTAL.vendorId)!
  const bookings = db.bookings.filter((b) => b.vendorId === vendor.id && b.status !== 'Shortlisted')
  const eventOf = (eventId: string) => db.events.find((e) => e.id === eventId)!
  const paidOn = (b: { payouts: { amount: number }[] }) => b.payouts.reduce((s, p) => s + p.amount, 0)
  return { db, vendor, bookings, eventOf, paidOn }
}
