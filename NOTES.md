# Build notes

How this app was built with AI: what was asked, what was decided, and what had to be corrected.

## Starting point

- The project started from a reusable Expo skeleton (iOS, Android and web) prepared **before** the challenge. It already included auth, roles, i18n, a data layer with mock data, a form kit, a PWA setup and CI.
- Everything after the "Challenge start" commit was built during the 2-hour session.
- Live app: https://technical-test-stonks6.vercel.app

## Tools

| Tool | Used for |
|---|---|
| Claude Code (Opus 5.6) | Setup, checks and deployment verification |

## Preparation log (before the challenge)

- Installed from the lockfile and checked the app in a real browser with the admin demo account, not only with tests.
- First push went out after format, typecheck, lint, tests and the web build passed. CI and Security workflows passed too.
- The deployed site looked fine while signed in to Vercel, but a request without a session was redirected to the Vercel login. Vercel Authentication was turned off, and access was checked again without a session.
- `EXPO_PUBLIC_SITE_URL` was first created as a secret and Vercel rejected it. `EXPO_PUBLIC_*` values are public by design, so it was changed to `config`.

## Challenge

### Scope

- **Problem:** Consume a products API and use it to simulate the state of a shopping app where customers buy those products.
- **Must have:** A sales funnel: product list → cart → upsell → downsell (when it applies) → thank you page.
- **Left out, and why:** _pending_

### Decisions

| Time | Decision | Alternatives | Why |
|---|---|---|---|
| 11:08 | Build the purchase flow as a sales funnel, with upsell and downsell offers between the cart and the thank you page | _pending_ | Maximize sales: customers often don't know about current offers or which products relate to what they are buying. Showing them a relevant offer during the purchase makes it more likely that they accept it. |
| 11:13 | Add product tracking to the app. The event structure is still being defined | _pending_ | Build a base of product data that can be analyzed and used to improve sales. |
| 11:16 | Add quick filters to the product list | _pending_ | The API only offers solid state drives, so quick filters let customers narrow down what they are looking for fast. |

### Corrections to AI output

| Time | What the AI produced | What was wrong | Fix |
|---|---|---|---|

### Verification

- _pending: what was tested, where and with what result_

### Known limitations and next steps

- _pending_
