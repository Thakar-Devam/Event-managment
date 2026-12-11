import { useLocation } from 'react-router'
import type { Role } from '../../data'
import { useDemo } from '../../store'
import { PORTAL } from './nav'

/** The role comes from the URL: /client/* and /vendor/* are the portals, everything else is staff. */
export function useRole(): Role {
  // compare the whole first segment: the staff pages /clients and /vendors are not the portals
  const segment = useLocation().pathname.split('/')[1]
  if (segment === 'client') return 'client'
  if (segment === 'vendor') return 'vendor'
  return 'staff'
}

export function useCurrentUser() {
  const role = useRole()
  const { db } = useDemo()
  if (role === 'client') {
    const c = db.clients.find((x) => x.id === PORTAL.clientId)!
    return { role, name: c.name, subtitle: 'Client · Goa wedding' }
  }
  if (role === 'vendor') {
    const v = db.vendors.find((x) => x.id === PORTAL.vendorId)!
    return { role, name: v.name, subtitle: `Vendor · ${v.category}` }
  }
  const s = db.staff.find((x) => x.id === db.company.currentStaffId)!
  return { role, name: s.name, subtitle: s.role }
}
