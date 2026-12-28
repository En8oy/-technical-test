@AGENTS.md

# Cyberpuerta (technical test): mobile-first SSD store (Expo SDK 58 + React Native Web)

> **IMPORTANT: ALL CODE MUST BE WRITTEN IN ENGLISH.** No exceptions: identifiers, file and folder names, comments, JSDoc, tests, commit messages, branch names and repo docs. Non-English text is only allowed as translations inside `src/i18n/locales/*.ts`.

Store on top of the hiring catalog API. **Reuse what exists before creating something new.** Follow EVERY rule in this file without being asked.

## 0. Language rules
- **All code is in English:** identifiers, file and folder names, comments, JSDoc, tests (names, descriptions and fixtures), commit messages, branch names and docs in the repo (README, CLAUDE.md). This applies even when the user writes in Spanish.
- **No user-facing string literals in components.** Every visible text goes through i18n (`t('...')`). The only places with non-English text are `src/i18n/locales/*.ts`.
- Talk to the user in the language they use (Spanish), but write code in English.

## 1. Everything centralized: where each thing lives
| What | Single place | Never |
|---|---|---|
| Brand (name, logo, colors, radius, fonts, wide navigation (sidebar or header), default language, currency, company, demo user) | `src/config/brand.ts` | hex colors or the app name inside components |
| User-facing copy (all languages) | `src/i18n/locales/en.ts` (source of truth) + `es.ts`… | string literals in JSX, toasts, errors or schemas |
| Supported languages + their locale | `src/i18n/config.ts` (`LANGUAGES`) | |
| Environment variables | `src/config/env.ts` (Zod) + `.env` / `.env.example` | `process.env` outside `env.ts` |
| Config imports | `import { brand, env } from '@/config'` | |
| Expo config (name, icons, splash, PWA) | `app.config.ts` (reads `brand.ts`) | branding there |
| Design tokens (palettes, spacing, radius) | `src/constants/theme.ts` (derived from brand) → `paper-theme.ts` | `StyleSheet` with fixed colors |
| Brand images | `assets/brand/` | |
| PWA (manifest, install icons) | `src/config/pwa.ts` → `npm run pwa:generate` writes `public/manifest.webmanifest` + `public/icons/` + `public/og-image.png` (git-ignored) and the OG meta block in `public/index.html` | editing the generated files |
| Form validation | `src/lib/schemas.ts` (Zod; messages = i18n keys) | manual validation in components |
| HTTP calls | `src/lib/api.ts` (`api()` / `fetchJson` / `fetchJsonWithHeaders`) | raw `fetch` in screens |
| Motion (durations, stagger, spring) | `Motion` tokens in `src/constants/theme.ts` + `src/components/motion` | magic numbers in `withTiming` |
| Catalog (download, status, retry) | `src/data/catalog.ts` · `useCatalog()` | screens calling the API |
| Search, filters, sorting | `src/data/product-query.ts` (pure) | filtering inside components |
| Upsell / downsell / alternatives | `src/data/recommendations.ts` (pure) | |
| Cart | rules in `src/data/cart.ts`, state in the store, `useCart()` to display it | showing `useAppStore().cart` directly (stale price and stock) |
| Demo account | `brand.demoUser` | |
| Errors | `src/lib/errors.ts` (`AppError(key, params)`, `errorMessage(e)`) | `throw new Error('sentence')` |
| Services / data | `src/data/*.ts` (pure logic + async functions) | data logic inside screens |
| Web tab titles + social preview | Screen `title` option (`useDocumentTitle`) · `pwa:generate` writes OG meta + `og-image.png` from brand | `document.title` in screens |
| Global state | `src/data/store.tsx` (`useAppStore`) | Redux, Zustand or ad-hoc contexts |
| Logging | `src/lib/logger.ts` | stray `console.*` |
| Money / number / date formatting | `src/lib/format.ts` (follows the current language) | `toLocaleString` with a fixed locale |
| Test helpers | `src/test/render.tsx` | |

## 2. Internationalization (i18n)
- **Stack:** i18next + react-i18next + expo-localization. Keys are **typed** from `en.ts` (`src/i18n/i18next.d.ts`): a wrong key fails the typecheck.
- **In components:** `const { t } = useTranslation(); t('profile.logout')`. Interpolation: `t('auth.register.welcome', { name })`. Plurals: `_one` / `_other` keys + `count`.
- **Outside React** (services, errors, AppError screen): `import i18n from '@/i18n'; i18n.t('...')`.
- **Global variables** available in every string: `{{appName}}`, `{{legalName}}`, `{{supportEmail}}`. Nesting: `$t(brand.jurisdiction)`.
- **Errors and Zod messages carry KEYS**, translated where they're shown:
  - Throw `new AppError('auth.errors.invalidCredentials')`; display with `errorMessage(error)`.
  - Zod: `.min(1, msg('validation.emailRequired'))`; `FormTextInput` / `FormCheckbox` translate them.
- **New text:** add the key to `en.ts` FIRST, then to every other locale (the typecheck and the `i18n.test.ts` key-parity test fail otherwise).
- **New language:** add it to `LANGUAGES` in `src/i18n/config.ts`, create `locales/<code>.ts` typed as `Translation`, and register it in `resources` (`src/i18n/index.ts`). The Profile language selector picks it up automatically.
- **Language preference:** `useAppStore().language` (`'system' | Language`, persisted). The root layout applies it (`i18n.changeLanguage` + `<html lang>`). `'system'` = device language, falling back to `brand.defaultLanguage`.
- Data that is localized at load time (e.g. sample data) must reload on language change: `useAsync(fn, [i18n.language])`.
- Long-form content (legal) lives in the locale files as arrays: `t('legal.terms', { returnObjects: true })`.

## 3. PWA
- **PWA** (web): `public/index.html` (Expo template: manifest + Apple tags), `public/sw.js` (service worker, registered by `src/lib/pwa.web.ts`), manifest + icons generated from `brand.ts` before `web` / `start` / `build:web`.
  - Caching is conservative on purpose: navigations are network-first (cached shell only offline); only content-hashed `/_expo/static/*` and exported `/assets/*` are cache-first. **Bump `CACHE_VERSION` in sw.js when you change it.** Never cache API responses there.
  - Install button: `<InstallButton />` in the store header (`useInstallPrompt()`). It opens the browser's dialog, or `InstallSheet` with the manual steps where there is none (Safari, Firefox), and disappears once installed.

## 4. Catalog & cart
- The API only paginates (max 100 per page): no search, filters, single product or related products. The app loads all products and works in memory.
- `parseProduct` is the only place that knows the API format. Invalid items are skipped and logged. Wrong specs are fixed in `CORRECTIONS`, by SKU.
- Catalog `status`: `loading`, `loadingMore`, `ready`, `partial`, `error`. Only say that a product doesn't exist when it is `ready`.
- Units never exceed the stock: `setLine` enforces it on write and `resolveCart` on read.
- Sold out products are always last and visibly unavailable.
- Recommendations must fit the same slot (form factor and SATA/PCIe) and be in stock. An upgrade is never slower.

## 5. Access
- The store is public. Signing in is optional (mock auth) and must never block browsing or buying.
- The demo admin (`brand.demoAdmin`, `isAdmin(user)`) opens `/admin`. It is only hidden, not protected: never show private data there.
- Shopper events: `track()` in `src/data/analytics` (typed events). The admin's own browsing is not counted.

## 6. Mandatory stack: ALWAYS use it
- **UI: React Native Paper (MD3).** `Button`, `TextInput`, `Card`, `List.Item`, `Chip`, `Searchbar`, `Dialog` + `Portal`, `SegmentedButtons`, `Avatar`, `Icon`, `IconButton`, `Text` with `variant`. Don't hand-roll buttons, inputs or cards. Don't use shadcn, Tamagui or NativeWind.
- **Logo:** `<Logo />` (`@/components/logo`). **Icons:** MaterialCommunityIcons names.
- **Forms:** react-hook-form + **Zod 4** + `zodResolver`. Schema in `schemas.ts`, type via `z.infer`. Submit with `onPress={() => onSubmit()}` (passing `handleSubmit` directly fails the typecheck). Form kit (`@/components/form`), every field takes `control`, `name`, `label` and translates Zod keys:
  - `FormTextInput` (text/password/multiline) · `FormCheckbox`. Custom fields reuse `FieldMessage` + `useFieldShake`.
  - Zod 4: `z.email()`, `z.url()` (not `z.string().email()`); custom messages as a string or `{ error }`.
- **Overlays:** `Sheet` (bottom sheet on phones, dialog on wide) for pickers/filters; `ConfirmDialog` (`tone="danger"`) for delete/sign out. Don't hand-roll `Modal`s or Paper `Dialog`s for these.
- **Global state:** `useAppStore()`. Add state following the 3 steps in the `store.tsx` header comment.
- **Toast:** `useToast()` → `toast(t('profile.updated'))` or `toast({ message, action })`.
- **Async data:** `useAsync(fn, deps)` → {data, loading, error, reload, refresh, refreshing} (errors are already logged).
- **Loading = skeleton, not spinner:** `ProductGridSkeleton`, `DetailSkeleton`, or a custom one with `SkeletonGroup` + `Skeleton` (`width`, `height`, `circle`, `aspectRatio`) + `SkeletonText`. Errors/empty: `ErrorState message={errorMessage(error)}` and `EmptyState`.
- **Motion:** use `@/components/motion` + hooks, never ad-hoc animations:
  - `FadeInView` (enter fade/rise), `PressableScale` (press/hover scale for cards and tiles), `usePop` (feedback: favorite, badges), `useShake` (errors; form fields already shake on failed submit).
  - **Don't use Reanimated `entering`/`exiting` layout animations on web**: they leave elements `position: absolute` and break flex layouts. Animate opacity/transform only.
  - Durations from `Motion` tokens. Reanimated respects the OS "reduce motion" setting.
- **Web HTML gotchas (react-native-web):** never nest pressables that render `<button>` (Paper `IconButton`, `Chip`, `TextInput.Icon`, `RadioButton`, `Card onPress`) inside another pressable: put the action beside it as an overlay, use a plain view, or use a non-button role (`combobox`). React logs "cannot contain a nested button".
- **Render errors:** the root layout exports `ErrorBoundary` (`components/app-error.tsx`). For route-specific handling, export `ErrorBoundary` from that route (`ErrorBoundaryProps` from expo-router).

## 7. Responsive (web + mobile), always
- `useResponsive()` → `isMobile` < 768 ≤ `isTablet` < 1200 ≤ `isDesktop`, `isWide`, `columns` (1–4), `gutter`.
- Tabs: bottom bar on phones. On tablet/desktop, `brand.navigation.wide` picks the layout per project (`WideTabBar` in `components/navigation/`):
  - `'sidebar'` → `AppSidebar`: icon rail on tablet, full sidebar on desktop the user can collapse (animated width, persisted). Look in `brand.sidebar`.
  - `'header'` → `AppTopBar`: brand, tabs with a sliding underline, theme toggle and user menu, aligned with the content width; tab screens hide their own header row. Look in `brand.header`.
  - Secondary links (`brand.navigation.links`) go to the sidebar "More" section or the header user menu. Tab badges (`tabBarBadge`) show in all bars and pop when they change. Colors for both variants come from `useNavPalette`.
- Page transitions are already wired: native slide (Stack), cross-fade (Tabs) and a web enter animation in `<Screen>` (`ui/page-transition.web.tsx`). Don't add per-screen animations for navigation.
- `<Screen width="narrow|medium|wide|full">`: narrow = forms/profile, medium = reading/legal, wide = dashboards/grids/details. `footer` is sticky on phones and inline on wide screens.
- Product lists: `ProductGrid` (2 columns on phones). Details on `isWide` = 2 columns. Auth: `AuthShell`.
- Check at 400px, ~900px and 1440px.

## 8. React best practices (mandatory)
- **Minimal state:** anything derivable from props/state is computed during render, not stored in `useState` and synced with `useEffect`.
- **`useEffect` only to sync with external systems** (subscriptions, platform APIs, i18next). Never to transform data or react to events (that belongs in the handler).
- **Keep state as local as possible.** Only state shared by several screens goes to the global store.
- **No `useMemo` / `useCallback` / `memo` by default:** the React Compiler memoizes. Use them only with a measured reason.
- **Don't read `ref.current` during render** (compiler rule). For values created once: `useState(() => value)`.
- **Stable `key`s** (the id, never the index).
- **Small components** (~200 lines max, single responsibility). Extract subcomponents or hooks (`src/hooks/`) when they grow.
- **Composition over boolean props** (`children`, `footer`, `action` instead of `showX` / `isY`).
- **Strict TypeScript:** no `any` (if unavoidable, comment why); form and API types inferred from Zod.

## 9. React Native best practices
- **Lists are always virtualized** (`ProductGrid` / `FlatList`); never `.map` long lists inside a `ScrollView`.
- **Styles in `StyleSheet.create` outside the component.** Dynamic values only as small overrides.
- **Images with `expo-image`** and a defined size or `aspectRatio` (no layout shift).
- **Safe area & keyboard:** use `<Screen>` (includes `SafeAreaView` + `KeyboardAvoidingView`).
- **Animations** with Reanimated or the native driver; never animate on the JS thread with `setState`.
- **Platform code** in `.web.tsx` / `.native.tsx` files, not scattered `Platform.OS` checks.
- **Touch targets ≥ 44×44** (or `hitSlop`) with press feedback.
- **react-native-web ignores `undefined`** in style arrays: don't use it to "remove" a style.

## 10. Accessibility (always)
- `accessibilityLabel` (translated) on every icon-only button. `accessibilityRole` / `accessibilityState` on custom interactive elements.
- Don't convey information with color alone. Respect contrast (use the `primaryText` / `text` tokens).
- Forms show errors next to the field (`FormTextInput` already does).

## 11. Data, network & security
- **Screen → service (`src/data`) → `api()`.** Screens never know URLs or call `fetch`.
- **Validate API responses with Zod:** `api('/items', { schema: z.array(ItemSchema) })`.
- **Visible, recoverable errors:** `ErrorState` with `onRetry`, translated human messages (no stack traces).
- **No secrets on the client:** every `EXPO_PUBLIC_*` var and the whole web bundle are public.

## 12. Testing
- Jest (`jest-expo`) + React Native Testing Library. Reanimated is mocked by `src/test/reanimated-mock.ts` (the official 4.7 mock crashes under jest-expo): animations resolve instantly. Tests next to the code in `__tests__/` (`*.test.ts(x)`), written in English.
- **RNTL v14: `render` and `fireEvent` are async → always `await`.** Use `await renderWithProviders(<X />)` from `@/test/render` (Paper, store, toast).
- Query like a user (`getByText`, `getByRole`, `getByLabelText`); testID only when needed.
- Minimum per new feature: one test for the schema / pure logic and one for the main component.
- `src/i18n/__tests__/i18n.test.ts` enforces key parity across locales: keep it passing.

## 13. Structure
- `src/app/` (Expo Router). `_layout.tsx`: providers + `ErrorBoundary` + language sync + **protected routes** (`Stack.Protected` with `guard` + `redirectTo` = route **name**).
  - Public: `(tabs)/index` (catalog), `(tabs)/cart`, `(tabs)/profile`, `product/[id]`, `thank-you`, `terms`, `privacy`, `+not-found`. Guests only: `login`, `register`, `forgot-password`. Signed in: `edit-profile`.
- `src/components/`: `products/` (cards, grid, toolbar, filters, stepper, recommendations), `ui/` (Screen, Section, Sheet, ConfirmDialog, states, skeletons), `form/`, `motion/`, `navigation/`, `profile/`.
- `src/config/` (brand, env, pwa) · `src/i18n/` · `src/constants/` (theme, paper-theme) · `src/data/` (catalog, product, product-query, recommendations, cart, auth, store) · `src/hooks/` · `src/lib/` (api, errors, schemas, format, color, storage, logger, share, pwa) · `src/test/` (render helper, Reanimated mock).

## 14. Workflow
- Expo SDK 58, TS 6, Zod 4, i18next 27 and RNTL 14 changed APIs: when in doubt, `npx @expo/agent-cli docs:search` or the official docs; don't trust memory.
- Install packages with `npx expo install <pkg>` (dev deps: `npx expo install <pkg> -- --dev`, then verify they landed in `devDependencies`).
- **Before calling anything done:** `npm run check` (tsc + lint + tests) and `npm run build:web`. Confirm no non-English text slipped into code (e.g. `grep -rnP "[áéíóúñ¿¡]" src --exclude-dir=locales`). Check the UI in the browser at the 3 widths and in both languages.
- **Dependencies & supply chain:** `npm run security` (`scripts/security-check.mjs`): npm audit (high+ in production deps, critical anywhere), registry signatures, lockfile sources (registry.npmjs.org + integrity only), an allowlist of packages with install scripts, and OSV `MAL-*` known-malware advisories (CI downloads `osv-scanner`). `.github/workflows/security.yml` runs it on push/PR and daily. A new dependency with an install script fails until someone reads what it runs and adds it to `INSTALL_SCRIPT_ALLOWLIST`. Nothing detects a true 0-day: prefer few, well-known dependencies.
- Formatting: Prettier with the repo's `.prettierrc.json` (single quotes, 120 columns): `npm run format` / `format:check`. CI (`.github/workflows/ci.yml`) runs format check, `npm run check` and `build:web` on every push/PR.
- Small commits with clear English messages.
- Log every relevant decision and every correction made to AI output in `NOTES.md`.
- Deploy: every push to `main` is published by Vercel. It's an SPA (`web.output: "single"` + rewrites in `vercel.json`).
