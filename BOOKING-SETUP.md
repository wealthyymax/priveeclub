# PriveeClub bookings – Cloudflare setup
This service uses Cloudflare Workers + D1, Brevo transactional email, and Razorpay Checkout. The same Brevo sender is used for member OTP codes and website enquiries.

## Cloudflare D1
1. In Cloudflare Dashboard open Workers & Pages → D1 SQL Database → Create database.
2. Name it `priveeclub-db`.
3. Copy its database ID. Add a D1 binding named `DB` to the `priveeclub` Worker.
4. Run the SQL in `migrations/0001_booking_system.sql` against this database.

## Worker configuration
The Worker entry point is `src/worker.js`. Add the D1 binding and asset binding to wrangler.jsonc. Do not deploy until the D1 database ID has been inserted in the config:
```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "priveeclub",
  "main": "src/worker.js",
  "compatibility_date": "2026-12-24",
  "assets": { "directory": "./dist", "binding": "ASSETS", "run_worker_first": ["/api/*"], "not_found_handling": "single-page-application" },
  "d1_databases": [{ "binding": "DB", "database_name": "priveeclub-db", "database_id": "PASTE_DATABASE_ID_HERE" }]
}
```

## Worker secrets / variables
Set these in Worker → Settings → Variables and Secrets:
- Secret `BREVO_API_KEY`
- Variable `EMAIL_FROM` (the exact sender address verified in Brevo)
- Optional variable `EMAIL_FROM_NAME` = `PriveeClub`
- Secret `OTP_PEPPER` (a long random value)
- Secret `RAZORPAY_KEY_SECRET`
- Variable `RAZORPAY_KEY_ID` (test key first; switch to live only after end-to-end testing)
- Variable `APP_ORIGIN` = https://priveeclub.wealthyymax.workers.dev

## Membership enquiry form
Run `migrations/0002_contact_enquiries.sql` against `priveeclub-db` in the Cloudflare D1 SQL console. The Join Privee Club popup then sends Individual, Couple and Corporate enquiries through the Worker to `priveeclub@zohomail.in`, with the visitor's email set as reply-to. Enquiries are also recorded in D1 with delivery status. The form requires `BREVO_API_KEY` and a Brevo-verified `EMAIL_FROM` sender.

## Member and event records
Only approved members can sign in. Add each approved member with:
`INSERT INTO members(email,full_name,status,created_at) VALUES('member@example.com','Member Name','approved',unixepoch()*1000);`
Events start as drafts. Publish a real event only after confirming its date, venue, price and capacity:
`INSERT INTO events(id,title,description,event_date,venue,city,member_price_paise,guest_price_paise,capacity,seats_left,status,created_at) VALUES('event-jazz-001','An evening of jazz & conversation','An intimate evening of live jazz and conversation.','2027-01-10T19:00:00+05:30','Venue to be confirmed','Hyderabad',250000,0,30,30,'published',unixepoch()*1000);`
Prices are stored in paise: ₹2,500 = 250000. Never publish an event with an unconfirmed venue/date.
