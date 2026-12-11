// India-first formatting on top of the platform Intl APIs (no extra libraries).
// Keep this file import-free: tests run it directly with Node's type stripping.

const DAY = 86_400_000

const inrFmt = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const inrCompactFmt = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 2,
})
const numFmt = new Intl.NumberFormat('en-IN')
const rtf = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' })

/** ₹6,12,917 */
export const inr = (n: number) => inrFmt.format(n)
/** ₹6.13L · ₹1.25Cr */
export const inrCompact = (n: number) => inrCompactFmt.format(n)
/** 1,25,000 */
export const num = (n: number) => numFmt.format(n)

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const dayFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' })
const longFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const weekdayFmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short' })
const monthFmt = new Intl.DateTimeFormat('en-IN', { month: 'short' })

/** 9 Dec 2026 */
export const fmtDate = (iso: string) => dateFmt.format(new Date(iso))
/** 9 Dec */
export const fmtDay = (iso: string) => dayFmt.format(new Date(iso))
/** 4:30 pm */
export const fmtTime = (iso: string) => timeFmt.format(new Date(iso))
/** Wednesday, 9 December 2026 */
export const fmtLong = (iso: string) => longFmt.format(new Date(iso))
/** Today's long date, for page subtitles. */
export const todayLong = () => longFmt.format(new Date())
/** Wed */
export const fmtWeekday = (iso: string) => weekdayFmt.format(new Date(iso))
/** Dec */
export const fmtMonth = (iso: string) => monthFmt.format(new Date(iso))

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

/** Whole calendar days from today to `iso` (negative = past). */
export const daysUntil = (iso: string, now = new Date()) => Math.round((startOfDay(new Date(iso)) - startOfDay(now)) / DAY)

/** "today", "in 12 days", "3 months ago" */
export function relDays(iso: string, now = new Date()) {
  const days = daysUntil(iso, now)
  return Math.abs(days) >= 60 ? rtf.format(Math.round(days / 30), 'month') : rtf.format(days, 'day')
}

/** "5 minutes ago", "2 hours ago", "yesterday" (for feeds and chats) */
export function relTime(iso: string, now = new Date()) {
  const mins = Math.round((new Date(iso).getTime() - now.getTime()) / 60_000)
  if (Math.abs(mins) < 60) return rtf.format(mins, 'minute')
  if (Math.abs(mins) < 60 * 24) return rtf.format(Math.round(mins / 60), 'hour')
  return relDays(iso, now)
}

/** ISO timestamp `n` days from now at local `time` ("HH:MM"). Seed data uses this so the demo never goes stale. */
export function daysFromNow(n: number, time = '10:00') {
  const d = new Date()
  const [h, m] = time.split(':').map(Number)
  d.setDate(d.getDate() + n)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Local "YYYY-MM-DD" `n` days from now, for <input type="date">. */
export function inputDate(n = 0) {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return ymd(d)
}

/** Local calendar day "YYYY-MM-DD" of an ISO timestamp, for grouping by day. */
export const dayKey = (iso: string) => ymd(new Date(iso))

/** 6×7 grid of day keys covering month "YYYY-MM", weeks starting on Monday. */
export function monthGrid(month: string) {
  const [y, m] = month.split('-').map(Number)
  const offset = (new Date(y, m - 1, 1).getDay() + 6) % 7
  return Array.from({ length: 42 }, (_, i) => ymd(new Date(y, m - 1, 1 - offset + i)))
}

/** "2026-12" + 1 → "2027-01" */
export function addMonths(month: string, n: number) {
  const [y, m] = month.split('-').map(Number)
  return ymd(new Date(y, m - 1 + n, 1)).slice(0, 7)
}

const monthYearFmt = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' })
/** "2026-12" → "December 2026" */
export function fmtMonthYear(month: string) {
  const [y, m] = month.split('-').map(Number)
  return monthYearFmt.format(new Date(y, m - 1, 1))
}

/** "1 function", "3 functions" */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** "Riya Sharma & Kunal Malhotra" for couples, the company name for corporate clients. */
export const clientLabel = (c: { name: string; partner?: string; org?: string }) => c.org ?? [c.name, c.partner].filter(Boolean).join(' & ')

/** ISO timestamp `h` hours ago. */
export const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()

/** Short month labels for the last `n` months, oldest first, ending with the current month. */
export function lastMonths(n: number, now = new Date()) {
  return Array.from({ length: n }, (_, i) => monthFmt.format(new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1)))
}

/** Indian financial year label for a date: "FY 2026-27" (April–March). */
export function fyLabel(now = new Date()) {
  const start = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1
  return `FY ${start}-${String(start + 1).slice(2)}`
}

/** Minutes from now until `iso` (negative = past), for the live run sheet. */
export const minsUntil = (iso: string, now = new Date()) => Math.round((new Date(iso).getTime() - now.getTime()) / 60_000)

/** Every day key of month "YYYY-MM". */
export function monthDays(month: string) {
  const [y, m] = month.split('-').map(Number)
  return Array.from({ length: new Date(y, m, 0).getDate() }, (_, i) => ymd(new Date(y, m - 1, i + 1)))
}

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
const below100 = (n: number) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : ''))
const below1000 = (n: number) => [n >= 100 ? `${ONES[Math.floor(n / 100)]} Hundred` : '', below100(n % 100)].filter(Boolean).join(' ')

/** Amount in words, Indian system, for invoices: 2478000 → "Twenty-Four Lakh Seventy-Eight Thousand Rupees Only" (up to 999 crore). */
export function inrWords(amount: number) {
  let n = Math.round(amount)
  const parts: string[] = []
  for (const [size, name] of [[10_000_000, ' Crore'], [100_000, ' Lakh'], [1000, ' Thousand'], [1, '']] as const) {
    const q = Math.floor(n / size)
    n %= size
    if (q) parts.push(below1000(q) + name)
  }
  return `${parts.join(' ') || 'Zero'} Rupees Only`
}

/** 45 → "45 min", 135 → "2 h 15 min" */
export const durationLabel = (mins: number) => (mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)} h${mins % 60 ? ` ${mins % 60} min` : ''}`)

/** `iso` shifted by `h` hours (negative = earlier), e.g. a vendor's load-in before a function. */
/** "380 KB", "12.4 MB" */
export const fileSize = (bytes: number) => (bytes > 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

export const addHours = (iso: string, h: number) => new Date(new Date(iso).getTime() + h * 3_600_000).toISOString()
