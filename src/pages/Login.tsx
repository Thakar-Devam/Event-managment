import { ChevronRight, Info } from 'lucide-react'
import { Link } from 'react-router'
import { Logo } from '../components/layout/Logo'
import { PORTAL } from '../components/layout/nav'
import { Avatar } from '../components/ui/Avatar'
import { clientLabel } from '../lib/format'
import { useDemo } from '../store'

// The one page outside the app shell, so it has no PageHeader.
export default function Login() {
  const { db } = useDemo()
  const staff = db.staff.find((s) => s.id === db.company.currentStaffId)
  const client = db.clients.find((c) => c.id === PORTAL.clientId)
  const vendor = db.vendors.find((v) => v.id === PORTAL.vendorId)
  const logins = [
    { to: '/', who: 'Staff', name: staff?.name ?? '', note: `${staff?.role} at ${db.company.short}. Runs every event from enquiry to final payment.` },
    { to: '/client', who: 'Client', name: client ? clientLabel(client) : '', note: 'Sees their wedding plan, approves designs and the quote, pays and keeps the guest list.' },
    { to: '/vendor', who: 'Vendor', name: vendor?.name ?? '', note: `${vendor?.category} vendor. Accepts booking requests, sees the schedule, sends bills and tracks payouts.` },
  ]

  return (
    <main className="grid min-h-dvh grid-cols-1 bg-canvas lg:grid-cols-2">
      <section className="relative hidden overflow-hidden lg:block">
        <img src="/images/udaipur-palace.jpg" alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="max-w-md text-3xl font-bold leading-tight tracking-tight">Every event, from the first enquiry to the final payment.</p>
          <p className="mt-3 max-w-md text-white/80">Weddings, corporate events, conferences and birthdays, with your clients and vendors in the same place.</p>
        </div>
      </section>

      <section className="flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md">
          <Logo className="mb-10" />
          <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-muted">{db.company.name} uses three kinds of login. Pick one to see that person’s view.</p>

          <ul className="mt-7 space-y-3">
            {logins.map((l) => (
              <li key={l.who}>
                <Link to={l.to} className="flex items-center gap-4 rounded-3xl bg-white p-4 ring-1 ring-transparent transition hover:ring-brand-300 focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:outline-none">
                  <Avatar name={l.name} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold tracking-wide text-brand-600 uppercase">{l.who}</span>
                    <span className="block truncate font-bold">{l.name}</span>
                    <span className="mt-0.5 block text-sm text-muted">{l.note}</span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 flex gap-2 rounded-2xl bg-white/60 p-3.5 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0" />
            Demo: no password needed, and every change resets when you refresh the page.
          </p>
        </div>
      </section>
    </main>
  )
}
