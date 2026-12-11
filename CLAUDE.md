# CLAUDE.md: Event Manager demo

This repo is a frontend-only **demo** of Event Manager, event management software for Indian event companies. Weddings come first; corporate events, conferences and birthdays are covered too. It exists for presentations: the data is realistic dummy data and there is no backend.

- Product spec: [Event Management Software Flow and Modules (v1).md](Event%20Management%20Software%20Flow%20and%20Modules%20(v1).md).
- Phases, status, decisions and open items: [SESSION.md](SESSION.md). **Read it first when resuming work.**

## Commands
- `npm run dev`: dev server at http://localhost:5173
- `npm run build`: `tsc -b` (TypeScript 7) followed by the Vite production build
- `npm run lint`: oxlint
- `npm test`: `node:test` on `tests/*.test.ts`. Node 24 runs TypeScript directly, so there are no test dependencies.
- `npm run preview`: serve the production build

## Stack
- Vite 8, React 19.3, TypeScript 7
- Tailwind CSS 4 through `@tailwindcss/vite`; design tokens live in `@theme` in `src/index.css`
- react-router 8, declarative `<Routes>`
- Recharts 3, lucide-react, sonner (toasts)
- Plus Jakarta Sans from `@fontsource`, so the font works offline

## Map
- `src/App.tsx`: every route.
  - Staff app at `/`, client portal at `/client/*`, vendor portal at `/vendor/*`, plus `/login`.
- `src/components/layout/`
  - `AppLayout`: the shell for all three roles.
  - `Sidebar`
  - `PageHeader`: title and date, plus global search (Ctrl/⌘K), notifications and the user menu with the role switch.
  - `nav.ts`: the menu for each role, and `PORTAL`, the ids of the logged-in client and vendor.
  - `role.ts`: `useRole` and `useCurrentUser`. The role is read from the first URL segment (`/client`, `/vendor`), so the staff pages `/clients` and `/vendors` stay staff.
- `src/components/ui/`: the primitives.
  - `Card`, `StatCard`, `Badge`/`Trend`, `Button`/`ButtonLink`, `Avatar`.
  - `Modal`: a native `<dialog>`; `side="right"` turns it into a drawer.
  - `Dropdown`.
  - `misc.tsx`: `ProgressBar`, `IconTile`, `EmptyState`, `SelectPill`, `Tabs`, `MiniStat` (the compact KPI tile for page summary rows), `Stars` (a rating input when given `onChange`), `VegMark`.
  - `form.tsx`: `Field` (label + hint), `inputClass`, `inputSmClass` (compact, caller sets the width), `textareaClass`, `SearchInput`.
  - `tones.ts`: maps a status to a colour. Badges on photos use the `white`, `glass` or `solid` tones.
- `src/components/shared/`: pieces used by staff pages and the portals.
  - `MonthCalendar`: the month grid with kind filters, the selected day's entries and a month summary; `dayExtra` adds controls under the selected day. Used by the staff Calendar and the vendor Calendar.
  - `DesignReviewCard`: a design with its comment thread and the approve / share actions, for `role="staff"` or `"client"`.
  - `QuoteSummary` and `PaymentSchedule`.
  - `Catalog.tsx`: `CatalogGrid` and `CatalogDetail` (the caller passes the footer actions).
  - `Gate`: a pass/fail line for the spec's gates.
  - `Invoice.tsx`: `InvoiceDoc` (the GST tax invoice, also its print layout) and `RecordPaymentModal`.
  - `Rentals.tsx`: `RentalOrderCard`, `ReturnCheckModal`, `NewRentalOrderModal`.
  - `VenueBits.tsx`: `AvailabilityStrip`, `SiteVisitList`, `ScheduleVisitForm`.
  - `Chat.tsx`: `Chat`, the thread list and conversation with attachments and the demo call screen, for any participant (`me` is a staff, client or vendor id). The open thread is in the URL (`?thread=th1`).
- `src/components/charts/`: shared chart pieces (`DarkTooltip`).
- `src/pages/`: one file per module or screen.
  - `event/EventHub.tsx`: banner, 11-step stepper and tabs grouped as Plan / Arrange / Execute (`/events/:id/:tab`). Each tab is its own file in `event/`; `Payments.tsx` exports `PayoutRow`, which Billing reuses.
  - `Vendors`, `Venues`, `Catering`, `Rentals`, `StaffPayroll` and `Billing`: the company-wide resource and finance pages. Drawers and modals open from the URL (`?open=<id>`, `/billing?invoice=<id>`).
  - `Messages`: the inbox for all three roles. Staff (the admin) see every thread; `portalUser` limits it to that client's or vendor's threads.
  - `Reports` and `Settings` (company, Users & roles matrix, event setup, tax and invoices, notification rules, integrations).
  - `client/`: the client portal (Home, Ideas, Designs, Payments with the demo checkout, Guests with WhatsApp messages to one, many or a broadcast segment, with one attachment, Feedback). `useClientPortal` gives the portal event, client, planner, latest quote and chat threads.
  - `vendor/`: the vendor portal (Requests, Calendar with blocked days, Schedule, Payments with bill upload, Profile). `useVendorPortal` gives the vendor and their bookings; Shortlisted bookings stay hidden from vendors. `bookedFunctions` (in `actions.ts`) decides which functions a booking covers.
  - `Login`: the three logins. It sits outside `AppLayout`. `NotFound` links to the home of the role in the URL.
  - `studio/`: the Design Studio's floor-plan editor and AI theme ideas.
- `src/data/`: the seed data.
  - `index.ts` builds `seed` and the `DB` type.
  - `types.ts` holds the entity types, plus the option lists (`EVENT_TYPES`, `STAGES`, `LEAD_STAGES`, `LEAD_SOURCES`, `PAY_MODES`) that the union types derive from.
  - `planning.ts`: lifecycle steps, tasks and the checklist template, designs, mood boards, documents, the catalog, shared ideas and the AI theme pool.
  - `quotes.ts`: versioned quotes; approved totals equal each event's `taxable`.
  - `arrange.ts`: venues, site visits, menus, catering plans, tastings, vendor bookings with payouts, rental orders.
  - `ops.ts`: shifts, leave, attendance marks, payroll runs, logistics, the live run sheet, issues, feedback and `LOGISTICS_TEMPLATE`.
  - `feed.ts` holds notifications and the static report series.
  - `portal.ts`: chat threads (event groups and one-to-one chats across staff, client and vendors) and the portal event's guest list.
- `src/actions.ts`: every domain mutation (leads, tasks, designs, quotes, payments, bookings, venues, catering, rentals, staff, logistics, closure, chat, guests, vendor bills, profile and blocked days, company details), shared by all three roles. Call it as `update((d) => approveQuote(d, id))`. It also holds derived reads used across pages: `eventCosts`, `arrangeTracks`, `attendanceOn`, `payslipFor`, `unreadCount`, `advanceFor` (30% less any booking amount), `bookedFunctions` (the functions a vendor booking covers) and `nextNo` (the next `KE/`, `Q/` or `RO/` number).
  - Portal actions that staff should hear about also call `notify(d, { role: 'staff', … })` in the same `update`.
- `src/store.ts` and `src/DemoProvider.tsx`: the in-memory store, used as `const { db, update } = useDemo()`.
- `src/lib/`
  - `format.ts`: ₹ amounts and dates in the en-IN locale, relative dates, `addHours`, `fileSize`, calendar month grids (`monthGrid`, `dayKey`), `clientLabel`, `plural`.
  - `money.ts`: GST, quote totals, the budget estimate and package tiers, the payment schedule and invoice status.
  - `floorplan.ts`: floor-plan geometry and the auto-arrange rules.
  - `whatsapp.ts`: WhatsApp Business Platform rules (`checkMedia`: attachment types and size limits, `WA_BODY_MAX`).
  - `cn.ts`
- `tests/`: tests for `src/lib` and `src/actions.ts`. `tests/ts-resolve.mjs` lets Node resolve the extensionless imports in `src`.

## Conventions
- **No backend and no fetch.** All data comes from `src/data`.
  - Change data only through `update((draft) => { … })`, using the actions in `src/actions.ts`. It edits a deep copy, and a refresh resets everything.
  - Never call `toast()` or `navigate()` inside `update`; StrictMode runs updaters twice.
  - To navigate to something an action creates, work out its id first (`nextId('ev', db.events)`, or `q-<event>-v<n>` for quotes), then call `update`, then `navigate`.
  - The spec rule lives in `canBook` / `syncStage`: an event leaves Plan only after its quote is approved and the advance is paid. Vendor booking requests wait for it too, and set build waits for `arrangeTracks` (vendors confirmed, rentals confirmed, operations crew on every function).
- **Seed dates are relative to today.** Use `daysFromNow(n, 'HH:MM')` and `hoursAgo(h)` so the demo never goes stale, and compare dates with `daysUntil()`.
- **Format Indian values only through `lib/format`.**
  - `inr()` gives ₹6,12,917, `inrCompact()` gives ₹6.13L / ₹1.25Cr, `fmtDate()` gives 9 Dec 2026.
  - GST comes from `lib/money`. Within the state it is CGST 9% + SGST 9%; across states (`interState`) it is IGST 18%. Event services use SAC 998596. Invoice numbers follow `KE/<FY>/<seq>`, rental orders `RO/<FY>/<seq>`.
  - Vendor amounts are before GST (claimed back as input credit), so costs and profit are compared before GST.
- **Keep `src/lib/*.ts` free of imports.** The tests run those files directly in Node.
- **Don't call `Date` or `Date.now()` directly in a component body** (oxlint `react/purity` flags it). Use the `lib/format` helpers instead.
- **UI rules**
  - Build from the `components/ui` primitives: white `rounded-3xl` cards on the `bg-canvas` page.
  - The brand colour is the `brand-*` indigo scale; status colours come from `tones.ts`.
  - Icons come from lucide-react.
  - `cn()` does not resolve conflicting Tailwind utilities: never override a primitive's size or background through `className`. Use a variant (`inputSmClass`, `textareaClass`) or a tone instead.
  - Print: wrap the screen in `print:hidden` and render the document a second time outside it with `hidden print:block` (QuoteBuilder, Billing invoices, payslips). The sidebar and header are already `no-print`.
- **Option lists come from `data/types.ts`** (`EVENT_TYPES`, `LEAD_SOURCES`…); never retype them in a page.
- **Simulated AI** (auto-arrange, theme ideas, image previews) uses fixed rules or pools with a short delay, and the UI labels it "Demo".
- **Grids need `grid-cols-1`** before any responsive `sm:/xl:grid-cols-N`. Without it, the implicit track lets long nowrap text widen the page on mobile.
- **Wide tables scroll inside `scroll-thin relative overflow-x-auto`.** Keep `relative` when the table holds `sr-only` labels: without it they are positioned against the page and widen it on mobile.
- **Every page renders `<PageHeader title="…" />` first,** except `Login`, which sits outside the app shell.
- **Names are fictional** (the tenant is "Kesariya Events Pvt. Ltd., Jaipur"). No real brand logos. The payment checkout is a labelled demo with no card fields.
- **Mark known demo limits** with a `shortcut: <limit>, <when to upgrade>` comment.

## Workflow
- Work follows the phases in SESSION.md. At the end of each phase:
  1. Run `npm run build && npm run lint && npm test`.
  2. Check the new pages in the browser with the Playwright MCP, at 1440px and 390px wide, with zero console errors. Screenshots go in `.playwright-mcp/`, which git ignores.
  3. Update SESSION.md and this file.
  4. Make one commit on `develop`, ending with the `Co-Authored-By` line.
