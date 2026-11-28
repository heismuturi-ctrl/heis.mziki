
# ProjectHeis

ProjectHeis is a public music and events platform for the MZIKI album and the heisEvents concert campaign.

The platform allows listeners to access the album, book concert tickets through TicketBlaze, contribute to the concert campaign, and lets the administrator review payment records.

## Features

- MZIKI album links for Spotify and Apple Music.
- heisEvents concert information.
- Ticket booking through TicketBlaze.
- M-Pesa STK Push payment integration.
- Separate ticket-payment and donation records.
- Minimum donation contribution of KES 10.
- Administrator authentication.
- Payment status tracking based on verified M-Pesa callbacks.
- Dashboard totals grouped by tickets, donations, and payment status.
- CSV export of payment records.
- Cloudflare Workers backend and Cloudflare D1 database.

## Music

Spotify:
https://open.spotify.com/album/6h4hoKcZPJRUAJ2jpAOIVa?si=uGX8PJO9SYOy44c3IG2L6g

Apple Music:
https://music.apple.com/us/album/mziki/6838613625

## Concert Tickets

Concert date: 27 February 2027.

Ticket bookings are handled through TicketBlaze:

https://ticketblaze.co.ke/events/heismuturi

The website must not represent an internal payment reference as an official TicketBlaze admission ticket.

## Technology

- HTML, CSS, and JavaScript for the website interface.
- Cloudflare Workers for server-side processing.
- Cloudflare D1 for payment and event records.
- Safaricom Daraja API for M-Pesa STK Push.
- Signed session cookies for administrator authentication.

## Project Structure

```text
projectheis/
├── public/
│   ├── index.html
│   ├── checkout.js
│   ├── admin.html
│   ├── admin.js
│   └── COVER ART MZIKI.jpg
├── src/
│   └── worker.js
├── migrations/
│   └── 0001_init.sql
├── wrangler.toml
└── README.md
```

## Requirements

Before deploying, obtain:

- A Cloudflare account.
- Node.js and npm.
- Wrangler CLI.
- A Safaricom Daraja account with the required M-Pesa credentials.
- A configured public HTTPS callback URL.
- An administrator password and secure session secret.

Daraja credentials and merchant configuration must be appropriate for the intended production deployment. Sandbox credentials cannot process real customer payments.

## Installation

Install Wrangler:

```bash
npm install --global wrangler
```

Authenticate with Cloudflare:

```bash
wrangler login
```

Create a D1 database:

```bash
wrangler d1 create projectheis-db
```

Copy the database ID returned by Cloudflare into `wrangler.toml`.

Apply the database migration:

```bash
wrangler d1 migrations apply projectheis-db --remote
```

Review the migration and configuration before deploying.

## Environment Configuration

Configure the following values using Cloudflare secrets or the appropriate Worker configuration:

- `ADMIN_PASSWORD`
- `SESSION_SECRET`
- `MPESA_CALLBACK_TOKEN`
- `MPESA_CONSUMER_KEY`
- `MPESA_CONSUMER_SECRET`
- `MPESA_SHORTCODE`
- `MPESA_PASSKEY`

Configure `MPESA_ENV` and the callback base URL according to the deployment environment.

Never commit production credentials, passwords, passkeys, or session secrets to source control.

Do not paste secret values into public documentation.

## M-Pesa Payment Processing

The payment backend must:

1. Validate incoming payment requests.
2. Validate the payment category and amount on the server.
3. Create a pending payment record.
4. Initiate the M-Pesa STK Push request.
5. Associate the transaction with the correct checkout request.
6. Verify callback authenticity and match the transaction to the original payment.
7. Check the transaction result, amount, and applicable identifiers.
8. Record a confirmed payment only after successful verification.
9. Keep failed, cancelled, and pending payments separate from confirmed payments.
10. Prevent duplicate callback processing from creating duplicate payment confirmations.

A browser redirect or a customer screenshot is not proof of payment.

Do not mark a payment as successful solely because an STK Push request was accepted. The final payment status must be based on verified transaction results.

Before accepting significant real payments, implement and test reconciliation against Safaricom transaction records and the relevant Daraja transaction-status facilities.

## Administrator Dashboard

The administrator dashboard must require authenticated access.

It should separate records into:

- Ticket payments.
- Donations.
- Pending payments.
- Confirmed payments.
- Failed or cancelled payments.

Totals must be calculated from stored payment records. Only verified successful payments should be included in confirmed revenue or contribution totals.

Protect administrative routes and validate permissions on the server. Hiding an admin page in the browser is not sufficient security.

## Deployment

Review the Cloudflare configuration, database migration, callback handling, and security settings before deploying.

Deploy the Worker:

```bash
wrangler deploy
```

Configure the public domain and HTTPS through Cloudflare.

The callback URL must be publicly reachable over HTTPS and must match the URL configured for the payment integration.

## Production Requirements

Before going live:

- Configure approved production Daraja credentials.
- Replace all configuration placeholders.
- Set strong administrator and session secrets.
- Verify database migrations.
- Test successful, failed, cancelled, duplicate, and delayed callbacks.
- Test amount and transaction-reference validation.
- Add transaction reconciliation and operational monitoring.
- Verify that secrets are not exposed to the browser.
- Confirm the payment flow on supported mobile devices.
- Publish accurate event, refund, and contribution terms.
- Verify the event date, ticket prices, and payment instructions.

## No Demo Transactions

This project is intended for a real deployment.

Do not add:

- Mock payment gateways.
- Fake successful payment responses.
- Hardcoded transaction confirmations.
- Sample payments presented as real customer transactions.
- Simulated revenue or donation totals.
- Admin shortcuts that bypass authentication.
- Browser-side logic that independently declares a payment successful.

Development and testing must use an explicitly configured test environment and genuine sandbox responses. Test transactions must never be represented as real customer payments.

## Limitations

The website is not live merely because the source code exists or the Worker has been deployed.

Real payment processing depends on valid merchant credentials, database configuration, a secure public callback, production deployment, and successful end-to-end verification.

TicketBlaze bookings remain subject to TicketBlaze's own booking and ticket-issuance process. Any additional payment provider requires its own supported integration.

## License

All rights to the ProjectHeis name, branding, music, artwork, and related creative materials remain with their respective owners unless otherwise agreed.
