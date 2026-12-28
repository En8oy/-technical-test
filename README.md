# Cyberpuerta (technical test)

> Demo made for a hiring process. It is not the official Cyberpuerta site.

Mobile-first SSD store built with Expo and React Native. Runs on iOS, Android and web.

Live: https://technical-test-stonks6.vercel.app (no sign-in needed)

## Run it

```bash
npm ci
npm run web      # browser
npm start        # Expo Go / simulators
```

Every environment variable has a working default (see `.env.example`).

## How it works

| Part | Where |
|---|---|
| Catalog download: first page on screen, the rest in parallel | `src/data/catalog.ts` |
| Product parsing (specs as numbers) and API data corrections | `src/data/product.ts` |
| Search, filters, counts and sorting | `src/data/product-query.ts` |
| Upsell, downsell and alternatives | `src/data/recommendations.ts` |
| Cart rules, checked against live price and stock | `src/data/cart.ts`, `src/hooks/use-cart.ts` |
| Screens | `src/app/`: catalog, `product/[id]`, cart, `thank-you`, account |

Product links can be shared: `/product/<id>` opens directly, and unknown products get their own screen.

### See the loading, empty and error states

The API's test modes work from the URL: `/?simulate=slow`, `/?simulate=empty` and `/?simulate=error`. "Retry" returns to the real catalog.

## Checks

| Command | What it does |
|---|---|
| `npm run check` | TypeScript, lint and tests |
| `npm run format:check` | Prettier |
| `npm run build:web` | Static export to `dist/` |
| `npm run security` | Dependency audit |

Every push to `main` runs CI and is published by Vercel. How the app was built with AI is in `NOTES.md`.
