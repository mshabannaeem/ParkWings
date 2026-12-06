# ParkWings

**UK Airport Parking Platform.** Choose an airport, set your drop-off and return times, review your booking and confirm it. A confirmation email with your booking reference is sent straight to your inbox.

ParkWings is a single-page website built with React, plain CSS and a small serverless function for email. There is no build step and no `npm install`: open the project, set two environment variables and deploy.

---

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Email confirmations](#email-confirmations)
- [Deployment](#deployment)
- [Data stored in the browser](#data-stored-in-the-browser)
- [Design system](#design-system)
- [Customising the site](#customising-the-site)
- [Accessibility and performance](#accessibility-and-performance)
- [Current limitations](#current-limitations)
- [Licence and credits](#licence-and-credits)

---

## Features

### Booking flow

1. **Booking box** on the home page and on every category page. Pick one of eight airports, then a drop-off date and time and a return date and time. Times are 24-hour in 15-minute steps (`00:00` to `23:45`).
2. **Validation** before anything is submitted: every field is required, times must be valid `HH:MM`, the return cannot be before the drop-off, and a same-day return must be later than the drop-off time. Past dates are blocked in the date pickers. Problems appear as popup messages.
3. **Review popup** shows the airport, drop-off, return and a generated booking reference (`PW-` plus six digits). The customer enters an email address; any valid address from any provider is accepted. The popup closes with the Cancel button, the Escape key or a click outside it.
4. **Confirmation** posts the booking to the serverless function, which emails the details through Resend. Only after the email is sent successfully is the booking saved in the browser, a success message shown and a browser notification triggered. If sending fails, the customer sees an error inside the popup and can try again.
5. **My Bookings** lets a customer look up a confirmed booking with its reference and the email used at confirmation. It searches bookings saved in the same browser.

### Pages and routes

Routing uses the URL hash (`#/page`), so the site also works when `index.html` is opened directly.

| Route | Page | What it holds |
| --- | --- | --- |
| `#/` | Home | Hero image, animated "ParkWings" title, booking box, airport parking overview |
| `#/parking` | Airport parking | Category page with its own booking box: Meet and greet, Park and ride, On-airport parking, Long stay |
| `#/bookings` | My Bookings | Booking tracker (reference + email) |
| `#/about` | About Us | Short description of the service |
| `#/contact` | Contact Us | Email form (opens the visitor's mail app), WhatsApp and phone buttons |
| `#/faq` | FAQ | Expandable questions about booking, airports, tracking and contact |
| `#/reviews` | Reviews and feedback | Feedback form (name, 1 to 5 rating, message) and the list of submitted reviews |
| `#/terms` | Terms and Conditions | Nine sections, governed by the law of England and Wales |
| `#/privacy` | Privacy Policy | Seven sections written for UK data protection law |
| anything else | Custom 404 | "This page has landed elsewhere" with a link home |

Each route sets its own page title and meta description.

### Interface

- Sticky header with a pill-shaped navigation bar. On the home page it floats transparently over the hero image.
- Nav links have a lilac "bubble" hover effect and a filled active state. Each link has its own inline SVG icon.
- On screens up to 900px wide the navigation collapses to icons only, and a hamburger menu shows the full labels. The menu closes on navigation, on Escape and on a click outside it.
- **RevealText** hero animation: the letters of "ParkWings" spring in one by one, and a lilac overlay wipes up through each letter on hover.
- Popup message boxes (success, error, info) for form feedback.
- Cookie banner, back-to-top button and a thin scroll progress rail on the right edge.
- Offline banner when the connection drops.
- Footer with site links, legal links, a **Copy page link** button and a **Turn on notifications** button.
- Fully responsive down to 320px wide, with `prefers-reduced-motion` respected.

### Browser APIs (`APIs.js`)

`APIs.js` exposes helpers as `window.PW_API`.

| API | Helper | Used for |
| --- | --- | --- |
| Notification API | `PW_API.notify(title, body)` | "Booking confirmed" notification; footer button to enable alerts |
| Web Storage API | `PW_API.store.get / set` | Saved bookings, reviews and last chosen airport |
| Fetch API | `PW_API.http.get / post` | Sending reviews and booking confirmation emails |
| Clipboard API | `PW_API.clipboard.copy / read` | Copy page link |
| Network (online/offline) | `PW_API.network.isOnline / watch` | Offline banner and status messages |

### Add-ons (`Addons.js`)

`Addons.js` exposes site-wide helpers as `window.PW_ADDONS`.

| Helper | What it does |
| --- | --- |
| `toast(type, message)` | Popup message box (`success`, `error` or `info`); errors are announced to screen readers |
| `setMeta(title, description)` | Updates the page title and meta description on every route change |
| `cookieBanner()` | Cookie notice; the choice is remembered in `localStorage` |
| `backToTop()` | Button that appears after 400px of scrolling |
| `scrollRail()` | Right-hand progress bar that fills as you scroll |
| `lazyImages()` | Adds `loading="lazy"` to any image without a loading attribute, including images added later |
| `init()` | Starts the cookie banner, back-to-top button, scroll rail and lazy loading |

---

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 18.3.1 (UMD build from cdnjs) |
| JSX | Babel Standalone 7.24.7, compiled in the browser |
| Styling | Plain CSS with custom properties, in a single `style.css` |
| Helpers | Vanilla JavaScript (`APIs.js`, `Addons.js`) |
| Email API | Node.js serverless function (`api/send-booking-confirmation.js`) calling [Resend](https://resend.com) |
| Hosting | Vercel (recommended) |

---

## Project structure

```
.
├── index.html                          # App shell and all React components
├── style.css                           # All styles, design tokens and responsive rules
├── APIs.js                             # Browser API helpers (window.PW_API)
├── Addons.js                           # Site-wide add-ons (window.PW_ADDONS)
├── EMAIL_SETUP.md                      # Short email setup notes
├── README.md
├── api/
│   └── send-booking-confirmation.js    # Serverless function: validates and sends the email
├── Fonts/
│   ├── Gracie_Aquos.otf
│   ├── Lorvena.ttf
│   └── Carlito-Regular.ttf
├── Images/
│   ├── hero.jpg                        # 1376px wide hero image
│   └── hero-800.jpg                    # 800px wide version (used via srcset)
└── Visuals/
    ├── primary-logo.png
    ├── secondary-logo.png              # Header logo
    ├── monogram.png                    # Footer and 404 page
    ├── favicon.png
    └── favicon-64.png                  # Browser tab icon
```

`index.html` contains the whole React application: the booking box, ticket popup, header, footer and every page component.

---

## Getting started

### Front end only

Because the site has no build step, you can preview the pages by serving the folder with any static server:

```bash
git clone <your-repo-url>
cd <your-repo-folder>
python -m http.server 8000
```

Then open `http://localhost:8000`. Opening `index.html` directly from disk also works for browsing.

> The booking confirmation step calls `/api/send-booking-confirmation`. A plain static server does not provide that route, so confirming a booking will show an email error. Use the full local setup below to test the whole flow.

### Full local setup (with the email route)

1. Install the [Vercel CLI](https://vercel.com/docs/cli): `npm i -g vercel`
2. Create a `.env.local` file in the project root (do not commit it):

   ```
   RESEND_API_KEY=your_resend_api_key
   RESEND_FROM_EMAIL=ParkWings <bookings@your-verified-domain.example>
   ```

3. Run `vercel dev` and open the address it prints.
4. Make a test booking using an email address you control.

An internet connection is needed because React and Babel load from a CDN.

---

## Email confirmations

Confirming a booking sends its reference, airport, drop-off and return details to the customer through the Resend API.

**Before going live**

1. Verify a sender domain in Resend. The sender must be an address on that verified domain. The customer's Gmail, Yahoo or Outlook address is accepted as the *recipient* only; it is not the sender identity.
2. Set these server-side environment variables in your hosting project:

   | Variable | Value |
   | --- | --- |
   | `RESEND_API_KEY` | Your Resend API key. Keep it out of browser code and source control. |
   | `RESEND_FROM_EMAIL` | The sender, for example `ParkWings <bookings@your-verified-domain.example>` |

3. Redeploy and test with an address you control.

**Endpoint**

`POST /api/send-booking-confirmation` with a JSON body of `ref`, `email`, `airport`, `from`, `fromTime`, `to`, `toTime`.

The function checks that:

- the email is well formed and no longer than 254 characters;
- the airport is one of the eight supported airports;
- both dates are real `YYYY-MM-DD` dates, the drop-off is today or later, and the return is after the drop-off;
- both times are valid 24-hour `HH:MM` values;
- the reference matches `PW-` followed by six digits.

All values are HTML-escaped before they go into the email.

| Status | Meaning |
| --- | --- |
| `200` | Email sent |
| `400` | Invalid booking details or email address |
| `405` | Method other than POST |
| `429` | Rate limit reached (5 emails per IP address per hour, per server instance) |
| `502` | Resend rejected the request or could not be reached |
| `503` | Environment variables are not set |

The built-in rate limit is held in memory for each server instance. Configure a persistent rate limit with your hosting provider before relying on this for high-volume production traffic.

---

## Deployment

1. Push the repository to GitHub.
2. Import it into [Vercel](https://vercel.com). Use the folder that contains `index.html` and the `api/` directory as the project root.
3. Add `RESEND_API_KEY` and `RESEND_FROM_EMAIL` under **Project Settings → Environment Variables**.
4. Deploy, then test a booking with an email address you control.

The `api/` folder must sit at the root of the deployed project so that Vercel exposes it as `/api/send-booking-confirmation`.

---

## Data stored in the browser

ParkWings has no database. The browser keeps the following:

| Key | Storage | Contents |
| --- | --- | --- |
| `pw_bookings` | `localStorage` | Confirmed bookings (reference, email, airport, dates, times, status, confirmation time) |
| `pw_reviews` | `localStorage` | Reviews submitted through the feedback form |
| `pw_cookies` | `localStorage` | Cookie banner choice |
| `pw_last_airport` | `sessionStorage` | Last airport chosen, until the tab closes |

Clearing browser data removes saved bookings and reviews.

---

## Design system

### Colours

| Name | Hex | Use |
| --- | --- | --- |
| Navy | `#00105B` | Headings, footer, hero overlay |
| Indigo | `#6061B6` | Subheadings, links, active states |
| Lilac | `#C9B5E0` | Hover effects, light buttons, soft backgrounds |
| Cream | `#FCF9EC` | Page background, text on dark areas |

Three gradients are defined as tokens in `:root`: `--grad-page` (cream to soft lilac-tinted page background), `--grad-deep` (navy to indigo, used on buttons and progress elements) and `--grad-soft` (cream to lilac, used on category page headers).

### Typography

| Font | Used for |
| --- | --- |
| Gracie Aquos | Main headings (`h1`, `h2`) |
| Lorvena | Subheadings, navigation, buttons and form labels |
| Carlito | Paragraphs and details |

Fonts are loaded with `font-display: swap` and fall back to Georgia (headings) and Calibri or Arial (body).

---

## Customising the site

| To change | Where |
| --- | --- |
| Colours, fonts, spacing | The `:root` tokens at the top of `style.css` |
| Supported airports | The `AIRPORTS` array in `index.html` **and** the `AIRPORTS` set in `api/send-booking-confirmation.js`. Keep both lists identical or the email route will reject the booking. |
| Parking categories and sub-sections | The `CATEGORIES` array in `index.html`. Navigation, footer links, home page offers, routes and page metadata are generated from it. A new category also needs an entry in the `icons` object inside `Header`, keyed by its `slug`. |
| Terms and Privacy text | The `LEGAL` object in `index.html` |
| Page titles and descriptions | The `META` object in `index.html` |
| Contact email, WhatsApp and phone | `ContactPage` in `index.html` |
| Review submission endpoint | `API.ENDPOINT` in `APIs.js` |
| Email endpoint path | `API.EMAIL_ENDPOINT` in `APIs.js` |
| Email subject and body | `api/send-booking-confirmation.js` |

---

## Accessibility and performance

- Semantic landmarks (`header`, `nav`, `main`, `footer`), `lang="en-GB"` and a `noscript` message.
- Labels, `aria-label`, `aria-current` and `aria-expanded` on interactive controls; the booking popup uses `role="dialog"` and `aria-modal`.
- Errors are announced through `role="alert"` and other status messages through `role="status"`.
- Visible `:focus-visible` outlines and Escape-to-close on the popup and mobile menu.
- Reduced-motion users get near-instant animations and no smooth scrolling.
- Responsive hero image (`srcset` with 800px and 1376px versions), lazy-loaded images and `font-display: swap`.

---

## Current limitations

- **Browser-only storage.** Bookings and reviews live in `localStorage`, so My Bookings only finds bookings made in the same browser. There is no database, user account, live availability or payment step yet.
- **Review endpoint is a demo.** `API.ENDPOINT` points to `jsonplaceholder.typicode.com`, a public test service that does not keep data. Replace it with your own server to store reviews.
- **Contact form** opens the visitor's default mail app (`mailto:`) rather than sending from the site.
- **Contact details** (`info@parkwings.co.uk`, the phone and WhatsApp number) should be checked and updated before launch.
- **In-browser compilation.** Babel Standalone compiles the JSX on every page load, which is convenient for a prototype. For heavy production traffic, consider moving to a build tool such as Vite.
- **Email endpoint** validates the details it receives but does not check them against a stored booking, so it relies on its rate limit to prevent misuse.

---

## Licence and credits

&copy; ParkWings. All rights reserved.

Fonts are bundled for use on this site. Check each font's own licence (Gracie Aquos, Lorvena and Carlito) before using them elsewhere or in other commercial projects.

Project contact: [info@parkwings.co.uk](mailto:info@parkwings.co.uk)
