import { BadgeCheck, FileText, Save, Star } from 'lucide-react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import { notify, updateVendor } from '../../actions'
import { PageHeader } from '../../components/layout/PageHeader'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, inputClass } from '../../components/ui/form'
import { Stars } from '../../components/ui/misc'
import { fmtDate, fyLabel } from '../../lib/format'
import { useDemo } from '../../store'
import { useVendorPortal } from './useVendorPortal'

export default function VendorProfile() {
  const { update } = useDemo()
  const { db, vendor, bookings, eventOf } = useVendorPortal()
  const rated = bookings.filter((b) => b.rating).toSorted((a, b) => eventOf(b.eventId).start.localeCompare(eventOf(a.eventId).start))
  const docs = ['GST registration certificate', 'PAN card', 'Cancelled cheque (bank details)', `Rate agreement ${fyLabel()}`]

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const patch = { contact: String(f.get('contact')).trim(), phone: String(f.get('phone')).trim(), rate: String(f.get('rate')).trim() }
    update((d) => {
      updateVendor(d, vendor.id, patch)
      notify(d, { role: 'staff', kind: 'task', title: `${vendor.name} updated their profile and rate card`, link: `/vendors?open=${vendor.id}` })
    })
    toast.success('Profile saved', { description: `${db.company.short} sees the change straight away.` })
  }

  return (
    <>
      <PageHeader title="Profile" />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name={vendor.name} size="lg" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">{vendor.name}</h2>
              <p className="text-sm text-muted">
                {vendor.category} · {vendor.city}
              </p>
            </div>
            <div className="flex gap-6 text-sm">
              <p>
                <span className="flex items-center gap-1 text-lg font-bold">
                  <Star className="size-4 fill-amber-400 text-amber-400" /> {vendor.rating}
                </span>
                <span className="text-xs text-muted">{vendor.reviews} reviews</span>
              </p>
              <p>
                <span className="block text-lg font-bold">{vendor.events}</span>
                <span className="text-xs text-muted">events done</span>
              </p>
              <p>
                <span className="block text-lg font-bold">{vendor.onTime}%</span>
                <span className="text-xs text-muted">on time</span>
              </p>
            </div>
          </div>
          <form onSubmit={save} className="mt-6 grid grid-cols-1 gap-4 border-t border-line pt-6 sm:grid-cols-2">
            <Field label="Contact person">
              <input name="contact" required defaultValue={vendor.contact} className={inputClass} />
            </Field>
            <Field label="Phone (WhatsApp)">
              <input name="phone" type="tel" required pattern="[+0-9 ]{10,16}" defaultValue={vendor.phone} className={inputClass} />
            </Field>
            <Field label="Rate card" hint="What planners see when they compare vendors" className="sm:col-span-2">
              <input name="rate" required defaultValue={vendor.rate} className={inputClass} />
            </Field>
            <div className="flex justify-end sm:col-span-2">
              <Button type="submit">
                <Save className="size-4" /> Save changes
              </Button>
            </div>
          </form>
        </Card>

        <Card title="Documents" subtitle={`Checked by ${db.company.short}`}>
          <ul className="space-y-2">
            {docs.map((d) => (
              <li key={d} className="flex items-center gap-3 rounded-2xl bg-panel px-3 py-2.5 text-sm">
                <FileText className="size-4 shrink-0 text-muted" />
                <span className="min-w-0 flex-1">{d}</span>
                <Badge tone="green">
                  <BadgeCheck className="size-3.5" /> Verified
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card title="Ratings from past events" className="mt-5">
        <ul className="divide-y divide-line">
          {rated.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold">{eventOf(b.eventId).name}</p>
                <p className="text-xs text-muted">
                  {b.service} · {fmtDate(eventOf(b.eventId).start)}
                </p>
              </div>
              <Stars value={b.rating ?? 0} />
            </li>
          ))}
          {rated.length === 0 && <li className="py-3 text-sm text-muted">Ratings appear after each event closes.</li>}
        </ul>
      </Card>
    </>
  )
}
