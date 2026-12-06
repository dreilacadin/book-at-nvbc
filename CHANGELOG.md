# Changelog

All notable changes to NVBC Courts are listed here, newest first. Changes that
haven't been released (committed and deployed) yet are under **Unreleased**;
when they go out, that heading can become the release date (for example
`## 2026-09-30`).

This file is also shown to the public at **/changelog** ("Changelog" in the site
header), so write entries in plain language for players. Each change is grouped
as **Added**, **Changed**, **Fixed** or **Removed** (shown on the page as New,
Improved, Fixed and Removed), and can start with a tag:

- no tag — for everyone (players, members, coaches)
- `**Staff:**` — for NVBC staff; shown on the page in a collapsed "For NVBC
  staff" section
- `**Database:**` — a database change (applied automatically on the next deploy,
  or with `npm run db:setup` locally); not shown on the page
- `**Internal:**` — anything else only developers care about; not shown on the
  page

Earlier changes (before this file existed) are in the git history.

## [Unreleased]

### Added

- A shared booking link now shows the coaching session asked for on the
  booking: the coach (with their photo), and whether they've been asked,
  accepted, declined or the session was cancelled.
- **Staff:** Tap the booking code on a booking card to copy it.
- **Staff:** Under each message staff send in a booking's Messages, **📱 Text
  it** opens it as an SMS to the customer's mobile number, with a link back to
  their booking. It only shows when the booking's contact is a mobile number.

- **Staff:** Print racket tags on a **Clabel 221B** label printer (or another
  2-inch label printer), with bigger labels: 40 × 30 mm unless you change it,
  up to 50 mm wide. The QR code is on the left; beside it, the tag number lines
  up with its top, RUSH / PAID with its bottom, and the name sits in between.
  **Print size** (90% unless you change it) makes the print smaller if the
  printer cuts off the edges. Under Stringing → **🏷 Label printer**, choose the printer:
  - **Clabel 221B over Bluetooth**, from the desk phone like the P12 (Chrome on
    Android, or Chrome or Edge on a computer). If a test label doesn't print,
    switch **Printer language** between TSPL and ESC/POS; **Printer details**
    shows what the printer reported.
  - **On this computer (USB)**, through the printer's driver: 🖨 Print tags
    opens the labels, one per label, and the print dialog (choose the printer,
    margins None, scale 100%). Works in any browser.
- **Staff:** Labels for a racket that **isn't paid yet** have tick boxes,
  ☐ RUSH ☐ PAID, to tick by hand when it's paid (RUSH is already ticked for a
  rush job). Paid rackets still show RUSH and PAID marked.
- **Staff:** Choose **how many labels** to print for each racket every time
  you press 🖨 Print tags (or Receive & print), from 1 to 10: for example one
  for the racket and one for its bag or cover. It starts at the number you
  chose last. Works on the P12, the Clabel and printers on USB.
- **Keep your racket's page handy.** The page that shows your racket's
  progress has a **Share link** and **Copy link** button, and **Add to Home
  Screen**. Adding it to your Home Screen opens your racket's page in one tap,
  like an app (on a computer, bookmark it).
- **Staff:** **📲 Send link** on a stringing check-in shows the customer's
  page as a QR code to scan at the desk, with **Share…** (Messenger, Viber,
  SMS), **Copy link**, **Copy text message** and **Open in Messages**. Handy
  for walk-ins you checked in, or customers who lost their page.
- **Shared booking links** show a **QR code**. Show it at the front desk so staff
  can find the booking, or let your friends scan it to open the page.
- If you made the booking, its shared link now has **✎ Manage booking**, so
  you can change, pay for or cancel it from there. It works on the phone you
  booked with. On another phone, type your booking code under **Did you make
  this booking?**. Everyone else still only sees when and where.
- **Staff:** The booking scanner (Bookings) also reads the QR code on a shared
  booking link.
- **Staff:** Print racket tags on a **Marklife P12** label printer straight from
  the staff page, over Bluetooth (Chrome on Android, or Chrome or Edge on a
  computer). Set it up under Stringing → **🏷 Label printer**: connect, choose
  the label type, size (30 × 12 mm unless you change it) and darkness, move
  the print if it's a little off-centre, print a test label, and turn on **Print
  racket tags on the label printer** for that phone. 🖨 Print tags then prints
  a label for each racket (QR code, tag number, name, RUSH / PAID) instead of
  the A4 page. With **Print tags with QR codes** on, receiving a racket prints
  its tag too. Tells you if the printer runs out of labels or its cover is
  open.
- **Internal:** `/t/<tag>` forwards to `/admin?tag=<tag>`: the short link in
  label QR codes, so they still scan on 12 mm labels. The tag scanner reads it
  too.
- **Staff:** Change the stringing **turnaround** from the top of the Stringing
  queue when it gets busy (or quiet). It shows how many rackets are in the
  queue. Set the Standard and Rush days, or use **+ 1 day** / **− 1 day** to
  move them all at once. Staff and Scholars can change it too (it used to be
  owner and managers only, under Strings & stock), and it shows who changed it
  last. New check-ins use it at once; rackets already checked in keep their
  collection date.
- Password boxes have a **Show / Hide** button (the eye), so you can check
  what you typed: staff and coach logins, coach sign-up and password resets.
- **Staff:** **Registration links** for new staff, Scholars and Stringers
  (Staff → Registration links, owner and managers). Choose who a link is for
  and how long it works (1, 7 or 30 days, or until you turn it off), copy it
  and send it. People fill in their first and last name, birthday, mobile,
  email, username and password, and choose their role: Staff, Scholar or
  Stringer (a Scholar can also tick **I also string rackets**). Their account
  waits for approval under **Staff → Team**, with a notification to the owner
  and managers. Turn a link off any time; it stops working at once.
- **Staff:** **Scholar** accounts: day-to-day access like Staff, but only the
  **Bookings**, **Members** and **Stringing** tabs (the server refuses the
  rest), and only those notifications. A Scholar who also strings rackets can
  start and finish stringing; the others do the desk side (check-ins,
  receiving, payments and pickups). Scholars and Stringers change their own
  password from the **Password** button at the top.
- **Staff:** Staff accounts keep a first and last name, birthday, mobile and
  email (added under **Manage**; filled in by the person when they sign up with
  a link).
- **Database:** the `scholar` staff role and `is_stringer` (a Scholar who
  strings); staff details (`first_name`, `last_name`, `birthdate`, `mobile`,
  `email`); sign-ups waiting for approval (`pending`, `invite_id`,
  `approved_by`, `approved_at`); the `staff_invites` table; the
  `staff_signup` notification kind.
- **Internal:** A GitHub Action (`.github/workflows/neon-cleanup.yml`) deletes
  a pull request's Neon preview database branch when the PR is merged or
  closed. Needs the `NEON_PROJECT_ID` variable and `NEON_API_KEY` secret.
- **Racket stringing.** Check in your racket for stringing by scanning the QR
  code at the front desk, or from **Stringing** at the top of every page.
  Choose your racket, the string (buy one from NVBC or bring your own), the
  tension (24–30 lbs, or a custom setting like 24 × 26), pre-stretch (5–20%,
  optional), Standard or ⚡ Rush, your collection date, and grommets. You can
  add more than one racket, and see the price as you go, laid out like a
  receipt. Pay online (GCash and others) or with cash at the desk. Your
  rackets' page shows each step (received, stringing, ready, picked up) and
  updates by itself while it's open, plus anything the stringer noticed about
  your racket (e.g. a slight crack in the frame). You get a notification or
  email when it's ready, and can rate the stringing service after pickup.
  Your details and last rackets are remembered on your phone for next time.
- **Staff:** **Stringing** tab:
  - **The queue:** rackets to receive, waiting, being strung, ready and picked
    up, with rush and late rackets marked. After **Start** or **Done** it
    follows the racket to the next step, and remembers the step you're on.
  - **Receiving:** one tap. Who received it is whoever is logged in (it can't
    be changed), and you can take payment at the same time. Write the racket's
    number on a blank tag (A4, 18 per page: a big number and Paid / Not yet
    paid / Rush boxes) — everything else is found by searching the number.
    Once you have a label printer, switch on **Print tags with QR codes** to
    print each tag on receiving, with a QR code that opens the racket.
  - **Checking in:** check in walk-ins without data; returning customers fill
    in from their mobile number.
  - **Online payments:** check them, with a warning if a reference or
    screenshot was used before.
  - **SMS:** copy ready-made "ready" and "thank you" texts (also from the
    **💬 SMS** button next to **Picked up**).
  - **Strings & stock:** every staff member can add the strings NVBC sells and
    their stock, counted per colour (sets, one per racket). A string bought at
    check-in comes off that colour's stock and goes back if the racket is
    cancelled. Add a delivery or set the count for all the colours at once,
    with a history of every change. Customers can't choose a string or colour
    that's out of stock.
- **Staff:** **Stringer** accounts (Staff → Access) see only the stringing
  queue: tap **Start** and **Done** (or scan a tag), and add **📝 Remarks**
  about a racket (a crack, a loose grip…) that the desk and the customer see. Owners and managers set
  the labour, rush and grommet prices, turnaround days and QR tags, and get a
  **Stringer report** (rackets each stringer finished, for paying them per
  racket) with customer feedback.
- **Database:** racket stringing: `stringing_strings`, `stringing_stock`
  (sets per string and colour), `stringing_stock_moves`, `stringing_orders`, `stringing_rackets` (with
  `prestretch` and `remarks`), `stringing_events`, `stringing_push_subscriptions`, the
  `stringing_tag_seq` tag numbers, `settings.stringing` (prices and the QR
  tag setting), and the `stringer` staff role. The older step that sets the
  staff roles now allows `stringer` too, so setting up the database again
  doesn't fail once a Stringer account exists.
- **Free On Deck session vouchers.** NVBC can now give vouchers for a free
  **Pickleball Open Play** or **Badminton Queueing** session at NVBC On Deck
  (ondeck.nvbc.app). Show the voucher or its QR code to the On Deck staff when
  you sign up. Scanning it shows the voucher's page here, with how many sessions
  are left. These vouchers are for On Deck sessions only, not court bookings.
- **Staff:** **Free On Deck session** is a new kind under Vouchers → Create:
  choose Pickleball Open Play or Badminton Queueing, and how many sessions it's
  worth. On Deck checks and uses them directly, and each use shows on the
  voucher's page under Used on. If a use is undone at On Deck, the session goes
  back on the voucher.
- **Staff:** **✓ Mark redeemed** on a voucher's page, for one that was used up
  outside the app, for example handed in at the desk. It stops working and shows
  REDEEMED instead of VOID. Any balance left is used up and listed under Used
  on. **↩ Undo redeemed** gives it back. Vouchers has a new **Redeemed** filter.
- **Database:** vouchers: the `ondeck_session` kind and the `redeemed` status.
  voucher_uses: where each use happened (`source`, `sessions`, `ref`, `details`).
- **Internal:** `/api/ondeck/vouchers` lets NVBC On Deck check vouchers,
  redeem sessions and undo redemptions. It needs `ONDECK_API_KEY`; see
  `docs/ondeck-vouchers.md`.
- **Off-peak prices.** At NVBC's quieter times, the Regular price can be lower.
  Off-peak times are marked with a yellow bar on the booking grid, with the price
  above it. A booking that runs past off-peak is charged off-peak for those hours
  and the usual price for the rest, shown line by line before you confirm.
  Member and Coach prices stay the same.
- **Staff:** **Off-peak prices** under Settings: add one or more times of the week
  (days and hours, e.g. Mon–Fri 8 AM–3 PM) and a lower Regular price per sport
  or activity (blank = no off-peak). It covers every court for that sport, and
  holidays too when their weekday is ticked. Off until you turn it on. Online
  time changes stay at the same price, so a booking isn't moved between off-peak
  and peak times. In Edit booking, **Use current price** includes off-peak.
- **Database:** settings: the off-peak times and prices (`off_peak`).
- **Pay cash as a walk-in.** During NVBC's cash hours (for example 1–5 PM), you
  can choose **Cash** and pay at the front desk, like a walk-in: for a booking
  today that starts soon (for example within the hour) and is all within those
  hours. Booking earlier, or for another day? Pay online. Your slot is Reserved:
  pay at least 10 minutes before you start, or it's released for other players.
- **Released bookings tell you why.** If a booking is released because it wasn't
  paid in time, you get a notification (if you turned on updates) and an email
  (if you gave one) saying so, with a link to book again.
- **Staff:** **Cash hours for everyone** under Settings → Payment methods: let
  everyone, not only coaches, pay cash at the desk for same-day bookings within
  the times you set, made up to a set time before the start (1 hour unless you
  change it). Off until you turn it on; needs Cash switched on.
- **Database:** settings: the cash hours (`cash_hours`).
- **Internal:** `/api/cron/reminders` also releases unpaid bookings, so releases
  (and their notices) are on time at quiet times.
- **Share your booking.** **Share this booking**, right after booking and on My
  booking, gives you a link to send to the people playing with you. They see the date, time and court (and
  can add it to their calendar), and it stays up to date if the booking moves.
  It's view-only, so nobody can change, cancel or pay for your booking with it.
- **Staff:** **🔗 Share** on a booking's card gives its view-only link, to send to
  the customer or their group.
- **Database:** bookings: the token for the view-only link (`share_token`).
- **NVBC Scholar applications.** Students in Nueva Vizcaya can apply to be an NVBC
  Scholar at **/scholars**. Under 18? You'll get a link to send your parent or
  guardian so they can give their consent.
- **Staff:** **Scholars tab** (owner and managers only) lists scholar applications
  with their guardian's consent, status and notes.
- **Database:** new table `scholar_applications`.

- **Vouchers.** Got an NVBC voucher? Scan its QR code (or enter the code at
  **/voucher**) to see what it's worth, what's left and its terms, then tap
  **Book a court with this voucher**. You can also enter it under **Have a
  voucher?** when booking, or add it to an unpaid booking on My booking. It's
  taken off the court fee before you pay; if it covers everything, your booking
  is confirmed straight away. Free hours and cash vouchers keep what you don't
  use. If a booking made with a voucher is cancelled (or released for not
  paying), the voucher gets that value back, unless it has expired. Your
  booking shows the voucher's name, what it took off and until when it's
  valid, with a link to the voucher's page.
- **Staff:** **Vouchers** tab: create vouchers (free court hours, ₱ off, % off
  with an optional cap, or a cash voucher), one or up to 100 at a time, each
  with its own code and QR. Set the dates, the sports it's for, who it's issued
  to, how many bookings a discount can be used on, and the terms & conditions
  (good defaults, filled in with the voucher's details). Each voucher has its
  own page: pause, void or reactivate it, change its dates, terms or balance
  (with a reason), see the bookings it was used on and its history, and
  **Print** it — A4, two per page, centred, in the NVBC style, with its terms
  below. Search, filter, scan a voucher's QR, and print several at once.
  **Delete** vouchers made by mistake (one or several); a voucher still on a
  booking is kept — void it instead.
- **Staff:** **🎟 Apply voucher** on an unpaid booking's card (type or scan it),
  and **Remove** to take it off again (the voucher gets its value back). The
  card shows the voucher's name, what it took off and its validity, linked to
  the voucher's page; a booking it fully covers says "Covered by the voucher".
- **Database:** bookings: the payment checks staff ticked (`pay_checks`).
- **Database:** vouchers, what they were used on, and their history; bookings:
  the voucher and what it took off. A trigger gives vouchers back whenever a
  booking is cancelled and takes them again when staff restore it.
- **Need more time to pay?** When paying online, you can now add 15 more
  minutes to the payment timer, once per booking: tap **+ 15 more minutes**
  under the timer, right after booking or on My booking. Close to your start
  time it adds what's left (bookings not paid are still released 10 minutes
  before they start).
- **Coaches: session details on the Clients tab.** Tap a session under a client
  to see its full booking: code, court, amount, payment, attendance and your
  message to the customer, with the same actions as on the Bookings tab.
- **Coaches: jump to a client.** On the Bookings tab, tap a client's name (or the
  customer's name on a coaching session) to open the Clients tab with all of
  that client's bookings.
- **Staff:** **🔔 Send payment reminder** on unpaid bookings, also coaches' own
  bookings (including ones paid after the session). It sends a push
  notification right away to the customer's devices that turned on updates for
  the booking, or the coach's devices, and says how many got it. If no device
  gets it, it's emailed instead (to the email on the booking, or the coach's
  account email). With neither, it says so, so you can call or message them.
  It can be sent once a minute, and each one is noted in the booking's history.
- **Database:** bookings: when staff last sent a payment reminder, and who;
  when the player added more time to pay.
- **Courts shared with another sport can have their own prices.** When you
  book a court shared from another sport (e.g. pickleball on a badminton court),
  the price shown is that court's. A group booking across courts with different
  prices lists each court and its price.
- **Staff:** **Own prices** under Settings → Activities and shared courts: tick
  it under a shared court (or an activity's court) to give it its own prices for
  that sport or activity. Each court can have **Separate weekend prices** of
  its own, even if the sport doesn't; the Member and Coach prices follow that
  sport's settings under Prices. Untick it to use the sport's prices again.
  Customers can only move a booking online to a court with the same price.
- **Database:** Settings: prices per shared court (`court_rates`).
- **Coaches pay after their session.** Bookings coaches make with their own
  coach code are no longer released for not paying first. On the Coaches
  Dashboard they can tap **Yes, I'm coming** or **Can't make it** (which frees the
  court), **I'm here** from 30 minutes before, and once the session ends, **I paid
  at the desk** or **Pay online**. The 1-hour reminder now asks if they're still
  coming, and a "please pay" reminder goes out when the session ends. Coaches'
  bookings made before this change get the new rule too. Reserved times that
  coaches can book are still paid online, right after booking.
- **Clients tab for coaches.** When booking with their coach code, coaches can
  add who the session is with (or add it later on their dashboard). The new
  Clients tab groups their bookings and coaching requests by client, with
  search, sorting, upcoming and past sessions, and unpaid ones. While typing a
  client, their existing clients are suggested (e.g. "Mike Santos" suggests
  "Michael Santos"), so the same person isn't entered twice.
- **Staff:** **Pays after the session** switch per coach in the Coaches tab (on
  by default). It turns off by itself after 3 no-shows in 60 days; turning it
  back on starts the count again. The front desk is told when a coach checks in,
  says they paid cash (to confirm), or still hasn't paid 10 minutes after their
  session (new notification type, on for everyone).
- **Staff:** When a coach taps **I paid at the desk**, their booking says so: the
  day list shows "💵 Coach says paid cash at the desk — confirm", and the booking
  shows who paid how much and when, right above **Payment received — confirm**.
- **Staff:** On a coach's pay-after booking, the "unpaid bookings in the last 90
  days" warning is no longer shown — paying after the session is the rule there.
- **Database:** coaches' pay-after switch; bookings: pay after the session, the
  coach's confirm and check-in times, the pay reminders, when the coach said they
  paid at the desk, and the coach's client.
  When it's added, coaches' unpaid upcoming bookings (made with their own code,
  not on a reserved time) are switched to pay after the session, once.
- **Internal:** reminders are sent every 5 minutes by a scheduled GitHub Actions
  job (`.github/workflows/reminders.yml`) calling `/api/cron/reminders` with
  `CRON_SECRET` (set in Vercel and as a GitHub repository secret).
- **Staff:** **＋ Add member** in the Members tab, to sign someone up at the
  front desk. If the fee is paid (or no charge), they're approved right away
  with a member code, and you get the link to their member page to send them.
  If they haven't paid yet, they're saved as a pending application. Someone who
  is already a member (same name and birthday) can't be added twice.
- **Staff:** **Coaches can pay with**, under Settings → Payment methods: choose
  which payment methods coaches can use when booking at the Coach rate with
  their coach code (for example, GCash only, or cash too). It starts with every
  method ticked, so nothing changes until you edit it. Customers still pay
  online, and reserved times coaches can book are still paid online.
- **Database:** Settings: how coaches may pay (`coach_payment_methods`).
- **Request a coaching session.** When booking, tick **Request a coaching
  session** and choose from the NVBC coaches who are free at that time (with
  their photo and rates; tap a coach to see their credentials, achievements and
  bio). The coach accepts or declines and you're told either way; you pay the
  coach's fee to them directly. You can also ask a coach later — or another
  coach if one declines — from My booking.
- **NVBC coaches.** Coaches sign up with NVBC's coach link: full legal name, a
  nickname (the name shown on bookings, e.g. "Coach Drei"), gender, birthday,
  contact, PHPA ID and ID photo, coaching rates, the days and times they're
  available, a password, and optionally a profile photo (cropped to a square
  after choosing it; it can be added later from the dashboard), credentials &
  achievements and a bio. Once NVBC approves
  them, they log in to the **Coaches Dashboard** (Coach login, at the bottom of
  every page): their upcoming and past bookings with Add to calendar and a
  1-hour reminder for each, coaching requests to accept or decline,
  notifications on their phone, and **My coach profile** with their photo, PHPA
  ID (or a link to add it) and their own **coach code** with a QR code. On their birthday, the
  dashboard wishes them a happy birthday. While an account is inactive, the
  coach card is greyed out and marked "Inactive".
- **Coach codes fill in the coach's details.** Booking at the Coach rate now
  uses the coach's own code, which fills in (and locks) their name and contact.
  Inactive coaches' codes don't work.
- **Staff:** **Coaches tab** (owner and managers): the coach sign-up link (copy,
  or make a new one), approve or decline applications, set coaches **Active /
  Inactive** (inactive: no coach rate, no cash at the desk, not offered to
  customers), give a **new code** (the old one stops working), make a password
  reset link, staff notes, and each coach's bookings and coaching sessions. A
  switch keeps the old shared coach code working until your coaches have their
  own.
- **Staff:** Bookings made with a coach code say whose code it was; **Flag
  misuse** marks one used by someone else (counted on the coach). Coaches are
  told about every booking made with their code, so they can spot misuse too.
  Coaching requests show on the booking card and in the list.
- **Staff:** Restoring a booking that was released automatically also brings back
  its coaching session (accepted again, or waiting for the coach again), and the
  coach is told. If the coach is now busy at that time or inactive, you're told
  why, and **Put coaching back** on the booking card tries again later.
- **Staff:** New notification type "New coach applications" (on for everyone).
- **Staff:** **Search bookings** in the Bookings tab by name, email or phone
  number, across all dates (upcoming first, then the most recent).
- **Coaches can book some reserved times.** When a coach is logged in on their
  device, reserved times marked for coaches show with a dashed border and
  🎓 Coaches, and they can book them at the Coach rate (their coach code is
  filled in), paying online — cash isn't available for these times. Everyone
  else sees them as reserved, as before.
- **Coach code filled in.** While a coach is logged in, choosing the Coach rate
  fills in their coach code.
- **Logged in as a coach?** The booking page shows a bar with the coach's name,
  a link to the Coaches Dashboard and a **Log out** button, so it's clear when
  the coach view is on.
- **Staff:** Reserved times have a **Bookable by coaches** option, when adding
  one and as a switch on each reserved time in the list.
- **Database:** Coaches (legal name, nickname, gender, birthday, credentials,
  bio), their reset links and devices; the coach sign-up key and shared-code
  switch in settings; bookings' coach, coaching request, coach reminders and
  misuse flag; whether coaches can book a reserved time.


### Changed

- **Racket stringing:** a string bought from us now includes the stringing in
  its price (e.g. Yonex Exbolt 68 for ₱870, strung), so there's no separate
  stringing charge on top. The stringing fee is charged only when you bring
  your own string. Rush and grommets are added as before.
- **Database:** New `settings.stringing_labor_included_at` (when NVBC strings
  started including the stringing fee). Added once, with a one-time fix:
  rackets not yet picked up or cancelled that were charged the stringing fee
  on an NVBC string lose that charge, paid or not. Their orders' totals are
  recomputed, and each order's history shows the old and new price.
- **Racket stringing:** your **email** is now needed when you check in a racket
  (your mobile number already was). We use them to send you updates on your
  racket: when we receive it and when it's ready, with the link to follow it.
  You can change your email on your racket's page, but not remove it.
- **Staff:** Checking in a walk-in also needs their email now, and editing a
  customer can't remove it.
- **Staff:** A tidier **Staff** tab: **Team**, **Registration links** and
  **Activity log** are now separate views. Team has a search box (name,
  username, mobile or email), filters by role, sign-ups waiting for approval
  at the top, and one **Manage** button per person (details, role, password,
  disable, delete) instead of a row of buttons.
- **Staff:** Stringing: a picked-up racket shows who released it at the desk
  and when, in the **Picked up** list and on the order ("released by …").
- Tidier links at the top of the page: **Book a court**, **My booking**,
  **Stringing** and **Membership** all fit on a phone (none hidden off the
  edge), and **Changelog** moved to the page footer.
- **Staff:** Tidier dashboard tabs. On a phone they're now a grid of tiles with
  icons, so every tab shows at once (none cut off at the edge). The dashboard
  also remembers which tab you're on, so reloading the page keeps you there
  (the address shows it, e.g. **/admin?tab=stringing**).
- **Staff:** More breathing space in the dashboard and the stringing screens.
- **Staff:** Questions like "Delete this?", "Why are you rejecting this
  payment?" and new passwords now open in the site's own pop-up instead of the
  browser's grey box, with clear buttons (red for deleting and cancelling).
  Typing **DELETE** to delete a member now keeps the Delete button off until
  it's typed.
- **Staff:** A simpler booking card. One **Payment** box shows the court fee,
  any voucher (with Remove), what's left to pay and what was sent, then the
  checks. A reference or screenshot used on another booking is now one of the
  checks. Once every check is ticked, the box says **Everything checks out**
  and **Payment received — confirm** turns green. Warnings (reused reference,
  unpaid bookings in the last 90 days, expired membership) take one line each,
  with details on tap. Progress, the payment status picker and no-show moved
  under **More**.
- **Staff:** Checking payments is quicker. Opening a payment reads its screenshot
  on your device: an amount or reference that matches is ticked for you (and
  says so), and one that seems different is pointed out for you to check. Ticks
  are now saved, so other staff see them, and **✓ Checked — ready to confirm**
  shows on the booking in the day list once all are ticked. If the customer sends
  the payment again or the amount changes, the old ticks no longer count.
- On phones, the court names stay pinned at the top of the booking grid as you
  scroll down, so it's always clear which court you're picking.
- The booking grid is roomier on phones: shorter times ("4PM", "4:30") and court
  names ("Badm. 3"), so up to four courts fit without scrolling sideways. Long
  closures and reserved times now show their full label instead of cutting it
  off, and weekly closures say "Closed on Mondays" instead of "Closed · Closed on
  Mondays".

### Fixed

- **Staff:** Racket stringing notifications were off for staff who had
  already set up notifications; they're now on (turn them off under 🔔 if you
  like).
- **Staff:** Strings & stock: **Edit** on a string looked like it did nothing,
  because its form is below the list. It now scrolls to the form and marks
  the string as "Editing…".
- Coaches who pay after their session were told to pay by a deadline before it
  (or "before the timer runs out"). The booking now says to pay after the
  session, and that the slot is kept for you.
- My booking showed the wrong total for a group booking whose courts have
  different prices; it now adds up each court's price.
- When scrolling the booking grid sideways, the half-hour times (e.g. 5:30 PM)
  no longer show the slots behind them, and "Time" stays in the corner.
- The booking grid loads faster, especially when switching dates: it now asks
  the database for everything at once instead of one question at a time, and no
  longer loads the QR Ph payment code each time.

## 2026-10-08

### Added

- **Part-day closures.** When NVBC is closed for only part of a day, the booking
  page says so (e.g. "Christmas Eve — open 10:00 AM – 5:00 PM only") and just
  those times are unavailable.
- **Staff:** **Times for closed days.** Holidays and weekly rest days can now be
  closed **all day**, **from a time to a time** (e.g. closed 8:00 AM – 3:00 PM
  every Monday), or **open only from–to** (short hours). Bookings, rescheduling,
  the waitlist and Reports all follow the times; a partly closed holiday keeps
  holiday (weekend) prices for its open hours, while weekly rest days keep
  normal prices.
- **Database:** Closure times for holidays and weekly rest days.
- **Closed days show on the booking page.** Days NVBC is closed (weekly rest
  days and holidays) are marked "Closed" in the date strip.
- **Staff:** **Split payments.** On a booking's card, **Split payment…** records
  a payment in parts — e.g. ₱350 cash + ₱100 GCash, with a reference for
  non-cash parts. The parts must add up to what's due (a group's total for group
  bookings). The card, Bookings list and export show the split, and Reports
  count each part under its own payment method.
- **Staff:** **Weekly rest days** in Settings (e.g. closed every Monday): no
  online bookings on those days; you're warned if upcoming bookings already fall
  on them. To open on a rest day for a special occasion, add that date as an
  open holiday.
- **Staff:** Holidays can **repeat every year** (e.g. Christmas Day). A specific
  date always wins over a yearly holiday, which wins over a weekly rest day.
- **Database:** Split-payment parts on bookings, weekly closed days in settings,
  and yearly holidays.
- **Holiday notices.** The booking page shows when a day is a holiday (holiday
  prices — the weekend rates — apply) or when NVBC is closed.
- **Refund updates.** When NVBC sends your refund for a cancelled booking,
  you're told by notification or email (if you turned on updates), with the
  amount and reference.
- **Staff:** **Reports** tab (owner and managers): for any period — revenue
  collected, how full the courts were, bookings kept vs made, refunds, money
  still unpaid, and the share of bookings cancelled by customers or staff,
  released for non-payment, and no-shows. A weekday × hour chart of how busy the
  courts are (with a table view), the busiest and quietest times, usage by day
  of the week, and revenue by sport and by payment method — to help with pricing
  and staffing.
- **Staff:** **Refund tracking.** A paid booking cancelled by the customer at
  least 12 hours ahead, or cancelled by staff, is marked **Refund due**. On its
  card, record **Refunded** (with the reference — the customer is told) or **No
  refund** (with a note); you can also mark a refund due by hand. Group bookings
  are refunded together. Shown as "💸 Refund due" in the Bookings list and as a
  "refunds due" tile in the Overview; every step is in the booking's History.
- **Staff:** **No-shows.** Once a booking has started, **Mark no-show** on its
  card. When the same phone number or email books again, staff see "⚠ 2 no-shows
  and 1 unpaid booking in the last 90 days" (with dates) on the card and in the
  list. Players don't see it.
- **Staff:** **Holidays and closures** in Settings: add dates ahead of time,
  each either open with weekend prices or closed (no online bookings; the
  booking page shows the day as closed). Closing a day that already has bookings
  warns you to contact those players.
- **Database:** Refund status, amount, reference and who recorded it; no-show
  marks; a normalised contact for matching a player's bookings; and the holidays
  table.
- **Waitlist for taken times.** Tap a booked slot and choose **Notify me if it
  opens** (on your phone and/or by email). If any court for that sport frees up
  for the whole time — for example a booking that wasn't paid in time — everyone
  waiting hears at once, and the first to book gets it.
- **Change your booking's time yourself.** On My booking, **Change time** lets
  you move to another free court or time of the same sport, length and price, up
  to 12 hours before the start (once per booking — NVBC can change these
  limits).
- **Add to calendar.** From the booking confirmation and My booking (Google
  Calendar, or Apple / Outlook), and the payment-confirmed and reminder emails
  now include the booking for your calendar, with a reminder 1 hour before.
- **Book several courts at once.** For groups and events: in the booking form,
  tick more courts for the same time — one booking code, one QR and one payment
  for all of them.
- **More activities.** Courts can now be booked for other activities too, like
  Zumba, or pickleball on a badminton court, when NVBC sets them up — they
  appear as tabs on Book a court.
- **Staff:** **Activities and shared courts** in Settings: let a sport use other
  courts, and add activities (name, emoji, which courts) with their own prices.
  A court booked for one activity is taken for all others at that time. Bookings
  show their activity on the card and in the list.
- **Staff:** **Rescheduling rules** in Settings: how many times customers may
  move a booking (or not at all), and up to how many hours before the start.
  Customer moves show in the 🔔 bell ("Bookings rescheduled by customers", on
  for everyone) and in the booking's History.
- **Staff:** **Group bookings** show "👥 Group of N" on each court's row and a
  group note on the card. Confirming or rejecting the payment on any court
  applies to the whole group; the customer cancelling cancels every court. Staff
  can still cancel one court on its own.
- **Database:** Activities and shared courts, rescheduling settings and counts,
  group bookings, each booking's activity, and the waitlist.
- **Your payment screenshot fills in the details for you.** After you upload a
  screenshot of your receipt, your phone reads the reference number and amount
  and fills them in — just check they're right before sending. (The screenshot
  is read on your phone.)
- **Staff:** **Manager and Staff accounts.** Each staff login is now a
  **Manager** (full access, like the owner) or **Staff** (day-to-day work:
  bookings, payments, members, messages, reserved times). Only the owner and
  managers can change settings, prices and payment accounts, set up courts,
  manage staff accounts, delete bookings or members, import members, send bulk
  emails and see the activity log. Existing accounts start as Staff — use **Make
  manager** in the Staff tab.
- **Staff:** The payment checklist shows the amount the player says they paid,
  in red if it differs from the booking.
- **Database:** Staff account roles; a table of recent failed attempts (for the
  limits below); the amount players report paying.
- **Internal:** New dependency `tesseract.js` (reads payment screenshots in the
  browser).
- **Light or dark — your choice.** A new theme button at the top right of every
  page lets you pick **Light**, **Dark** or **Auto** (follow your phone or
  computer's setting). Your choice is remembered on this device.
- **Message NVBC staff about your booking.** On My booking there's now a chat
  with NVBC staff for questions about your booking, payment or anything else.
  Replies appear there (with a "new message" note at the top of your booking),
  and by notification or email if you turned on updates.
- **Staff:** **Chat with customers per booking.** Each booking card has a
  **Messages** section to read and reply (or start a conversation). New customer
  messages show in the 🔔 bell and as push notifications (a new "Messages from
  customers" type, on for everyone — switch it off in ⚙ Settings), and as "💬
  New message" on the booking's row. Customers get a notification for each reply
  and an email for the first of several quick replies. Messages show "Seen" once
  read.
- **Database:** New table for booking messages; staff notification settings gain
  the new "Messages from customers" type.
- **Staff:** **Booking history — who did what, and when.** Every booking card
  has a **History** section listing each change with the time and who made it:
  booked, payment sent, payment confirmed or changed (e.g. "For verification →
  Paid"), rejected (with the note), edited (exactly what changed — court, time,
  name, rate, amount, reference…), progress marked, cancelled, released by the
  system, restored and deleted. Customers' own actions show as "Customer".
- **Staff:** **Activity log.** In the Staff tab, a list of what staff did to
  bookings, newest first, with a filter by staff member. Click a booking code to
  open it. Deleted bookings stay in the log. Bookings made before this show what
  was already recorded (who cancelled, restored or rejected them); earlier
  payment confirmations show as "Unknown staff".
- **Database:** New booking history table, filled in from existing bookings on
  the first run.
- **Get updates about your booking.** Turn on notifications (on your phone or
  computer) or add your email — on the booking confirmation or on My booking —
  and we'll let you know when your payment is confirmed, if there's a problem
  with it, and remind you 1 hour before your time. The booking form also has an
  optional email field. On iPhone/iPad, add NVBC to your Home Screen first to
  get notifications.
- **A second chance if your payment can't be verified.** If staff can't verify
  the payment you sent, your booking stays held: you'll see why, and get 15 more
  minutes to send a correct payment or screenshot.
- **Staff:** **Reject a payment, with a note.** "✕ Reject payment…" on a booking
  waiting for verification, with one-tap reasons (amount doesn't match, not
  received, and so on) or your own note. The customer sees the note on their
  booking page and gets a notification or email. The booking shows "Payment
  rejected — waiting for the customer", and "Rejected earlier" with the note
  once they send a new payment. The card also shows whether the customer turned
  on updates.
- **Database:** Payment status "rejected" with its note, who rejected it and
  when; bookings' optional customer email and reminder time; a table of
  customers' devices with notifications on.
- **Internal:** New optional settings `SITE_URL` (links in customer emails) and
  `CRON_SECRET` (for `/api/cron/reminders`, to send reminders on time when the
  site is quiet).
- **More GCash numbers to pay to.** When paying by GCash you may now see more
  than one NVBC GCash number — send your payment to any one of them.
- **Staff:** **Extra GCash accounts.** In Settings → Payment methods, "+ Add
  another GCash number" adds up to 4 more GCash numbers and account names (handy
  when one account reaches its GCash limit). Players see them all, and the
  payment checklist on a booking accepts any of them.
- **Membership covers badminton — pickleball is coming soon.** The membership
  page and your member card page now say that membership (and member rates)
  currently applies to badminton, and that pickleball membership and perks are
  on the way.
- **Staff:** **Notifications for staff.** A 🔔 bell in the admin panel shows new
  bookings, payment proof sent (needs verifying), bookings cancelled by the
  player or released, and new membership applications — with a pop-up, an
  optional chime, and the unread count in the browser tab title. Click one to
  open that booking straight away. Each staff member chooses which kinds they
  get.
- **Staff:** **Push notifications on phones and computers.** Turn them on per
  device from the bell (⚙ Settings → Turn on notifications) to be notified even
  when the admin panel is closed; tapping a notification opens the booking. On
  iPhone/iPad, add the site to the Home Screen first (iOS 16.4 or later). Push
  notifications show only the booker's first name and last initial, since they
  can appear on a locked screen.
- **Add NVBC to your Home Screen.** On phones, "Add to Home Screen" now gives
  NVBC Courts its own icon and opens it like an app.
- **Database:** New tables for staff notifications, each staff member's
  notification settings, and the devices that turned on push notifications.
- **Database:** Settings can hold extra GCash accounts.
- **Database:** Bookings record when the payment proof was sent, plus a
  normalised reference number and a fingerprint of the screenshot, for spotting
  reuse.
- **Internal:** New settings `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and
  `VAPID_SUBJECT` for push notifications (see .env.example); new dependency
  `web-push`.
- **A "What's new" page.** See what's new and improved at NVBC Courts — it's the
  new **Changelog** link at the top of every page.
- **See when your booking is under way.** On **My booking**, a paid booking now
  shows **In progress** during your court time and **Completed** afterwards.
- **Staff:** **In progress / Completed for bookings.** Paid bookings show In
  progress during their time and Completed after, automatically. Staff can also
  mark a booking In progress or Completed by hand (for example an unpaid walk-in
  who's already playing, or a group that finished early) and switch it back to
  Automatic. Exports have a new Progress column.
- **Staff:** **Undo a release.** A booking released for not being paid in time
  can be restored from its card — as upcoming, In progress or Completed. It
  takes its time slot back (refused, naming the other booker, if someone has
  booked the time since), keeps its payment status, records who restored it, and
  won't be released again.
- **Staff:** **Bookings tab: group by sport and filter.** A Together / By sport
  switch (remembered on each device), and a filter for bookings that need
  payment, have a payment to verify, or are upcoming, in progress or completed.
- **Staff:** New warnings on bookings: "Started — payment not verified" and
  "Ended — not paid".
- **Database:** New booking columns for the progress mark, for keeping restored
  bookings from being released again, and for who restored a booking and when.

### Changed

- **New look in NVBC's colours.** The site now uses NVBC's brand palette — navy,
  gold, white and light blue-grey — with the NVBC logo in the header, on member
  cards, and as the browser and Home Screen icon. Main buttons (like **Book &
  pay**) are a vivid gold with a soft glow, in light and dark themes; the dark
  theme uses navy backgrounds. Open slots on the booking grid stay green — tap
  one to book.
- **Payment screenshots aren't kept after they're checked.** Once staff confirm
  or reject your payment (or the booking is cancelled), the screenshot is
  deleted; the reference number stays.
- **Staff:** Wrong staff passwords are limited: after 5 wrong tries for a
  username from one place (or 20 from one network, or 50 for a username
  overall), login pauses for 15–60 minutes. Too many unknown booking codes from
  one visitor (30 in 15 minutes) also pause booking lookups, to stop code
  guessing.
- **Staff:** Screenshots already stored for checked or cancelled payments were
  deleted to save space. Reuse of a deleted screenshot is still spotted (its
  fingerprint is kept).
- **Your booking is easier to read on phones.** The booking confirmation and My
  booking now show the essentials at a glance — status, day and time, court and
  amount, plus one line on what to do next. The QR code, messages with staff,
  updates and "Good to know" are tidy rows you tap to open (messages open by
  themselves when staff reply). You can now also message NVBC staff right from
  the booking confirmation.
- When you still need to send your payment, **Cancel** now sits right beside the
  main payment button (which is the bigger of the two), instead of on its own
  further down.
- **Staff:** **Checking online payments is quicker and safer.** A booking
  waiting for payment verification now shows the player's screenshot right on
  its card, next to a checklist of what it should say: the amount, the GCash/BPI
  account it should have gone to, the date and time, and the reference number.
  Staff tick each one; confirming with boxes unticked asks first.
- **Staff:** **Reused payment proof is spotted automatically.** If the same
  reference number (even typed with different spaces or dashes) or the exact
  same screenshot was sent for another booking, the card lists those bookings
  with a ⚠ warning, and the Bookings list flags "Screenshot used before" or
  "Reference used before". When it's the same person, it shows the total the one
  payment should cover.
- **Staff:** In the Overview, the **Payments to verify** and **Cancelled &
  released** tiles are now buttons (marked "View →"). Clicking one lists just
  those bookings for the day, week or month on screen, in time order; ‹ › and
  Today keep the filter, clicking a booking opens it in the Bookings tab, and
  clicking the tile again (or ✕ Show calendar) brings the calendar back.
- **Staff:** In the Overview, clicking a booking in the **Week** view (or in the
  Day view's schedule) now opens that booking straight away in the Bookings tab,
  scrolled into view — instead of just showing the day. Clicking a day's heading
  in the Week view still opens that day's schedule.
- **Staff:** **Bookings tab redesigned for phones.** The wide table is replaced
  by compact rows (time, name, court, amount, a status pill and any warnings) in
  time order — no sideways scrolling. Tap a row to manage the booking. Cancelled
  and released bookings are collapsed at the bottom, the QR scanner opens from a
  Scan button, ‹ › buttons move between days, and the list refreshes itself
  every minute.
- **Staff:** **One booking card everywhere.** Scanning a booking QR, tapping a
  booking in the Bookings tab, and clicking a booking on the grid in staff mode
  all open the same card: confirm payment, payment status, progress, edit,
  cancel, restore and delete.
- **Staff:** Bookings marked In progress or Completed by hand are never released
  for non-payment.
- **Staff:** Moving a booking to another date or time clears its manual In
  progress / Completed mark.
- **Staff:** Cancelling a booking that's in progress or completed now warns that
  it has already been played.

### Fixed

- **Staff:** Weekly rest days no longer count as holidays for pricing (they'd
  have used weekend prices for any open hours).
- **Staff:** On Android (especially in the installed app), tapping a payment
  screenshot showed "Please log in again" instead of the picture. Screenshots
  now open full screen right on the page (tap or ✕ to close), and links into the
  admin panel from outside the site keep you logged in.
- **Staff:** On phones, the notifications panel (and its ⚙ Settings) was cut off
  at the left edge of the screen. It now opens as a full-width panel with a ✕ to
  close it.
- **Menu links stay tidy on phones.** The links at the top of the page no longer
  break onto two lines on small screens; if they don't all fit, you can swipe
  the row sideways.
- **Staff:** Older bookings that were confirmed before payment was required, but
  never paid, are no longer treated as paid when working out In progress /
  Completed.
- **Internal:** README: the booking-grid colours described there were out of
  date (confirmed bookings are grey, not blue).
