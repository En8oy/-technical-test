# Bones: Expo + React Native Web skeleton

Skeleton to quickly start a **mobile + web** app (iOS, Android and static web) with:
Expo SDK 58 · Expo Router · React Native Paper (MD3) · i18n (i18next, typed keys, es/en) · Zod + react-hook-form with a full form kit (select, date, number/price, radio, chips, switch, image) · provider-agnostic data layer (mock / REST / Supabase) · recipes (filters, sort, infinite scroll, favorites, cart, CRUD) · motion kit (Reanimated) · persisted global state · mock auth with roles & permissions (admin / customer dashboards) and protected routes · responsive layout with a configurable desktop sidebar or top header · page transitions · PWA (installable, offline shell) · push notifications (web + iOS/Android) · skeleton loaders · dark mode · global Error Boundary · validated env vars · per-page web titles + Open Graph · Jest + Testing Library · GitHub Actions CI + daily dependency security scan · Vercel deploy.

## Start a new project

1. **Brand:** edit `src/config/brand.ts`: name, colors (light/dark palettes are derived), logo, fonts, wide-screen navigation (`navigation.wide`: `'sidebar'` or `'header'`), default language, currency and company data.
2. **Images:** replace the files in `assets/brand/` (`icon.png` 1024×1024, `splash-icon.png`, `favicon.png`, `android-icon-*`). For a logo, add `assets/brand/logo.png` and set `brand.logo.image`.
3. **Copy & languages:** edit the texts in `src/i18n/locales/` (`en.ts` is the source of truth). To add a language, see `src/i18n/config.ts`.
4. **Environment:** copy `.env.example` to `.env`. Pick the data source with `EXPO_PUBLIC_DATA_SOURCE` (`mock` | `rest` + `EXPO_PUBLIC_API_URL` | `supabase` + `EXPO_PUBLIC_SUPABASE_URL` / `_ANON_KEY`), and set `EXPO_PUBLIC_SITE_URL` for link previews (all validated in `src/config/env.ts`).
5. **Data:** adapt the sample resource in `src/data/items.ts` (Zod schema + `createRepository`) and its form schema in `src/lib/schemas.ts`; add one file per resource the same way. The REST contract is documented in `src/data/repository/rest.ts`; for Supabase, create a table with the same column names and enable RLS. For a real auth API, replace the functions in `src/data/auth.ts` keeping their signatures.
6. **Screens:** the screens in `src/app/` are templates. Copy `(tabs)/explore.tsx`, `details/[id].tsx`, `items/new.tsx` / `items/[id]/edit.tsx` (with `<ItemForm>`) and `(tabs)/cart.tsx` as a base.
7. **Roles:** edit `src/config/access.ts` (roles, permissions, default role) and `brand.demoUsers`. Screens ask `useAccess().can('permission')`; the backend must enforce the same rules.
8. **State:** add global state in `src/data/store.tsx` (instructions inside).
9. **Push (optional):** set `EXPO_PUBLIC_VAPID_PUBLIC_KEY` (web) and `EAS_PROJECT_ID` (iOS/Android) in `.env`, and implement `POST/DELETE /push/devices` on your API (contract in `src/data/push.ts`). Without keys, notifications work locally only.

## Scripts

| Command | What it does |
|---|---|
| `npm run web` | Dev server in the browser |
| `npm start` | Dev server (Expo Go / simulators) |
| `npm run check` | TypeScript + lint + tests (CI runs it on every push/PR) |
| `npm run security` | Dependency gate: npm audit, registry signatures, lockfile sources, install-script allowlist, known-malware (OSV) check. Runs in CI on push/PR and daily |
| `npm run format` / `format:check` | Prettier |
| `npm test` / `npm run test:watch` | Tests (Jest + Testing Library) |
| `npm run build:web` | Static export to `dist/` |
| `npm run preview` | Build and serve `dist/` locally |
| `npm run deploy` | Build and publish to Vercel (production) |
| `npm run pwa:generate` | Regenerate the PWA manifest, icons, OG image and meta tags from `brand.ts` (runs automatically) |

Demo accounts (password `Demo1234`, configurable in `brand.demoUsers`): `demo@demo.com` (customer) and `admin@demo.com` (admin). The login screen has one button per role.

## Included pages

| Route | Access | Description |
|---|---|---|
| `/login`, `/register`, `/forgot-password` | Guests | Zod forms; brand panel on desktop |
| `/` (Home) | Private | Per role: admin dashboard (inventory KPIs, low stock, categories) or customer home (hero, cart/favorites, featured) |
| `/explore` → `/details/[id]` | Private | List (search, filter chips, sort, infinite scroll, favorites) and details (add to cart, edit, delete with confirmation) |
| `/items/new`, `/items/[id]/edit` | Admins | Create / edit form using every form-kit field |
| `/cart` | Customers | Persisted cart with quantities, summary and tab badge |
| `/profile`, `/edit-profile` | Private | Profile, light/dark theme, language, sign out |
| `/terms`, `/privacy` | Public | Legal templates (translated) |

Conventions for working with AI assistants are in `CLAUDE.md`.
