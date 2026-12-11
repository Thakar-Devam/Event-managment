import { IndianRupee } from 'lucide-react'
import type { FormEvent } from 'react'
import { toast } from 'sonner'
import { recordPayment } from '../../actions'
import { PAY_MODES, type Invoice, type PayMode } from '../../data'
import { cn } from '../../lib/cn'
import { clientLabel, fmtDate, inr, inrWords } from '../../lib/format'
import { invoiceBalance, invoicePaid, withGst } from '../../lib/money'
import { useDemo } from '../../store'
import { Button } from '../ui/Button'
import { Field, inputClass } from '../ui/form'
import { Modal } from '../ui/Modal'

/** GST tax invoice as the client receives it (also the print layout). */
export function InvoiceDoc({ inv, className }: { inv: Invoice; className?: string }) {
  const { db } = useDemo()
  const ev = db.events.find((e) => e.id === inv.eventId)
  const client = db.clients.find((c) => c.id === ev?.clientId)
  const c = db.company
  const t = withGst(inv.taxable, inv.interState)
  const paid = invoicePaid(inv)
  const rows: [string, number][] = [
    ['Taxable value', t.taxable],
    ...(inv.interState ? ([['IGST @ 18%', t.igst]] as [string, number][]) : ([['CGST @ 9%', t.cgst], ['SGST @ 9%', t.sgst]] as [string, number][])),
  ]
  return (
    <article className={cn('text-sm text-ink', className)}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-4">
        <div className="min-w-0">
          <p className="text-lg font-bold">{c.name}</p>
          <p className="text-xs text-muted">{c.address}</p>
          <p className="text-xs text-muted">
            GSTIN {c.gstin} · PAN {c.pan}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-700">Tax invoice</p>
          <p className="mt-1 font-bold">{inv.no}</p>
          <p className="text-xs text-muted">
            Issued {fmtDate(inv.issued)} · Due {fmtDate(inv.due)}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-muted">Bill to</p>
          <p className="font-semibold">{client ? clientLabel(client) : '—'}</p>
          <p className="text-xs text-muted">
            {client?.org ? `Attn. ${client.name}, ` : ''}
            {client?.city}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-semibold text-muted">Place of supply</p>
          <p className="font-semibold">{inv.interState ? `Outside ${c.state} (inter-state)` : `${c.state} (${c.stateCode})`}</p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[17rem] text-left">
          <thead>
            <tr className="border-y border-line text-xs text-muted">
              <th className="py-2 font-semibold">Description</th>
              <th className="py-2 font-semibold">SAC</th>
              <th className="py-2 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line align-top">
              <td className="py-3 pr-3">
                <p className="font-medium">
                  {ev?.name}: {inv.title}
                </p>
                <p className="text-xs text-muted">Event management services{ev ? `, ${fmtDate(ev.start)} at ${ev.venue}` : ''}</p>
              </td>
              <td className="py-3 pr-3">{c.sac}</td>
              <td className="py-3 text-right tabular-nums">{inr(inv.taxable)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <dl className="ml-auto mt-3 max-w-xs space-y-1.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-muted">{label}</dt>
            <dd className="tabular-nums">{inr(value)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t border-line pt-2 text-base font-bold">
          <dt>Total</dt>
          <dd className="tabular-nums">{inr(t.total)}</dd>
        </div>
        {paid > 0 && (
          <>
            <div className="flex justify-between gap-4 text-emerald-700">
              <dt>Received</dt>
              <dd className="tabular-nums">− {inr(paid)}</dd>
            </div>
            <div className="flex justify-between gap-4 font-semibold">
              <dt>Balance due</dt>
              <dd className="tabular-nums">{inr(invoiceBalance(inv))}</dd>
            </div>
          </>
        )}
      </dl>

      <p className="mt-4 rounded-2xl bg-panel px-4 py-3 text-xs">
        <span className="font-semibold">Amount in words:</span> {inrWords(t.total)}
      </p>
      <p className="mt-4 text-xs text-muted">Pay online in the client portal (UPI, cards, net banking) or by NEFT/RTGS, quoting the invoice number. Computer-generated invoice; no signature needed.</p>
    </article>
  )
}

/** Record a client payment against an invoice (bank transfer, UPI, cheque…). */
export function RecordPaymentModal({ inv, onClose }: { inv?: Invoice; onClose: () => void }) {
  const { update } = useDemo()
  const balance = inv ? invoiceBalance(inv) : 0

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!inv) return
    const f = new FormData(e.currentTarget)
    const amount = Number(f.get('amount'))
    const mode = String(f.get('mode')) as PayMode
    const ref = String(f.get('ref')).trim()
    update((d) => recordPayment(d, inv.id, amount, mode, ref))
    toast.success(`${inr(amount)} received against ${inv.no}`, { description: `${mode} · ${ref}` })
    onClose()
  }

  return (
    <Modal
      open={!!inv}
      onClose={onClose}
      title={`Record payment · ${inv?.no ?? ''}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="record-payment">
            <IndianRupee className="size-4" /> Record payment
          </Button>
        </>
      }
    >
      <form id="record-payment" key={inv?.id} onSubmit={submit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Amount (₹)" hint={`Balance due ${inr(balance)}`} className="sm:col-span-2">
          <input name="amount" type="number" required min={1} max={balance} defaultValue={balance} className={inputClass} />
        </Field>
        <Field label="Mode">
          <select name="mode" defaultValue="NEFT" className={inputClass}>
            {PAY_MODES.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Reference" hint="UTR, UPI or cheque number">
          <input name="ref" required minLength={4} placeholder="e.g. UTR 5226…" className={inputClass} />
        </Field>
      </form>
    </Modal>
  )
}
