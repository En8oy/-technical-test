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

- **Problem:** _pending_
- **Must have:** _pending_
- **Left out, and why:** _pending_

### Decisions

| Time | Decision | Alternatives | Why |
|---|---|---|---|

### Corrections to AI output

| Time | What the AI produced | What was wrong | Fix |
|---|---|---|---|

### Verification

- _pending: what was tested, where and with what result_

### Known limitations and next steps

- _pending_
