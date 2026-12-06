# Booking request email setup

The site accepts any syntactically valid recipient email address. Request emails include the reference, airport, drop-off, and return details; they are not confirmation of a parking reservation. Contact form messages are delivered to `info@parkwings.co.uk` with the visitor's address set as Reply-To.

Email delivery uses the root-level `send-booking-confirmation.js` and `send-contact-message.js` functions, exposed at `/send-booking-confirmation` and `/send-contact-message`. The root `vercel.json` explicitly builds these handlers and the static site without an `api/` subfolder. It uses Vercel's deprecated custom `builds` configuration to keep the project flat, so validate the deployment after any Vercel platform or configuration changes. Opening `index.html` directly from disk will not provide the API routes.

Before deployment:

1. Verify a sender domain in Resend. The sender must be an address on that verified domain; a customer's Gmail/Yahoo/Outlook address is accepted as the recipient, but is not the sender identity.
2. In Vercel, open **Project Settings → Environment Variables** and set these variables for **Production** (and Preview if you test preview deployments):
   - `RESEND_API_KEY` — Resend API key. Keep it out of browser code and source control.
   - `RESEND_FROM_EMAIL` — sender, for example `ParkWings <bookings@your-verified-domain.example>`.
3. Redeploy the latest deployment so the functions receive the new variables, then test using an address you control.

Both endpoints apply a small per-instance rate limit. Configure a persistent hosting-provider rate limit before relying on them for high-volume production traffic.
