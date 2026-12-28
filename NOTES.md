# Build notes

How this app was built with AI: what was asked, what was decided, and what had to be corrected.

## Starting point

- The project started from a reusable Expo skeleton (iOS, Android and web) prepared **before** the challenge. It already included auth, roles, i18n, a data layer with mock data, a form kit, a PWA setup and CI.
- Everything after the "Challenge start" commit was built during the 2-hour session (started around 11:03).
- Live app: https://technical-test-stonks6.vercel.app

## Tools

| Tool | Used for |
|---|---|
| Claude Code (Opus 5.6) | Setup, code, tests, browser checks and deployment verification |
| Headless Chrome with phone emulation | Checking every screen as a shopper would see it |

### How the work was split

- **Two workflows, one main agent each:** one for shoppers (guests and signed-in customers) and one for the admin. Each agent follows spec-driven development (SDD): the spec comes first, then the code. Each one also orchestrates its own subagents.
- **Separate workspaces:** the shopper work happens in the main checkout and the admin work in its own git worktree and branch, merged into `main`. This lets both advance at the same time without editing the same files.
- **One overlap:** two sessions working in the main checkout started the "Install app" button at the same time, and one briefly overwrote four files of the other. They were restored, and one session finished the button.

## Preparation log (before the challenge)

- Installed from the lockfile and checked the app in a real browser with the admin demo account, not only with tests.
- First push went out after format, typecheck, lint, tests and the web build passed. CI and Security workflows passed too.
- The deployed site looked fine while signed in to Vercel, but a request without a session was redirected to the Vercel login. Vercel Authentication was turned off, and access was checked again without a session.
- `EXPO_PUBLIC_SITE_URL` was first created as a secret and Vercel rejected it. `EXPO_PUBLIC_*` values are public by design, so it was changed to `config`.

## Challenge

### Scope

- **Problem:** help someone find the right SSD on a phone and buy it without surprises.
- **Must have:** catalog, search, filters, sorting, detail, persistent cart that respects the stock, clear loading / empty / error states.
- **Added:** upsell and downsell, thank-you page, shareable product links (the optional extra).
- **Also added:** card payment with Stripe in test mode. No real money moves, and the demo order still works without it.
- **Left out:** real charges, addresses and real accounts. The store says that it is a demo before and after ordering.
- **Discarded for this delivery:** package tracking for signed-in customers (packing, shipped, completed). It would make following an order more intuitive, but there is no backend to provide the real status. It is a next step once there is one.

### What the data said before designing

- 246 of the 247 products are SSDs, so categories would be useless. Capacity, form factor and connection are what tells them apart.
- 69 products (28%) are sold out. They stay visible but always go last.
- Only 1 product has a discount: an "Offers" section would have been empty.
- The API ignores search parameters and has no product or related-products endpoint.

### Decisions

Most important first: from the architecture to the brand.

#### 1. Architecture and data

| Decision | Alternatives | Why |
|---|---|---|
| Load the full catalog in 3 parallel requests and search in memory | Infinite scroll against the API | Search and filters must cover all 247 products, and the API can't do it. The first 100 show without waiting for the rest |
| Validate and type the data the app receives from the API with Zod | — | Good practice: wrong data is caught when it arrives, and the types come from the same schema. An invalid product is skipped and logged instead of breaking the catalog |
| Cart in React Context, saved on the device | — | Every screen shares the same cart without another state library, and it survives closing the page |
| Cart keeps a snapshot but shows live price and stock | Trust the saved cart | Price and stock can change between visits; the cart says what changed |
| Virtualized grid | Render everything | Only the cards near the screen are mounted |
| Lazy loading for the product photos | Converting them to a lighter format such as AVIF | The photos come from the API's server, so converting them is not this app's job. They load as they get close to the screen (`expo-image` does it by default on web) |

#### 2. Payments, sales and tracking

| Decision | Alternatives | Why |
|---|---|---|
| Stripe as the payment gateway, on Stripe's own page and through one server function | A card form inside the app, or a second gateway | It is well documented and quick to implement, which mattered with the time left, and its test cards show different results (approved, declined, expired). Card data never touches this app. The function takes prices and stock from the catalog, not from the browser, only accepts test keys, and confirms the payment with Stripe before the order is confirmed |
| Sales funnel: product list, cart, upsell, downsell when it applies, and a thank-you page | — | Maximize sales: customers often don't know about offers or related products, and a relevant offer during the purchase is more likely to be accepted |
| Recommendations only if they fit the same slot | "Similar price" | A cheaper drive that can't be installed is no help |
| Do the tracking with a marketing event detector that captures custom events, such as time spent on each product and how many people viewed a product | A tracking structure backed by our own database model | There is no database model available. The events give administrators and management the data to decide what to do with each product, for example restocking more or less depending on demand. |

#### 3. Access and distribution

| Decision | Alternatives | Why |
|---|---|---|
| No sign-in needed | Skeleton's login wall | Reviewers and shoppers must get in directly |
| Demo sign-in buttons for customer and admin on the same sign-in screen | Separate sign-in screens for customers and admins, without demo buttons | This is a technical test, not a public product: reviewers can get into both roles with one tap. In a real product I would remove the buttons and separate the two sign-ins |
| Offer the store as an installable PWA (support already came with the skeleton) | — | Reviewers can open the URL, install it and see how it would look and work as an app |
| "Install app" button in the header, with steps for iPhone, Android and computer | A landing page to install the app and show seasonal offers (Buen Fin, Christmas, end of year, January) | This is an app, and customers should get to the products faster. Seasonal marketing fits better as a small banner |
| Keep terms and conditions and privacy pages (they came with the skeleton; the privacy text was updated for the analytics) | — | Any online business needs them to pass validations |

#### 4. Shopping experience

| Decision | Alternatives | Why |
|---|---|---|
| Quick filters on the product list | — | The API offers practically only SSDs, so customers need a fast way to narrow down what they want |
| 960 GB and 1 TB share one filter | One filter per exact value (16) | They are the same choice for a shopper |
| "Recommended" weighs rating by number of reviews | Sort by average | One 5.0 review should not beat a 4.8 with 300 |
| Add to the cart and set the quantity directly on each product card, without leaving the list | — | UX: customers can keep browsing and see more products |
| Product page: choose the quantity, add, then "Go to cart" | Adding jumps straight to the cart | Shoppers stay next to the upgrade and the cheaper option. What is already in the cart counts against the stock, and the page says when the maximum is reached |
| 2 columns on phones | 1 large card per row | Drives are chosen by comparing them |
| Use a top header for navigation | A sidebar | There are few options and the challenge doesn't require more filters. If products had tags, more filters, more categories or sections, a sidebar would be the better choice. |
| Appearance (system, light, dark) and language (Spanish, English) settings in the account screen (they came with the skeleton) | — | Any app should have them, and the settings screen leaves room to grow |

#### 5. Brand

| Decision | Alternatives | Why |
|---|---|---|
| Cyberpuerta's name and logo, with a "Demo" tag and a "not the official site" notice (it started as an own brand, Voltio) | Keep an own brand | The user chose the brand of the company the test is for. The tag and the notice keep it from passing as the official site. |

### Corrections to AI output

| What the AI produced | What was wrong | Fix |
|---|---|---|
| HTTP client from the skeleton | It sent `Content-Type` on every GET, which makes browsers send an extra CORS request | Sent only when there is a body |
| Product image component | Every photo was blank on web (height 0). Tests passed; only the browser showed it | Explicit size |
| Short product names | The 1 TB and 2 TB versions of a drive looked the same in the cart | The name always includes the capacity |
| Upsell in the cart | With 2 units it showed the price difference of one | The difference covers every unit |
| Compatibility rule | It suggested the Adata SC750, a portable USB drive that the API lists as internal M.2 | Corrected by SKU, and upgrades can't be slower |
| Speed parsing | "1.000MB/s" was read as 1 | Thousands separators handled and tested |
| Search | "pcie 5" returned 117 products because "5" matched almost anything | The generation is matched as one term |
| Header outside the tabs | On wide screens the product page replaced the store header, so navigation and sign-in disappeared. I noticed it while using the site | The store header stays on every page, with a sign-in button |
| Template cleanup | It removed the admin role together with the sample screens, and the metrics needed it | Admin sign-in restored: it opens the stats directly |
| Analytics settings | A mistyped PostHog key would have stopped the whole store from opening | An invalid key only turns PostHog off |
| Install steps | The step numbers were white on white: the color meant for text on blue buttons. Tests passed; a screenshot showed it | Uses the brand color |
| Stripe request | It used `payment_method_types`, which Stripe removed in September 2026. The tests with a simulated Stripe passed; the first request to Stripe failed | Uses the new parameter, and the API version is pinned |
| Return from a failed payment | The page title said "Order confirmed" above the error, and the message was a generic server error, which invited people to pay twice | Neutral title, and a message that asks to retry the check instead of paying again |
| Filter panel | Dozens of options with 0 results | Hidden unless selected |

### Verification

- 121 automated tests: search, stock limits, cart changes, recommendations, payments, partial API failures and out-of-order responses.
- Whole purchase flow in emulated phone size, plus tablet and desktop, light and dark. Not tested on a physical phone or as a native build.
- Scrolling through the catalog (desktop computer, development build): 16.6 ms median frame, 24.5 ms at the 95th percentile, at most 51 cards mounted.
- A complete payment on Stripe's test page with card 4242 4242 4242 4242: the order was confirmed with Stripe and the cart was emptied.
- Payment errors, checked in the browser. The cart is kept in all of them:
  - On Stripe's page: declined, not enough funds, expired card, wrong CVC and the bank's confirmation step. Test cards are in the README.
  - In the store: stock changed, server or connection down, going back without paying, unpaid order and payment that can't be confirmed.
- The API's `slow`, `empty` and `error` modes, including recovery with "Retry". They can be opened with `/?simulate=error`.

### Known limitations and next steps

- Paying checks the stock again on the server, but nothing reserves it: that needs a database. Demo orders only use the stock from when the catalog loaded.
- An order is created when the shopper returns from Stripe. If they close the tab first, the payment exists in Stripe but not in the app: a real store needs Stripe's webhooks.
- The catalog is not stored for offline use; only the cart is.
- With thousands of products, search and filters should move to the API.
- **Cart on another device (not implemented for lack of time):** let shoppers continue their cart on another computer. The first idea was to recognize them by the custom events and the IP address. An IP can be shared by many people, so signing in and saving the cart on a server is safer.
- **Time zone (not implemented for lack of time):** orders may come from outside Mexico, so the settings would keep the store's default time zone and the shopper's own.
- **Currency (not implemented for lack of time):** an online store that sells abroad needs prices in the shopper's currency. Prices are only in Mexican pesos today.
- **Notifications (not implemented):** a basic feature that belongs in the same settings screen.
- Larger product photos use a URL pattern the API doesn't document. If one fails, the app uses the photo the API gives.

## Shopper analytics (built in a separate branch)

- **How to see it:** Sign in → "Entrar como admin (ver métricas)". The panel shows the activity of the same device, so browse and place a demo order as a guest first.
- **Goal:** let the admin see which products attract shoppers, which upsells and downsells work, and which carts are abandoned.
- **Guests are anonymous:** a random id saved on the device. No sign-in, name or email is sent. The privacy notice was updated because it said that no data left the device.
- **Two destinations:** the in-app panel (`/admin`) only knows this device. PostHog receives every shopper's events over HTTP, without an SDK. Showing PostHog's data inside the app needs a private key, so it needs a server.
- **Alternatives discarded:** Cloudflare Web Analytics has no custom events. SQLite on the device has the same one-device limit, and on a server it needs hosting.
- **Definitions:** a cart is abandoned after 30 minutes without activity. An offer is accepted when the shopper switches to it in the cart, or opens it and then adds that product. An offer counts as shown when its screen is open, even if it is below the fold.
- **Limits:** the admin account is a demo, its password is in the bundle, and the panel is only hidden, not protected. Ad blockers can stop some events from reaching PostHog.
- **Verified in the browser:** guest journey with a downsell, an upsell and an order. PostHog answered 200 to all 16 events. Guests that open `/admin` go to the sign-in screen, and the admin's own browsing is not counted.
- **Separate admin area:** the first version showed the admin the same navigation as a shopper, with Catalog and Cart. Now the admin has its own tabs (Stats, Products, Events, Account), and store routes send the admin to `/admin`. Products is read-only because the catalog API can't be edited.
- **Metrics per product:** the first admin area only had general events. Products is now the store catalog (same search and filters) with metrics on each card. Opening one shows its own numbers, funnel, offers, abandoned carts and activity. Events can be filtered by product. Why: anyone who wants specific events, such as purchases, can pick the product and see its results right there.
- **Brand colors:** blue `#0231CC` and lime `#BAFC00`, chosen by the user. Lime on white has a contrast of 1.2, so it is only used behind dark text (offer tags) or on the blue (logo). Dark mode uses a lighter blue because the exact one can't be read on black. A test checks the contrast of both palettes.
- **Order feedback:** confetti (`canvas-confetti`) and a chime (`expo-audio`) when the order is placed, so the shopper knows it worked. It also works as a thank-you from the company: a small emotional reward that makes buying feel good. They run when the order is placed or when Stripe confirms the payment, so reloading doesn't repeat them. After Stripe, the browser may mute the chime. No confetti with "reduce motion", and native apps only get the sound. The chime was generated with ffmpeg, so it needs no license.
- **Cart count:** the header and the cart counted units, so five of the same drive looked like five products. They now count different products. The units show in the quantity of each line, and on the product page as a text instead of a number in "Go to cart".
- **Signing out goes to the catalog:** it used to leave the customer on the account page. The three sign-out buttons share `useSignOut`.
- **Renamed from Voltio to Cyberpuerta:** the user asked for the name of the company the test is for. This replaces the "own brand" decision above. To keep it from looking official, the header says "Demo", and the sign-in screens, the legal texts and the link preview say it is a technical test.

## State, storage and validation

**Cart**
- **In memory:** React Context + `useState` (`src/data/store.tsx`) shares the cart with every screen. The state is small, so Redux or Zustand would add little.
- **Saved on the device:** AsyncStorage (`src/lib/storage.ts`), which is `localStorage` on the web and the phone's storage in native apps. The catalog API is read-only and buying needs no sign-in, so there is no server cart.
- **Checked when shown:** `useCart` compares the saved lines with the live catalog and tells the shopper when price or stock changed.
- **Limits:** the cart stays in one browser and isn't tied to the account. A real store would keep it on a server and check price and stock again at payment.

**Types and Zod**
- **Zod where outside data comes in,** because it has to be checked while the app runs: API responses (an invalid product is skipped, the rest still loads), forms (with react-hook-form) and environment variables.
- **Form types are inferred** from the schemas with `z.infer`, so they aren't written twice.
- **TypeScript only** for data the app creates itself: the parsed `Product`, the cart, orders and analytics events.
- **Known gap:** data read from the device storage isn't validated with Zod. Broken JSON falls back to the initial value, but a wrong shape would be accepted. Next step: validate it when it is read.
