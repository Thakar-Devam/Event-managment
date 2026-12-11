# Event Manager: event management software (demo)

A clickable frontend demo of Event Manager, event management software for Indian wedding and event companies. It takes an event from the first enquiry to the final payment and feedback. All data is fictional sample data and nothing is saved: refresh the page for a clean demo.

## Run it

```bash
npm install
npm run dev        # open http://localhost:5173
```

You need Node 22.22 or later. To build a static version, run `npm run build` (output in `dist/`) and serve it with `npm run preview`.

## What's inside
- **Staff app** (`/`): dashboard, calendar, messages, leads, clients, events, catalog, design studio, vendors, venues, catering, rentals, staff and payroll, quotations, billing, reports, settings.
- **Client portal** (`/client`): the couple's view of their wedding, logged in as Meera Iyer.
- **Vendor portal** (`/vendor`): a decor vendor's view, logged in as Gulmohar Decor Studio.
- **Login** (`/login`): the three logins side by side.

Switch roles from the user menu in the top-right corner. Moving between roles keeps your changes; only a page refresh resets them.

## Demo walkthrough (about 15 minutes)

Dates in the sample data are relative to today, so the same story works on any day.

1. **Login** (`/login`). One product, three logins: staff, client and vendor. Pick **Staff**.
2. **Dashboard.** Revenue, active events, new enquiries and pending collections. Note the revenue figure and the bell count; both change later.
3. **Win an enquiry** (Leads & Enquiries). Add an enquiry, open it and click **Mark won**. Event Manager creates the client and the event and opens the event in the Plan stage.
4. **Event Hub** (Events → *Riya & Kunal's Royal Wedding*). The 11-step lifecycle across the top, and tabs grouped as Plan, Arrange and Execute: checklist, designs, client review, quote, vendors, venue, catering, rentals and staff.
5. **Design Studio.** Drag the stage and tables, then **AI auto-arrange** for the guest count and hall size. Under theme ideas, pick a few vibes and press **Suggest themes**. Both are simulated AI, labelled Demo.
6. **Quote** (Quotations → *Meera & Rahul's Beach Wedding*, v2). Line items, discount, IGST for an out-of-state client, versions. It has been sent and is waiting for the client.
7. **Switch to the client portal.** Meera sees her countdown, planner and what needs her:
   - **Quote & payments:** approve quote v2, then pay the advance in the demo checkout (no card details). The advance is 30% less the booking amount she has already paid.
   - **Designs & approvals:** comment on or approve a design. **Guest list:** add a guest or change a reply.
8. **Back to staff.** The bell has new notifications, the event has moved from Plan to Arrange (the booking gate is open), Billing lists the payment and the dashboard revenue has gone up.
9. **Switch to the vendor portal.** Accept the *Reception decor* request for Riya & Kunal. In staff, the event's Vendors tab now shows it as Confirmed. Under **Invoices & payouts**, upload a bill: it appears against the payout in staff Billing. On **Calendar**, pick a free day and block it: staff get a bell notification, and the vendor's drawer in Vendors lists it under *Unavailable days*.
10. **Messages.** WhatsApp-style group and one-to-one chats across staff, client and vendors. Send a message as Meera and it shows in the staff inbox. Try the voice or video call (a demo call screen).
11. **Event day** (Events → *Ishita & Dev's Desert Wedding* → Run sheet). This event is live today: the run sheet follows the clock and has an issue log.
12. **Closure** (Events → *Aditi & Siddharth's Palace Wedding* → Closure). Return check and damage charges, feedback, vendor ratings and **Save to catalog**.
13. **Reports and Settings.** Pipeline, lead sources, profit per event, estimate against contract, vendor and staff reports. In Settings, the Users & roles matrix shows who can see and do what.
14. **Refresh the page.** Every change is gone and the demo is ready for the next audience.

The development plan and progress are in [SESSION.md](SESSION.md).
