# Event Management Software: Flow and Modules (v1)

Dec 8, 2026 · @Menicore

## Purpose and assumptions

One software runs every event the company delivers, from the first client enquiry to final payment and feedback. It covers corporate events, weddings, birthdays, conferences and similar events in a single system.

Assumptions in this first version (to confirm):

- **Weddings first.** Corporate and other event types follow later on the same system.
- **Three kinds of users, each with their own login:** internal staff (admin, sales, planners, procurement, operations, accounts), clients, and vendors.
- **Sold as full software to one company**, hosted in the cloud, with a separate instance for each buying company.
- **One company, one branch, many events at once.** Each event is a project with its own budget, timeline, vendors, staff and materials.
- **Vendors are external partners** (DJ, caterer, lighting, decorator, venue, photographer, transport). The company books and pays them.
- **Materials are rented per event**, not kept as company stock.
- **Staff are permanent employees**, with attendance and payroll inside the software.
- **Communication happens inside the app**: chat, voice and video calls between staff, clients and vendors.
- **Web app only for now**, fully responsive so it works on phones.

## Top-level flow

An event is won and planned first, then vendors, materials and staff are arranged in parallel, and finally the event is built, run and closed.

&#91;embedded content: end-to-end event flow · 3 phases, 11 steps\]

Nothing is booked before the client signs the quote and pays the advance; set build starts only once all three arrangement tracks are confirmed.

## Modules

The system has 21 core modules: 18 follow the event, 2 are portals for clients and vendors, and 1 is in-app communication. Five supporting modules are used at every stage.

| # | Module | Short description |
| --- | --- | --- |
| 1 | Lead and Enquiry | Capture enquiries from calls, website, social media and referrals; track follow-ups until confirmed or lost. |
| 2 | Client Onboarding (CRM) | Client profile, wedding date, guest count, budget, preferences and family contacts; signed contract and advance. |
| 3 | Event Planning | Create the event project: timeline, checklist, sub-events (e.g. Haldi, Mehendi, Sangeet, Reception), milestones and owners. |
| 4 | Event Catalog (Past Events) | Library of past events with photos, designs, layouts, vendors used and actual cost; shown to clients as options and reused as templates for new events. |
| 5 | Event Design and Options | Drawing tool for stage and floor layout, theme, decor, mood board; AI suggests themes and decor, generates design images and auto-arranges the floor layout from guest count and venue size. Planner prepares design options for the client. |
| 6 | Client Review and Change Requests | Client views the options, picks one and suggests changes; planner revises and re-shares; every version is kept until final approval. |
| 7 | Budget Estimation and Quotation | Auto-generates a budget estimate from guest count, chosen option and past-event costs; turns it into an itemised quote with versions, discounts and approvals; tracks budget vs actual. |
| 8 | Vendor Management | Vendor directory by category (DJ, catering, lighting, decor, venue, photo, transport) with rates, ratings and documents. |
| 9 | Vendor Booking | Shortlist, compare and book vendors per event; contracts, advance payments and confirmation status. |
| 10 | Venue Management | Venue options, availability, capacity, site visits, booking and venue rules. |
| 11 | Catering Management | Menu selection, tasting, per-plate pricing, guest count changes and final headcount. |
| 12 | Rental and Procurement | Rent props, decor, furniture and lights per event; rental orders to suppliers through the Vendor Portal, delivery, return and damage charges. |
| 13 | Staff, Attendance and Payroll | Employee records, shift assignment per event, attendance, leave, salary and payslips (no PF, ESI or TDS for now). |
| 14 | Set Build and Logistics | Load-out list, transport, set-up and tear-down schedule, on-site task checklist. |
| 15 | Event Day Operations | Run sheet (minute-by-minute schedule), live task status, issue log, and coordination of DJ, lighting and catering. |
| 16 | Billing and Payments | Client invoices, online payment via Razorpay, payment schedule, vendor bills and payouts, GST/taxes, profit per event. |
| 17 | Post-Event Closure | Rental return check, damage report, client feedback, vendor rating, photo and video handover; the finished event is saved to the Event Catalog. |
| 18 | Client Portal | Client login to browse catalog options, review designs and budgets, request changes, approve quotes, pay invoices, share guest list, give feedback. |
| 19 | Vendor Portal | Login for vendors and rental suppliers to accept bookings, see event schedule and requirements, upload invoices, track payments. |
| 20 | Communication (Chat and Calls) | WhatsApp-style chat, group chat per event, file and photo sharing, voice and video calls between staff, clients and vendors; built on a ready-made chat and video service. |
| 21 | Reports and Dashboard | Events pipeline, revenue, profit per event, estimate vs actual, vendor performance, staff attendance and cost. |

Supporting every stage: **User and Role Management** (who can see and do what), **Document Management** (contracts, designs, invoices), **Notifications** (SMS, WhatsApp, email reminders), **Calendar** (company-wide view of events, staff and vendor bookings), and **Settings** (event types, categories, tax, templates).

## Recommended first release

Recommendation: build these 5 modules first, plus User and Role Management as the base for all logins. Together they take one event from enquiry to final payment.

1. **Lead and Enquiry + Client Onboarding (CRM)**: every event starts here.
2. **Event Planning**: the event project that every other module hangs on.
3. **Budget Estimation and Quotation: auto-estimates the budget and turns it** into a signed, priced event.
4. **Vendor Management and Booking**: the core of what the company coordinates.
5. **Billing and Payments**: client advances, invoices and vendor payouts, so money is tracked from day one.

Next release: Event Catalog, Client Review and Change Requests, Client and Vendor Portals, Communication (Chat and Calls), Rental and Procurement, Staff, Attendance and Payroll. Later: Event Design tools, Event Day Operations (mobile), Reports.

## Open questions

First-round questions are answered and reflected in the sections above:

- [x] Which event types matter most at launch: weddings, corporate, or both? Do weddings need multi-day sub-events?
- [x] Do you own inventory (decor, props, furniture, lights), or do you rent or buy everything per event?
- [x] Are crew mostly permanent employees or freelancers paid per event? Do you need attendance and payroll?
- [x] Should the Event Design module hold only images and notes, or a drawing tool for stage and floor layout?
- [x] Which payment, tax and messaging tools do you use today (e.g. Razorpay, Tally, GST invoicing, WhatsApp)?
- [x] Do you need multiple branches or cities, and more than one currency or language?
- [x] Web only, or also a mobile app for on-site staff on event day?
- [x] Should the software be hosted in the cloud for the buying company, or installed on their own server?

Second-round questions, also answered and reflected above:

- [x] AI help in Event Design: should it suggest themes and decor ideas, generate design images, auto-arrange the floor layout from guest count and venue size, or all three?
- [x] Chat and video calls: is it fine to build on a ready-made chat and video service rather than from scratch? (Recommended: faster and more reliable.)
- [x] Which payment, accounting and tax tools should it connect to (e.g. Razorpay, Tally, GST e-invoicing)?
- [x] Payroll: salary and payslips only, or also PF, ESI and TDS deductions?
- [x] Rentals: do you rent from a fixed set of suppliers, and should those suppliers also use the Vendor Portal?
