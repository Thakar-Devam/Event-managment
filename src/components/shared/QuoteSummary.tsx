import { setQuoteField } from '../../actions'
import type { Quote } from '../../data'
import { cn } from '../../lib/cn'
import { inr } from '../../lib/format'
import { paymentSchedule, quoteTotals } from '../../lib/money'
import { useDemo } from '../../store'

/** Subtotal → discount → taxable → GST split → total. Discount and IGST are editable while the quote is a draft. */
export function QuoteSummary({ quote, editable = false }: { quote: Quote; editable?: boolean }) {
  const { update } = useDemo()
  const t = quoteTotals(quote.lines, quote.discountPct, quote.interState)
  const row = 'flex items-center justify-between gap-3 py-1.5'
  return (
    <dl className="text-sm">
      <div className={row}>
        <dt className="text-muted">Subtotal</dt>
        <dd className="font-semibold">{inr(t.subtotal)}</dd>
      </div>
      <div className={row}>
        <dt className="flex items-center gap-2 text-muted">
          Discount
          {editable ? (
            <label className="flex items-center gap-1">
              <span className="sr-only">Discount percent</span>
              <input
                type="number"
                min={0}
                max={30}
                step={0.5}
                value={quote.discountPct}
                onChange={(e) => update((d) => setQuoteField(d, quote.id, { discountPct: Math.min(30, Math.max(0, Number(e.target.value) || 0)) }))}
                className="h-8 w-16 rounded-lg bg-canvas px-2 text-right text-sm font-semibold text-ink outline-none focus:ring-2 focus:ring-brand-400"
              />
              %
            </label>
          ) : (
            quote.discountPct > 0 && <span>({quote.discountPct}%)</span>
          )}
        </dt>
        <dd className={cn('font-semibold', t.discount > 0 && 'text-emerald-700')}>{t.discount > 0 ? `− ${inr(t.discount)}` : inr(0)}</dd>
      </div>
      <div className={cn(row, 'border-t border-line pt-2.5')}>
        <dt className="font-medium">Taxable value</dt>
        <dd className="font-semibold">{inr(t.taxable)}</dd>
      </div>
      {quote.interState ? (
        <div className={row}>
          <dt className="text-muted">IGST 18%</dt>
          <dd className="font-semibold">{inr(t.igst)}</dd>
        </div>
      ) : (
        <>
          <div className={row}>
            <dt className="text-muted">CGST 9%</dt>
            <dd className="font-semibold">{inr(t.cgst)}</dd>
          </div>
          <div className={row}>
            <dt className="text-muted">SGST 9%</dt>
            <dd className="font-semibold">{inr(t.sgst)}</dd>
          </div>
        </>
      )}
      {editable && (
        <label className="mt-1 flex items-center gap-2 text-xs text-muted">
          <input type="checkbox" checked={quote.interState} onChange={(e) => update((d) => setQuoteField(d, quote.id, { interState: e.target.checked }))} className="size-4 accent-brand-600" />
          Client billed outside Rajasthan (IGST instead of CGST + SGST)
        </label>
      )}
      <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-brand-600 px-4 py-3 text-white">
        <dt className="font-semibold">Total payable</dt>
        <dd className="text-xl font-bold tracking-tight">{inr(t.total)}</dd>
      </div>
    </dl>
  )
}

/** The standard 30/50/20 schedule on a total. */
export function PaymentSchedule({ total }: { total: number }) {
  return (
    <ol className="space-y-2.5">
      {paymentSchedule(total).map((s, i) => (
        <li key={s.label} className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-sm font-bold text-brand-700">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{s.label}</p>
            <p className="text-xs text-muted">{s.pct}% of the total</p>
          </div>
          <span className="text-sm font-bold">{inr(s.amount)}</span>
        </li>
      ))}
    </ol>
  )
}
