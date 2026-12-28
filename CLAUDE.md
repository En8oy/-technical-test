@AGENTS.md

# Skeleton: mobile + web app (Expo SDK 58 + React Native Web)

> **IMPORTANT: ALL CODE MUST BE WRITTEN IN ENGLISH.** No exceptions: identifiers, file and folder names, comments, JSDoc, tests, commit messages, branch names and repo docs. Non-English text is only allowed as translations inside `src/i18n/locales/*.ts`.

Reusable base to quickly build an app that runs on iOS, Android and web, and ships as a static website. **Reuse what exists before creating something new.** The included pages are templates: replace their sample content with the project's. Follow EVERY rule in this file without being asked.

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
| Push notifications | `src/lib/push(.web).ts` (platform) · `src/data/push.ts` (backend) · `usePushNotifications()` | calling `expo-notifications` / `PushManager` from screens |
| Form validation | `src/lib/schemas.ts` (Zod; messages = i18n keys) | manual validation in components |
| HTTP calls | `src/lib/api.ts` (`api()` / `fetchJson` / `fetchJsonWithHeaders`) | raw `fetch` in screens |
| CRUD resources (list/get/create/update/delete) | `createRepository()` in `src/data/repository` → one file per resource (`src/data/items.ts`) | screens calling `api()` for collections |
| Which backend (mock / REST / Supabase) | `EXPO_PUBLIC_DATA_SOURCE` (+ `EXPO_PUBLIC_SUPABASE_*`) via `env.ts` | `if (useMocks)` branches in screens |
| Motion (durations, stagger, spring) | `Motion` tokens in `src/constants/theme.ts` + `src/components/motion` | magic numbers in `withTiming` |
| Errors | `src/lib/errors.ts` (`AppError(key, params)`, `errorMessage(e)`) | `throw new Error('sentence')` |
| Services / data | `src/data/*.ts` (repositories + async functions) | data logic inside screens |
| Cart / favorites | `useAppStore()` (`cart`, `cartCount`, `addToCart`, `favorites`, `toggleFavorite`); pure helpers in `src/data/cart.ts` | |
| Web tab titles + social preview | Screen `title` option (`useDocumentTitle`) · `pwa:generate` writes OG meta + `og-image.png` from brand | `document.title` in screens |
| Roles & permissions (who can do what) | `src/config/access.ts` (`ROLES`, `PERMISSIONS`, `DEFAULT_ROLE`) · `useAccess()` · `<Can>` | `user.role === 'admin'` checks in components |
| Demo accounts (one per role) | `brand.demoUsers` | |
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

## 3. PWA & push notifications
- **PWA** (web): `public/index.html` (Expo template: manifest + Apple tags), `public/sw.js` (service worker, registered by `src/lib/pwa.web.ts`), manifest + icons generated from `brand.ts` before `web` / `start` / `build:web`.
  - Caching is conservative on purpose: navigations are network-first (cached shell only offline); only content-hashed `/_expo/static/*` and exported `/assets/*` are cache-first. **Bump `CACHE_VERSION` in sw.js when you change it.** Never cache API responses there.
  - Install button: `useInstallPrompt()` (Chrome/Edge/Android; Safari users use Share → Add to Home Screen).
- **Push**: one API for all platforms, `src/lib/push.ts` (iOS/Android, `expo-notifications` → Expo push token) and `src/lib/push.web.ts` (Web Push + `sw.js`). Screens use `usePushNotifications()` (support, permission, enable/disable, sendTest).
  - Keys: `EXPO_PUBLIC_VAPID_PUBLIC_KEY` (web) and `EAS_PROJECT_ID` (native, read by `app.config.ts`). Without them push degrades to **local notifications only** (`support === 'local-only'`).
  - Backend contract in `src/data/push.ts`: `POST/DELETE /push/devices` with the `PushRegistration`; payload `{ title, body, url }`. Taps open `url` (in-app paths only, via `safeRoute`).
  - Remote push on Android needs a development build (not Expo Go). The VAPID **private** key lives only on the server.

## 4. Data layer (provider-agnostic)
- **One definition per resource, three backends:** `createRepository<T, Input>({ schema, searchFields, mock, rest, supabase })` (see `src/data/items.ts`). `EXPO_PUBLIC_DATA_SOURCE` = `mock` (default with `USE_MOCKS=true`) | `rest` | `supabase`. Screens never change.
  - `mock`: persisted in storage, search/filter/sort/pagination in memory, simulated latency.
  - `rest`: contract documented in `repository/rest.ts` (`GET ?q&page&pageSize&sort=field:dir&<field>=a,b` → `{ items, total }`, `GET/PATCH/DELETE /:id`, `POST`). Responses validated with the Zod schema.
  - `supabase`: PostgREST over `fetch` (no SDK). Table columns = field names. The anon key is public: **enable RLS**.
- `ListQuery` = `{ search, filters, sort, page, pageSize }`; filters are equality, or "one of" for arrays (`{ id: favoriteIds }`).
- **Hooks:** `useInfiniteList(repo, query)` (items, loading, loadMore, refresh, reload; for `GridList` `onEndReached`) and `useRepositoryItem(repo, id)`. Both refetch automatically after any create/update/remove (`repo.subscribe`): no manual cache invalidation.
- New resource: Zod schema + `createRepository` in `src/data/<name>.ts`, form schema in `schemas.ts`, screens copied from Explore / Details / `items/new` / `items/[id]/edit`.

## 5. Roles & permissions
- **Ask for permissions, never for roles.** `src/config/access.ts` maps each permission to the roles that have it (`'items.manage': ['admin']`). Moving a feature between roles = one line there.
- **In components:** `const { can, role } = useAccess(); can('cart.use')`, or `<Can permission="items.manage">…</Can>` (optional `fallback`).
- **Routes:** wrap role-only screens in `Stack.Protected guard={can('…')} redirectTo="(tabs)"` (root layout) or `Tabs.Protected guard={…} redirectTo="index"`. For tabs also set `href: null` when not allowed (hides the button; our sidebar/top bar skip hidden tabs via `visibleTabs`).
- **Role-specific screens:** one route that renders per permission (Home → `AdminDashboard` / `CustomerHome` in `components/dashboards/`), not one route per role.
- **Data visibility:** pass role-dependent filters to the repository (Explore: non-managers only get `active: true`).
- `User.role` comes from auth (mock: `brand.demoUsers` + `DEFAULT_ROLE` for sign-ups; old sessions without a role fall back to `DEFAULT_ROLE`).
- **The client only hides UI.** The backend MUST enforce the same rules (API authorization / Supabase RLS policies by role).
- New role: add it to `ROLES` + i18n `roles.<role>` + the permissions it gets (+ a demo user). New permission: add the key, then use it.

## 6. Mandatory stack: ALWAYS use it
- **UI: React Native Paper (MD3).** `Button`, `TextInput`, `Card`, `List.Item`, `Chip`, `Searchbar`, `Dialog` + `Portal`, `SegmentedButtons`, `Avatar`, `Icon`, `IconButton`, `Text` with `variant`. Don't hand-roll buttons, inputs or cards. Don't use shadcn, Tamagui or NativeWind.
- **Logo:** `<Logo />` (`@/components/logo`). **Icons:** MaterialCommunityIcons names.
- **Forms:** react-hook-form + **Zod 4** + `zodResolver`. Schema in `schemas.ts`, type via `z.infer`. Submit with `onPress={() => onSubmit()}` (passing `handleSubmit` directly fails the typecheck). Form kit (`@/components/form`), every field takes `control`, `name`, `label` and translates Zod keys:
  - `FormTextInput` (text/password/multiline) · `FormNumberInput` (value is a `number`; `prefix={currencySymbol()} decimals={2}` for money, `step` for quantities) · `FormSelect` (options in an animated sheet; search when > 8) · `FormDateInput` (`'YYYY-MM-DD'`, own `Calendar`) · `FormRadioGroup` (2–4 options as cards) · `FormChips` (multi, `string[]`) · `FormSwitch` · `FormCheckbox` · `FormImagePicker` (URI; data: URI on web).
  - Custom fields: reuse `FieldMessage` + `useFieldShake` + `PickerTrigger`. `<ItemForm>` is the reference.
  - Zod 4: `z.email()`, `z.url()` (not `z.string().email()`); custom messages as a string or `{ error }`.
- **Overlays:** `Sheet` (bottom sheet on phones, dialog on wide) for pickers/filters; `ConfirmDialog` (`tone="danger"`) for delete/sign out. Don't hand-roll `Modal`s or Paper `Dialog`s for these.
- **Global state:** `useAppStore()`. Add state following the 3 steps in the `store.tsx` header comment.
- **Toast:** `useToast()` → `toast(t('profile.updated'))` or `toast({ message, action })`.
- **Async data:** `useAsync(fn, deps)` → {data, loading, error, reload, refresh, refreshing} (errors are already logged).
- **Loading = skeleton, not spinner:** `SkeletonGrid` (+ `SkeletonSearchHeader`), `DetailSkeleton`, `DashboardSkeleton`, or a custom one with `SkeletonGroup` + `Skeleton` (`width`, `height`, `circle`, `aspectRatio`) + `SkeletonText`. Errors/empty: `ErrorState message={errorMessage(error)}` and `EmptyState`.
- **Motion:** use `@/components/motion` + hooks, never ad-hoc animations:
  - `FadeInView` (enter fade/rise, `index` for stagger; `GridList` already staggers items), `PressableScale` (press/hover scale for cards and tiles), `usePop` (feedback: favorite, badges), `useShake` (errors; form fields already shake on failed submit).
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
- Card lists: `GridList` + `MediaCard`. Details on `isWide` = 2 columns. Auth: `AuthShell`.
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
- **Lists are always virtualized** (`GridList` / `FlatList`); never `.map` long lists inside a `ScrollView`.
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
- Mocks and the real API share signatures: repositories switch with `env.dataSource`; other services (auth, push) with `env.useMocks`.

## 12. Testing
- Jest (`jest-expo`) + React Native Testing Library. Reanimated is mocked by `src/test/reanimated-mock.ts` (the official 4.7 mock crashes under jest-expo): animations resolve instantly. Tests next to the code in `__tests__/` (`*.test.ts(x)`), written in English.
- **RNTL v14: `render` and `fireEvent` are async → always `await`.** Use `await renderWithProviders(<X />)` from `@/test/render` (Paper, store, toast).
- Query like a user (`getByText`, `getByRole`, `getByLabelText`); testID only when needed.
- Minimum per new feature: one test for the schema / pure logic and one for the main component.
- `src/i18n/__tests__/i18n.test.ts` enforces key parity across locales: keep it passing.

## 13. Structure
- `src/app/` (Expo Router). `_layout.tsx`: providers + `ErrorBoundary` + language sync + **protected routes** (`Stack.Protected` with `guard` + `redirectTo` = route **name**).
  - Private: `(tabs)/index` (per-role home: admin dashboard / customer home), `(tabs)/explore` (list: search, filters, sort, infinite scroll, FAB), `(tabs)/cart` (cart with badge; customers only), `(tabs)/profile` (theme + language), `details/[id]` (details: cart, favorite, edit, delete), `items/new` + `items/[id]/edit` (`ItemForm`; `items.manage` only), `edit-profile`.
  - Guests only: `login`, `register`, `forgot-password`. Public: `terms`, `privacy`, `+not-found`.
  - New private screen: create the file and register it inside `Stack.Protected guard={isAuthed}`. New tab: `(tabs)/_layout.tsx`.
- `src/components/`: `ui/` (Screen, PageTransition, Section, GridList, Sheet, ConfirmDialog, states, skeletons), `form/` (form kit), `motion/`, `items/` (ItemCard, ItemForm, ExploreToolbar, FavoriteButton, CartLineRow), `dashboards/` (AdminDashboard, CustomerHome, Greeting, StatCard), `can`, `navigation/` (WideTabBar, sidebar/, top-bar/, palette, NavBadge), `profile/`, `logo`, `media-card`, `auth-shell`, `auth-header`, `legal-page`, `screen-skeletons`, `toast`, `app-error`.
- `src/config/` (brand, env, access, pwa) · `src/i18n/` · `src/constants/` (theme, paper-theme) · `src/data/` (repository/, items, dashboard, cart, auth, push, store) · `src/hooks/` · `src/lib/` (api, errors, schemas, format, color, storage, logger, image-picker, push, pwa) · `src/test/` (render helper, Reanimated mock).

## 14. Workflow
- Expo SDK 58, TS 6, Zod 4, i18next 27 and RNTL 14 changed APIs: when in doubt, `npx @expo/agent-cli docs:search` or the official docs; don't trust memory.
- Install packages with `npx expo install <pkg>` (dev deps: `npx expo install <pkg> -- --dev`, then verify they landed in `devDependencies`).
- **Before calling anything done:** `npm run check` (tsc + lint + tests) and `npm run build:web`. Confirm no non-English text slipped into code (e.g. `grep -rnP "[áéíóúñ¿¡]" src --exclude-dir=locales`). Check the UI in the browser at the 3 widths and in both languages.
- **Dependencies & supply chain:** `npm run security` (`scripts/security-check.mjs`): npm audit (high+ in production deps, critical anywhere), registry signatures, lockfile sources (registry.npmjs.org + integrity only), an allowlist of packages with install scripts, and OSV `MAL-*` known-malware advisories (CI downloads `osv-scanner`). `.github/workflows/security.yml` runs it on push/PR and daily. A new dependency with an install script fails until someone reads what it runs and adds it to `INSTALL_SCRIPT_ALLOWLIST`. Nothing detects a true 0-day: prefer few, well-known dependencies.
- Formatting: Prettier with the repo's `.prettierrc.json` (single quotes, 120 columns): `npm run format` / `format:check`. CI (`.github/workflows/ci.yml`) runs format check, `npm run check` and `build:web` on every push/PR.
- Small commits with clear English messages.
- Log every relevant decision and every correction made to AI output in `../NOTES.md`.
- Deploy: `npm run deploy` (export + vercel --prod). It's an SPA (`web.output: "single"` + rewrites in `vercel.json`).
