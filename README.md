# TEB Bank – E-Banking & Mobile Banking System

> **Educational simulation inspired by TEB.** This is a student project, not an official TEB
> application, and it is not affiliated with or endorsed by the bank. It uses no official TEB logo
> or assets. The customer (Arta Berisha), accounts, cards, IBANs, companies and transactions are
> all fictional. The project does not connect to any real bank,
> payment processor or financial API, and no real money moves. The login is a **client-side
> demonstration only** and is **not secure** for real banking.

**Live demo:** https://projekti-ebanking-student.vercel.app/

A front-end university project with two separate applications for the same bank (TEB, as the
project concept) and one fictional customer:

| URL         | Application        | Designed for                              |
|-------------|--------------------|-------------------------------------------|
| `/`         | Landing page       | Detects screen width and recommends a version (it never blocks a manual choice) |
| `/mobile/`  | **Mobile Banking** | Phones (320–480 px), bottom navigation, step-by-step flows |
| `/desktop/` | **Internet Banking** | Laptops, desktops and tablets (768–1920 px), sidebar, tables, charts |

Both apps share data, business logic and translations, but each has its own entry point,
pages, navigation, layout, CSS, login and dashboard. A transfer made in one app appears
immediately in the other (even in another open tab), via `localStorage` and the `storage` event.

## Demo login

| Username | Password   |
|----------|------------|
| `demo`   | `demo1234` |

The credentials are shown on both login screens ("Fill in demo credentials").
Only `{ username, loggedInAt }` is stored as the session; the password is never stored.

## Running the project

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev       # development server: http://localhost:5173/
npm run build     # production build in dist/
npm run preview   # serves the production build
```

## Technologies

Allowed and used: **HTML5, CSS3, JavaScript (ES6+), React with JSX**.
Vite and npm are used only as development/build tools.

Not used: TypeScript, any backend (Node/Express, PHP, Python, Java, C#), SQL, Next.js,
Tailwind, Bootstrap, MUI, UI component libraries, chart libraries, Firebase/Supabase.
Charts are drawn with the Canvas API and a CSS `conic-gradient`; icons are inline SVG.

## Features

**Shared (both apps)**
- Demo login with validation, show/hide password, logout (in both apps at once), redirect to login when signed out
- 3 accounts in EUR; all money stored as **integer cents** (no floating-point errors)
- 34+ transactions (dates relative to today, so monthly statistics stay current)
- Transfers: required fields, amount > 0, amount ≤ balance, no transfer to the same account,
  IBAN format check, protection against double submission (button lock + request-id idempotency)
- Internal transfers are excluded from income/expense analytics
- Cards: freeze/unfreeze (with confirmation), online & international payment toggles, spending limit with range check, masked numbers (last 4 digits only)
- Bill payments: electricity, water, internet, mobile, other (fictional companies); paying an upcoming bill marks it as paid
- Beneficiaries: add (validated), remove (with confirmation), favourite
- Notifications: unread counter, mark one/all as read, delete; texts re-translate when the language changes
- Profile edit with validation, light/dark theme, Albanian/English (translation objects), hide balances, reset demo data
- Analytics computed dynamically: income, expenses, savings, savings rate, category breakdown, monthly trend

**Mobile Banking – 15 screens**
Welcome, Login, Home, Accounts (+ account detail), Transactions (search, filter sheet, grouped by day),
Payments hub, Transfer (Select account → Recipient → Amount → Review → Confirm → Receipt),
Receipt, Bill payment (3 steps), Cards, Card management, Notifications, Beneficiaries, Profile, Settings, Help.
Fixed bottom navigation: Home / Accounts / Payments / Cards / Profile. Touch targets ≥ 44 px.

**Internet Banking – 16 pages**
Login, Dashboard, Accounts, Account details, Transactions, Domestic transfer, Internal transfer,
Bill payments, Beneficiaries, Cards, Financial analytics, Statements, Notifications, Profile, Settings, Help.
Sidebar navigation (drawer under 1100 px), header with transaction search, breadcrumbs,
notification and profile dropdowns, sortable tables with pagination, **CSV export**,
canvas bar/line charts, donut chart, quick-transfer form, upcoming payments, printable statements.

## Project structure

```
index.html, mobile/index.html, desktop/index.html   – three entry points (Vite multi-page build)
public/                                            – favicon, logo and illustration (SVG)
src/
  landing/        LandingPage.jsx, landing.css      – version chooser
  mobile/         App.jsx, layouts/, components/, pages/ (15 screens), styles/
  desktop/        App.jsx, layouts/, components/, pages/ (16 pages), styles/
  shared/
    data/         fictional initial data (user, accounts, transactions, cards, …)
    services/     bankService.js (pure business rules), analytics.js, auth.js,
                  storage.js, transactionFilters.js
    hooks/        useBank, useAuth, useHashRoute, usePreferences, useRequestId
    utils/        money, dates, validation, csv, format, ids, display
    translations/ sq.js, en.js, index.js
    components/   Icon.jsx (inline SVG icon set)
    styles/       tokens.css (design tokens, light/dark themes)
```

Business rules live in plain functions (`bankService.js`) that receive the current state and
return `{ ok, state }` or `{ ok: false, errorKey }`. React components only display data and
call these functions through the `useBank` hook, which saves the state to `localStorage`.

## Course mapping – *Fundamentals of Web Development* (Connolly & Hoar, 3rd ed.), chapters 1–11

The table links each chapter's topic area to where it is applied in this project.
Check chapter titles against your course syllabus; no quotations or page numbers are given.

| Ch. | Topic area | Where it is applied |
|-----|-----------|---------------------|
| 1 | Introduction to web development (client/server, front end vs back end, the role of the browser) | Front-end-only architecture; README disclaimer on why client-side auth is not secure; `src/shared/services/storage.js` replaces a server/database |
| 2 | How the web works (URLs, HTTP requests, domains, hosting, static assets) | Three URLs (`/`, `/mobile/`, `/desktop/`) as separate HTML documents in `vite.config.js`; static assets in `public/`; hash-based routes (`useHashRoute.js`) that work on any static host |
| 3 | HTML fundamentals and semantic structure | `index.html` files with `lang`, meta viewport and description; semantic `header`, `nav`, `main`, `aside`, `section`, `article`, `footer`, `figure/figcaption` (`LandingPage.jsx`, `DesktopLayout.jsx`, `MobileLayout.jsx`); heading hierarchy; skip link |
| 4 | CSS fundamentals: selectors, cascade, specificity, box model, colours, typography | `src/shared/styles/tokens.css` (custom properties, reset, `[data-theme='dark']` override); class, attribute, pseudo-class (`:hover`, `:focus-visible`, `:checked`, `:has()`) and pseudo-element selectors across all CSS files |
| 5 | HTML tables and forms | Desktop tables with `caption`, `thead/tbody/tfoot`, `scope`, `aria-sort` (`TransactionsTable.jsx`, `StatementsPage.jsx`, `AccountsPage.jsx`); forms with `label for`, `fieldset/legend`, `select`, radio, checkbox, range, textarea, client-side validation (`utils/validation.js`) |
| 6 | Web media | SVG logo, favicon and illustration (`public/`); inline SVG icon system (`Icon.jsx`); Canvas 2D charts with `devicePixelRatio` scaling (`CanvasChart.jsx`); text alternatives (`alt`, `aria-label`) |
| 7 | CSS layout and responsive design | Flexbox and CSS Grid (named grid areas in `.d-dashboard-grid`), sticky header/sidebar, fixed bottom nav, media queries for 320–1920 px (`desktop-pages.css`, `mobile-base.css`), off-canvas drawer, `prefers-reduced-motion`, print stylesheet for statements/receipts |
| 8 | JavaScript language fundamentals | ES6+ modules, `const/let`, arrow functions, destructuring, spread, template literals, array methods (`map/filter/reduce/sort`) in `services/analytics.js`, `services/transactionFilters.js`, `utils/money.js` (integer-cent arithmetic) |
| 9 | JavaScript in the browser: DOM, events | Event handling (click, submit, input, keyboard `Escape`), `window.matchMedia` + `resize` (landing recommendation), `storage` event for cross-tab sync (`useBank.js`, `useAuth.js`), `hashchange` routing, focus management in dialogs |
| 10 | Further JavaScript: asynchronous code, browser APIs, client-side storage | `async/await` with the Clipboard API (copy IBAN), `localStorage` + JSON serialisation with validation (`storage.js`), `Blob` + object URLs for CSV download (`utils/csv.js`), `Intl.NumberFormat` / `Intl.DateTimeFormat`, `ResizeObserver`, `window.print()` |
| 11 | Client-side frameworks (React) | React function components and JSX, props, `useState`, `useEffect`, `useRef`, `useMemo`, custom hooks (`src/shared/hooks/`), lifting state up, controlled forms, conditional and list rendering with keys, component composition (layouts, modals, dropdowns) |

## Accessibility

Labels for every input, `aria-invalid`/`role="alert"` error messages, `role="switch"` toggles,
`aria-current` navigation, `aria-sort` table headers, dialogs with `role="dialog"`/`aria-modal`
and Escape to close, visible focus rings, skip link, ≥ 44 px touch targets on mobile,
reduced-motion support and sufficient contrast in light and dark themes.

## Testing performed

- `npm run build` – succeeds with no warnings or errors
- Browser testing at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px – no horizontal page overflow
  (wide tables scroll inside their own container)
- Login validation, wrong credentials, redirect to login when signed out, logout in both apps
- Domestic transfer: invalid IBAN, amount above balance, amount 0, double-click on Confirm (only one transaction created)
- Internal transfer on mobile (source account is excluded as destination); bill payment with preset amount
- Live synchronisation between an open Mobile tab and an open Internet Banking tab (balances, theme, session)
- Card freeze with confirmation (settings lock while frozen), transaction search/sort/pagination
- A script checked that every translation key used in the code exists in both `sq.js` and `en.js`
- No console errors on any page

## Known limitations

- All data lives in the browser's `localStorage`; clearing site data resets the demo. Data is not shared between different browsers or devices.
- Authentication is a client-side demonstration and offers no real security.
- Transfers are instant and simulated; there are no fees, exchange rates, cut-off times or real IBAN checksum validation (only a format check).
- The statement "PDF" is the browser's print dialog (Save as PDF), not a generated PDF file.
- If a browser lacks Albanian locale data, dates and amounts use a built-in Albanian fallback.
- Deployed pages are marked `noindex`. The build in `dist/` can be served by any static host.

## Quick demo walkthrough

1. Open the [live demo](https://projekti-ebanking-student.vercel.app/) and choose Mobile or Internet Banking.
2. Sign in using the demo credentials.
3. Perform a simulated transfer and check the updated balance and transaction history.
4. Open the other banking version in a second tab of the same browser to check synchronization.
5. Reset the demo data from Settings when needed.

Both tabs must use the same site origin for browser storage synchronization. Use fictional information when testing the forms.
