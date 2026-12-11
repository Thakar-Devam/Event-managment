# Event Manager demo: development session log

**Goal:** a frontend-only demo, focused on India, of the event management software described in the spec, for presentations. It covers all 21 modules plus the client and vendor portals, uses dummy data, and is clickable. Changes reset on refresh.

**Mode:** an unattended overnight run. All 4 phases run back-to-back, with one commit per phase on the `develop` branch.

**Status:** all 6 phases are done. For further work, add a phase below, then follow the phase-end routine in [CLAUDE.md](CLAUDE.md#workflow).

## Decisions confirmed with the user (9 Dec 2026)
| Topic | Choice |
|---|---|
| Scope | All 21 modules, with the client and vendor portals reached through a role switch |
| Interactivity | Clickable; changes live in memory and reset on refresh |
| Photos | About 14 free-licence stock photos, saved locally |
| Product name | Event Manager. The tenant is the fictional Kesariya Events Pvt. Ltd., Jaipur |
| Stack | Vite 8, React 19, TypeScript 7, Tailwind 4, react-router 8, Recharts 3, lucide, sonner |

## Decisions made overnight (please review)
1. **Linter:** Oxlint (the create-vite 9 default) instead of ESLint.
2. **Today's live event is a wedding,** *Ishita & Dev, Jaisalmer*, which drives the live run sheet. The plan said the Nimbus offsite; I switched because the spec puts weddings first. Nimbus stays as an upcoming corporate event.
3. **Portal users.**
   - The client portal user is **Meera Iyer** (Goa wedding, Plan stage, quote v2 waiting for approval and an advance to pay). This lets the demo show the spec rule *"nothing is booked before the quote is signed and the advance paid"*.
   - The vendor portal user is **Gulmohar Decor Studio**.
4. **Dashboard figures.**
   - *Total Revenue* covers the last 12 months, which stays stable with relative dates. It is a static history figure plus the payments in the store, so a payment made during the demo moves the KPI.
   - The two-series bar chart from the reference became *Sales Pipeline: Quoted vs Won* (₹).
5. **Bundle size:** the production build is one bundle of about 1.1 MB (Recharts is most of it). I raised the warning limit to 1.5 MB instead of code-splitting.
6. **Photos:** 21 Pexels photos instead of about 14, so every catalog item and design has its own picture. Sources are in `public/images/CREDITS.md`.
7. **Tests without a framework:** a 10-line resolve hook (`tests/ts-resolve.mjs`) lets Node run the `src` files, so actions are tested too.
8. **Estimate tiers** are ₹6,000 / ₹14,000 / ₹25,000 per guest (Classic / Premium / Luxury). They match the seed events; Indian destination weddings run ₹20–30k per guest.
9. **Design Studio.** Floor plans live in page state; "Save to event" adds a document to the event. The AI features (auto-arrange, theme ideas, image previews) are fixed rules and a curated pool with short delays, labelled "Demo".
10. **Catalog actions.** "Use as template" copies the past event's theme onto a planning event and adds a shortlist task for each vendor it used. "Share with client" records an idea that the client portal will show in Phase 4.
11. **Leads that are won keep a link to their event** (`Lead.eventId`), so the lead drawer can open it. A won lead can't be dragged back out of Won.
12. **Calendar** shows functions, open milestones and the due dates of unpaid invoices.
13. **Vendor prices are before GST.** Vendors' GST comes back as input credit, so the event P&L compares the contract value before GST with costs before GST.
14. **The event P&L counts committed costs:** venue rate × days, confirmed vendor bookings, rental orders once the supplier confirms (plus damage charges), and staff at monthly salary ÷ 26 per event day. Until an event is Completed its figures are labelled "Projected".
15. **One caterer per event.** The caterer's booking amount follows plates × the menu's per-plate rate, so a headcount change moves the vendor cost. Choosing the first menu shortlists the caterer. The final headcount is due 3 days before the first function and locks the plate counts; every change before that is logged.
16. **Set-build gate.** The spec starts set build only once vendors, rentals and staff are arranged (`arrangeTracks`). Logistics "Set-up" items stay locked until every live booking is confirmed, every rental order is at least confirmed, and someone from Operations is on every function. Events already in Execute or Completed are not gated.
17. **Attendance is derived,** in this order: a manual correction, then approved leave, then event duty from shifts, then Sunday as the weekly off, else Present. Clicking a day cycles through corrections.
18. **Payroll** splits salary into Basic 50%, HRA 25% and Special 25%, adds ₹1,000 per event day, and deducts loss of pay for absences (a half day counts ½). There is no PF, ESI or TDS, as the spec leaves statutory payroll out. The page runs last month's payroll.
19. **Vendor payouts** are a 40% advance on booking and the balance after the event, each with a NEFT reference. Rental orders are numbered `RO/<FY>/<seq>`.
20. **Billing's "Received in FY"** counts payments dated in the current Indian financial year (April–March). The Dashboard's revenue KPI keeps its 12-month window.
21. **Chat model.** A thread is an event group or a one-to-one chat, and its members can be staff, the client or vendors. Unread counts come from each member's last-read time. The admin (Ananya) sees every thread and joins one by posting in it; the client and the vendor see only the threads they are in.
22. **The client pays the advance only after approving the quote.** Until then the portal shows the advance invoice as locked ("Approve the quote first"), which is the spec's booking gate seen from the client's side.
23. **A booking amount counts towards the 30% advance.** The seed billed Meera's ₹1.77L booking amount on top of a full 30% advance, so the instalments would have added up to more than the contract. The advance is now 30% less any booking amount, titled "Advance (30%, less booking amount)" (`advanceFor`, with a test).
24. **Portal actions notify staff** through the bell: quote approval, change requests, payments, design comments and approvals, saved ideas, guest-list shares, feedback, booking replies, vendor bills and profile changes.
25. **Guest list is demo-sized:** 25 households, about 57 people, of the 180 guests on the event.
26. **Files keep their name only.** A vendor's bill and a chat attachment store the file name, not the file; staff Billing shows "Bill received: <file>" against the payout.
27. **Login has no password.** It shows the three logins as cards; the user menu's "Sign out" leads there.
28. **Vendor load-in is 4 hours before each function** on the vendor's schedule.
29. **The client's journey** reuses the 11 lifecycle steps, with plain names.
30. **Settings.** Company details save to the store (the state code comes from the GSTIN, and the GSTIN must contain the PAN). The roles matrix, notification rules and integrations live in page state, gate nothing and reset when you leave Settings (marked with a `shortcut:` comment).
31. **Reports.** Win rate is won ÷ (won + lost). Staff cost is last month's payroll. Upcoming events' margins count only the costs booked so far and are labelled that way, because one event shows 78% before its vendors are booked.
32. **Vendor calendar** (confirmed with the user, 10 Dec 2026). A separate *Calendar* menu item in the vendor portal, next to Schedule. It shows confirmed functions (with load-in), pending requests as *Tentative*, payouts received and blocked days.
    - The vendor can block a future free day, giving a reason. Staff get a bell notification and see upcoming blocked days in the vendor's drawer on Vendors. Blocking is informational: it doesn't stop staff from shortlisting or requesting the vendor.
    - A booking covers the functions its service names ("Sangeet decor" → Sangeet), else all of them ("Decor, all functions") (`bookedFunctions`). The vendor Schedule uses the same rule. The Requests page still lists every function of the event for context.
    - The staff Calendar's month grid moved into `components/shared/MonthCalendar` so both calendars share it.
33. **WhatsApp from the guest list** (asked by the user, 10 Dec 2026). The client messages one guest (the row's WhatsApp button) or many (tick rows, or the header box for everyone shown). One composer serves both: Invitation, RSVP reminder, Travel & stay or Custom, with `{name}` filled in per guest and a preview. "Remind N awaiting" opens it with the reminder. Sending is simulated: it marks each guest "WhatsApp sent <time>" (`Guest.messaged`, `messageGuests`) and doesn't notify staff. There is no `wa.me` link, because the seed phone numbers could belong to real people.
34. **WhatsApp broadcast and attachments** (asked by the user, 10 Dec 2026), checked against Meta's WhatsApp Business Platform docs:
    - **Possible, built:** *Broadcast* sends to a segment (everyone, a side, a reply status, staying at the venue, or a group). Each message carries one attachment: the event card (cover photo, couple, dates, venue and each guest's name, labelled Demo), or an uploaded video (MP4/3GP, 16 MB), image (JPG/PNG/WebP, 5 MB) or document (PDF/Office/TXT, 100 MB). `lib/whatsapp.ts` (`checkMedia`) enforces these; a `.mov` gets "export it as MP4". The body is capped at 1,024 characters. The preview plays the chosen file from memory, and only its name is kept (decision 26).
    - **Real-world rules, shown as notes:** messages go out from the company's WhatsApp Business number, not the couple's own WhatsApp. Edited or Custom wording needs Meta's template review (up to 24 hours) before it can go to guests who haven't written in the last 24 hours; the demo sends at once and says so.
    - **Not possible, so not built:** more than one attachment per message (send a second message instead); videos over 16 MB, or `.mov` (send a link instead); broadcasting from the couple's personal WhatsApp, where lists cap at 256 and only reach people who saved the number; checking a video's codec (H.264 + AAC) in the browser.
    - **Needed before going live (not in the demo):** guests' opt-in to messages from the company, and the account's messaging limit (new accounts start at 250 people a day, enough for one wedding).

## Phases

### Phase 1: Foundation, design system & Dashboard ✅
- [x] Git repo on `develop`; Vite react-ts scaffold and dependencies
- [x] Tailwind 4 theme tokens sampled from the reference, Plus Jakarta Sans, and the Event Manager favicon and logo
- [x] `lib/format` (₹ lakh/crore, en-IN dates, relative dates, FY) and `lib/money` (GST split, quote totals, auto-estimate, 30/50/20 schedule, invoice status), with 6 tests
- [x] Seed data: company, 14 staff, 12 clients, 12 events, 18 leads, 25 invoices with payments, 24 vendors, notifications for each role, report series
- [x] In-memory store (`useDemo`, which resets on refresh)
- [x] UI kit; `AppLayout` and `Sidebar` for all 3 roles (mobile drawer included); `PageHeader` with global search (Ctrl/⌘K), notifications and the role switch
- [x] Dashboard modelled on the reference: 4 KPI cards (one highlighted), pipeline bar chart with a dark tooltip, radial "events by type", "events by city" bubbles, upcoming events, recent payments
- [x] Checked at 1440px and 390px, with zero console errors
- Placeholder (`ComingSoon`) routes exist for every other module.

### Phase 2: Win & Plan (modules 1–7, plus Calendar) ✅
- [x] Leads & Enquiries: Kanban with drag-and-drop, list view, filters, add-enquiry form, follow-up drawer (`/leads?open=ld1`), "Mark won", which creates a client and an event
- [x] Clients: list and profile (`/clients/:id`) with events, invoices and documents
- [x] Events list with stage tabs, plus the Event Hub `/events/:id/:tab`: banner, 11-step lifecycle stepper with the booking gate, tabs grouped into Plan, Arrange and Execute
- [x] Plan tabs: Overview (functions, next tasks, documents with upload, money, client, team), Planning (checklist, template, add task, milestones), Design, Client review (threads, share new version, approve), Budget & quote (estimate vs quote chart and table, versions, schedule)
- [x] Stock photos in `public/images` with `CREDITS.md`
- [x] Event Catalog (filters, detail modal, "Use as template", "Share with client")
- [x] Design Studio (SVG floor plan with dragging, keyboard nudging, AI auto-arrange, theme ideas with image previews, mood board)
- [x] Quotations list and quote builder (`/quotations/:id`): editable lines, versions, discount, CGST/SGST or IGST, auto-estimate, Send / Approve / New version, print layout
- [x] Calendar month view with filters, selected-day panel and dots on mobile
- [x] Checked at 1440px and 390px: no horizontal overflow, zero console errors

### Phase 3: Arrange & Execute (modules 8–17) ✅
- [x] Vendors: directory with filters, profile drawer (`/vendors?open=vd1`), add vendor, shortlist for an event
- [x] Event Vendors tab: bookings by category, side-by-side comparison, booking requests locked until the quote is approved and the advance paid, confirm or decline
- [x] Venues: list with filters, availability strip, site visits, venue drawer. Event Venue tab: capacity fit, areas per function, rules, alternatives to hold
- [x] Catering: headcount by event, tastings, menu library. Event Catering tab: menu per function, plate counts with a change log, final headcount, tastings
- [x] Rentals: orders by status, new order, delivery, and a return check with damage charges. Event Rentals tab
- [x] Staff, Attendance & Payroll: team, 14-day attendance grid with corrections, event shifts, leave approvals with clash warnings, payroll run with printable payslips. Event Staff tab: who works which function, with clash warnings
- [x] Execute tabs: Logistics (set-build gate, template), Run Sheet (live now/next from the clock, issue log, contacts), Payments (30/50/20 schedule, raise invoice, record payment, vendor payouts, event P&L), Closure (checklist, return check, feedback, vendor ratings, handover, save to catalog)
- [x] Billing & Payments: invoices with status filter and search, GST invoice view (`/billing?invoice=in8`) with print, payments received, vendor payouts, profit by event
- [x] 9 new tests (booking gate, set-build tracks, headcount, damage, attendance, payslip, save to catalog, invoice series, amount in words), 24 in all
- [x] Checked at 1440px and 390px across 63 routes and tabs: no horizontal overflow, zero console errors

### Phase 4: Portals, Communication, Reports, Settings & polish (modules 18–21 and supporting modules) ✅
- [x] Login with three role cards (`/login`)
- [x] Client portal: home with countdown and "needs you", ideas picked by the planner, designs and approvals, quote approval and the demo checkout, invoices with print, guest list, messages, feedback
- [x] Vendor portal: booking requests (accept or decline), schedule with load-in times and venue rules, invoices and payouts with bill upload, messages, profile
- [x] Messages for all three roles: WhatsApp-style threads, event groups, attachments (name only), unread counts, demo voice and video call screen
- [x] Reports: pipeline, lead sources, profit per event, estimate vs contract, vendor performance, staff attendance and cost
- [x] Settings: company, Users & roles matrix, event setup, tax and invoices, notification rules, integrations
- [x] `ComingSoon` removed; unknown portal paths show the 404 with the right home link
- [x] README demo walkthrough
- [x] 5 new tests (chat, guests, vendor bill, booking amount), 29 in all
- [x] Checked at 1440px and 390px across 48 page loads: no horizontal overflow, zero console errors. Clicked through the full flow: new lead won → client approves and pays → staff bell, Billing, Dashboard and stage update → vendor accepts → chat across roles → refresh resets

### Phase 5: Vendor calendar ✅
- [x] `MonthCalendar` shared component, extracted from the staff Calendar
- [x] Vendor Calendar (`/vendor/calendar`): confirmed, tentative, payouts and blocked days, with block and unblock on the selected day
- [x] `Vendor.blocked` with 2 seeded days for Gulmohar; `blockVendorDay` and `unblockVendorDay` notify staff
- [x] Vendors drawer lists upcoming unavailable days
- [x] `bookedFunctions` keeps two bookings on one wedding from showing every function twice; the vendor Schedule uses it too
- [x] 2 new tests, 31 in all
- [x] Checked at 1440px and 390px: no horizontal overflow, zero console errors. Clicked through block → staff bell → vendor drawer

### Phase 6: WhatsApp from the client's guest list (with broadcast and attachments) ✅
- [x] Row selection with select-all for the guests shown, a selection bar with the people count, and a WhatsApp button on each row
- [x] Composer with 4 templates built from the event's functions and dates, `{name}` merge and a preview
- [x] `Guest.messaged` and `messageGuests`; 1 new test, 32 in all
- [x] Broadcast to a segment, event card, video/photo/document attachment with WhatsApp's limits (`lib/whatsapp.ts`, 1 new test, 33 in all). `fileSize` moved from the event Overview into `lib/format`
- [x] Checked at 1440px and 390px with zero console errors: segment picker, event card, a 17 MB video and a `.mov` rejected, photo and video previews, the review note on edited wording, send with attachment
- [x] Checked at 1440px and 390px: no horizontal overflow, zero console errors. Clicked through single send, bulk send, empty Custom (Send disabled), select all and Remind awaiting

## Open items
- Review decisions 21–31 above.
- `main` doesn't exist yet: create it from `develop` when you're happy (`git branch main develop`).

## Log
- **2026-12-10: Phase 6 done.** Phase 5 is commit `2cdcabf`.
- **2026-12-10: Phase 5 done.** Phase 4 is commit `b8a2f78`. Fixed along the way: the calendar's day panel said "1 items".
- **2026-12-09: Phase 4 done.** Phase 3 is commit `10f7499`. Bugs fixed along the way:
  - On a 390px screen the guest list was 363px too wide. The screen-reader labels inside the scrolling table were positioned against the page, not the scroller; the scroller is now `relative`.
  - No modal had an accessible name, so screen readers announced a bare "dialog". `Modal` now labels the dialog with its title.
  - The booking amount was billed on top of a full 30% advance (decision 23), and the staff schedule showed the schedule's figure instead of the real invoice's amount and title.
  - Event names on the report charts wrapped onto two lines, and the last axis label was clipped.
- **2026-12-09: Phase 3 done.** Phase 2 is commit `abf3759`. Bugs fixed along the way:
  - The role came from `pathname.startsWith('/client')`, so the staff pages `/clients` and `/vendors` showed the portal user in the header and hid search. The role now comes from the whole first path segment.
  - `cn()` doesn't resolve conflicting Tailwind utilities, so `h-9`/`w-24` overrides on `inputClass` were silently ignored. Added `inputSmClass` and `textareaClass` and moved every caller to them.
  - Site visits listed the latest first where the page promised "upcoming first". Open visits now come soonest first, then finished ones newest first.
  - Avatar stacks overlapped enough to hide the second initial.
- **2026-12-09: Phase 2 done.** Phase 1 is commit `b3e1262`. Bugs fixed along the way:
  - In the lifecycle stepper, each step's connector line painted over the right half of the previous step's number (8 looked like "ɛ"). The circles now sit above the lines.
  - Badges laid over photos mixed their grey tone with custom colours; they now use dedicated tones.
  - Approving a newer quote version left the older approved version approved as well; every other version is now superseded (covered by a test).
- **2026-12-09: Phase 1 done.** Bugs fixed along the way:
  - In the latest Chromium, `window.scrollTo()` returns a Promise, which broke a `useEffect` that returned it implicitly.
  - On mobile, an implicit grid track let long nowrap text widen the page; fixed with `grid-cols-1`.
  - At 900px tall the sidebar menu was hidden behind the portal card; the card now scrolls with the menu.
