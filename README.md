# Subtrack

[Live site](https://subtrack-tawny.vercel.app) | [Account](https://subtrack-tawny.vercel.app/account)

A personal subscription planner built with Next.js App Router and strict TypeScript.

**Start here** · [Build roadmap](#build-roadmap) · [Setup](#1-set-up-the-project) · [Demo walkthrough](#4-run-the-dashboard-demo) · [Verification](#5-verification)

## Portfolio walkthrough

[Try the interactive demo](https://subtrack-tawny.vercel.app/#demo) | [Portfolio prompt](docs/portfolio-prompt.txt) | [Payment comparison](docs/payments.png) | [Renewal forecast](docs/forecast.png)

Subtrack helps people who pay subscriptions in different currencies answer two questions. How much should I set aside each month? How much did I actually pay?

For example, a yearly USD 120 plan adds USD 10 to the monthly estimate. The renewal calendar shows USD 120 when the bill comes due. Recording USD 118 after a discount changes only the payment history. Set the display currency to NGN to compare amounts at the current reference rate.

![Sample dashboard comparing six months of estimates and payments](docs/dashboard-1440.png)

The screenshots use synthetic data. The public demo supports savings simulations. Sign in to record payments and keep personal history.

[Desktop dashboard](docs/dashboard-1440.png) | [Mobile dashboard](docs/dashboard-390.png) | [Savings](docs/savings-1440.png) | [Neon configuration](#neon-account-setup)

Run npm ci, then npm run dev. Use Explore demo for the walkthrough. The source archive contains tracked files only. See the release notes below for hosting status.

### Portfolio highlights

Built by Olamide Olorunfemi with Next.js, TypeScript, Tailwind, Framer Motion, GSAP, Neon Auth and PostgreSQL. Try Explore demo, choose Savings, select two subscriptions and compare your monthly total. Switch to Renewals and open Calendar to see projected charges. No sign-in is required for these sample plans.

[Light theme](docs/light-1440.png) | [Phone savings](docs/light-390.png)

### Current account workflow

1. Configure Neon Auth and DATABASE_URL as described below. Explore demo remains available without an account. It uses sample subscriptions and supports savings simulations.
2. Visit /account and sign up. Verify the email if prompted. Sign-in opens the first subscription form for a new workspace. Enter your actual cost and billing date.
3. Save once in the editor. Reload to verify the plan. Check currency and optional budget under workspace settings.
4. Open the avatar and choose Account details to edit your name or change your password. Sign out and visit /dashboard to check that sign-in is required.
5. Run npm run e2e for the isolated signed-in interface suite on port 4312. It copies the app to .ui-tests and uses test cookies and simulated account data. Run npm run build and then set SUBTRACK_RELEASE to 1 for production guest and landing checks on port 4311. Live Neon credentials and database writes require separate integration verification.

The phase notes below describe earlier iterations. Browser-only workspaces and manual account sync have been retired.

### Billing assumptions

- Enter the original billing date to anchor calendar projections. The calendar projects forward from that date with the current price and pause status. These are estimates, not a payment history.
- January 31 renews on the last day of February and then March 31. Annual leap-day charges fall on February 28 in non-leap years. The list includes today.
- The Overview estimates a full month with all active plans. Calendar averages include plans started by that month. A yearly bill contributes one twelfth to the average and its full amount to the renewal month. When rates are unavailable, the dashboard shows separate currency totals.
- In PowerShell, after npm run build, use $env:SUBTRACK_RELEASE="1" followed by npm run e2e for the production walkthrough on port 4311. Remove-Item Env:SUBTRACK_RELEASE returns to the development test target.

## Build roadmap

The portfolio goal is a two-minute demo. A visitor should be able to see what they spend, identify the next bill and preview the savings from dropping a service without signing in.

### Completed milestones

| Commit | What was built | Where to look |
| --- | --- | --- |
| `ae7f449` | Next.js App Router, strict TypeScript, local font and import alias | `src/app/layout.tsx`, `tsconfig.json` |
| `6e4c162` | Tailwind and motion dependencies, subscription model, demo plans and billing calculations | `src/types`, `src/constants`, `src/utils` |
| `e53a7fe` | Browser persistence, editor, service icons and original illustration | `src/hooks/usePlans.ts`, `src/components` |
| `1097abd` | Overview, Subscriptions, Renewals and Savings views | `src/app/page.tsx`, `src/components/Breakdown.tsx` |
| `0fc5f07` | Scroll progress, back-to-top control and three billing tests | `src/components/ScrollProgress.tsx`, `src/tests` |

The landing page at `/` opens the demo or personal workspace. The dashboard views have separate URLs. Renewals shows the next charge per active plan. The category chart shows current monthly equivalents. Run npm run e2e for the Edge regression suite. Phase 10 covers Edge, Firefox and WebKit with emulated phone widths. Physical-device checks remain pending.

### Proposed frontend milestones

Work through the numbered steps in order. After each step, run the relevant checks in section 5, record the result here, review the diff and commit before starting the next step. Check a box only after its acceptance check passes.

#### A. Make the existing demo reliable

- [x] **1. Verify the editor.** In a separate browser profile, add a $120 yearly plan. Refresh and confirm monthly spend rose by $10. Edit it, pause it, resume it and delete it. Confirm the original total returns. Fix any failures and record the results.
- [x] **2. Check responsive layouts and accessibility.** Test at 360, 768 and 1440 pixels. Try a long service name, an empty list and a search with no matches. Verify keyboard navigation, Escape, focus return, reduced motion and readable chart values.
- [x] **3. Split the dashboard into routes.** Move shared navigation and plan state into a dashboard layout. Extract the list and summary from `src/app/page.tsx`. Give Overview, Subscriptions, Renewals and Savings their own URLs under `/dashboard`. Verify refresh, direct links and browser Back preserve the expected view and data.

#### B. Give visitors a clear starting point

- [x] **4. Build the landing page at `/`.** Show a real dashboard preview, a short explanation of upcoming charges and a working savings example. Use the shared typography and palette. “Explore demo” should open a populated dashboard in one click.
- [x] **5. Build onboarding at `/onboarding`.** Let visitors start with an empty workspace, set a monthly budget and add their first service. Keep demo data separate from personal entries. Verify switching to the demo and back preserves both workspaces.
- [x] **6. Add settings.** Replace the sample profile with an editable display name, budget and reduced-motion preference. Persist changes locally. Confirm that resetting the demo leaves personal entries untouched.

#### C. Add the features that make the demo worth presenting

- [x] **7. Build a renewal calendar.** Add month navigation, a list/calendar switch and a selected-day panel. Generate every occurrence in the visible month from the original billing date. Verify February, leap days, multiple charges on one date and paused plans.
- [x] **8. Add budget and cash-flow views.** Compare the monthly equivalent with actual scheduled charges for the selected month. A $120 annual plan should show $10 per month for budgeting and $120 due only in its renewal month. Label projections clearly.
- [x] **9. Extend Savings.** Show current and projected budget usage as plans are selected. Add a clear-selection control. Verify selecting every active plan leaves zero projected spend and never edits the originals.
- [x] **10. Add multi-currency support.** Store the original price and currency per plan. Start with NGN, USD, GBP and EUR. Let users choose a display currency and use CBN reference rates. Show the rate date and flag missing conversions. Test a mixed-currency total without overwriting original prices.

Use Tailwind utilities for styling, GSAP for coordinated entrances and Framer Motion with Lucide React for interactive selectors, sliders and scroll controls. Keep shared UI in `src/components`, state in `src/hooks`, static data in `src/constants`, models in `src/types` and pure calculations in `src/utils`.

#### D. Prepare the portfolio release

- [x] **11. Rehearse the demo.** Start at the landing page, open the demo, find the next charge, simulate removing two plans and show the annual savings. Confirm the walkthrough works without an account on desktop and mobile.
- [x] **12. Package the project.** Capture desktop and mobile screenshots, document the billing edge cases and run the full verification checklist. Published on Vercel. See production checks below.

### Optional follow-up after the frontend release

1. Verify two real Neon sessions and inbox delivery before publishing.
2. Confirm the first scheduled email in Vercel logs and the recipient inbox.
3. Add historical analytics once price changes and payments are recorded. Keep estimated spending separate from confirmed payments.

## 1. Set up the project

1. Install Node.js 24 with npm. Open a terminal in the repository root.
2. Run `npm ci` to install the locked dependencies.
3. Run `npm run dev` and open http://localhost:3000.
4. Stop the server with Ctrl+C. Run `npm run check` for TypeScript, then `npm run build` and `npm start` for the production version.
5. Run `npm run format` before committing changes. Use `git log --oneline --reverse` to follow the build stages.

The initial commit sets up the App Router in src/app, the @/ import alias for src, and locally bundled DM Sans. Configuration and npm files live at the root.

## 2. Styling and billing

Tailwind runs through PostCSS. globals.css only imports Tailwind. Use GSAP for entrance sequences and Framer Motion with lucide-react for controls.

1. Edit the Plan model in src/types and fixtures in src/constants/demo.ts.
2. Keep currency and recurrence logic in src/utils/billing.ts. Annual charges contribute one twelfth per month. Paused plans contribute zero.
3. Check a renewal on January 31. It should fall on February's last day and return to March 31.

## 3. Local data and components

1. src/hooks/usePlans.ts initializes sample services once and saves updates under subtrack.v1 in localStorage.
2. src/components/Editor.tsx handles creation, changes, pause and deletion. Billing frequency uses an animated two-button selector.
3. Brand.tsx renders local service marks from Simple Icons or an initial. The tiled grain in src/app/grain.svg gives the warm neutral surfaces a subtle texture.
4. Use demo data only on shared devices. Local changes stay on the device unless you explicitly import and save them to your account. Clearing site data resets all local changes.

## 4. Run the dashboard demo

1. Choose Explore demo to open Overview. Compare monthly spend with the annual estimate and category chart. The three largest groups appear separately.
2. Choose Add subscription, enter a name, category and price, choose Monthly or Yearly, set the billing date and save.
3. Refresh, open Subscriptions and search by name or category. Click a row to edit, pause or delete. Save after toggling pause.
4. Open Renewals to see the next occurrence of each active plan in date order.
5. Open Savings and check several plans. Monthly and yearly projections update without editing your subscriptions.

Demo entries are illustrative. Profile and budget settings are local to each workspace. Demo and legacy plans default to USD. Personal onboarding defaults to NGN. Tracking a change does not modify any actual service or send notifications. Navigation uses Next.js routes. The GSAP entrance and Motion interactions respect reduced motion.

Open Workspace settings using the sliders icon beside the workspace link. The budget is a monthly target. Reset demo replaces all demo subscriptions including legacy edits, leaving personal entries intact.

## 5. Verification

1. Run `npm test` with Node 24 to check short months, leap years, same-day renewals and monthly totals.
2. Run `npm run check` and `npm run build`.
3. For a separate preview use `npm start -- -H 127.0.0.1 -p 4173` and visit http://127.0.0.1:4173. This origin has separate browser storage.
4. Scroll down on a phone and check that navigation stays visible without a progress line or floating button.

## Phase 3 and 4 build log

**3.1** Run npm run e2e with Edge installed. The editor test verified annual pricing, reload, edit, pause, resume and deletion in a fresh browser context.

**3.2** Layout checks passed at 360, 768 and 1440 pixels with long names and empty search results.

**3.3** Verified keyboard entry, Tab order, Escape, restored focus and zero plans with reduced motion enabled.

**3.4** Deep links, refresh and browser Back passed for Subscriptions, Renewals and Savings. Overview lives at /dashboard.

**3.5** Summary and service matching are separate modules. The editor previews bundled logos for 19 services including plan suffixes such as Spotify Premium. Unknown services use an initial. TypeScript passed.

**4.1** The landing page at / introduces renewal tracking. The Explore demo link reached Overview in the browser test.

**4.2** The sample uses the dashboard Summary component. Selecting Spotify showed a yearly saving of 143.88 USD without writing any plans.

**4.3** /onboarding collects a display name and monthly limit. Verified an initial subscription is saved in local storage.

**4.4** Choose Personal workspace to launch onboarding. Returning users go directly to their plans. Switching to demo and back and refreshing preserved the personal service. Existing subtrack.v1 entries stay under demo.

**4.5** Verified personal settings survive reload and a confirmed demo reset. All nine Edge regression tests, three billing tests and the production build passed.

**Landing refinement** The sample receipt switches between seven and fourteen days. Verified both totals and no horizontal overflow at 360, 768 and 1440 pixels.

**Palette refinement** Warm gray backgrounds, cream panels and muted sage and clay accents replace the landscape treatment across the site. The production build and ten Edge checks passed. Landing tests capture three widths in test-results.

**Texture update** Replaced beige tones with neutral whites, mint and charcoal. Tailwind applies src/app/grain.svg behind the contents of each surface. The landing tests and production build passed.

**Interactive dashboard preview** Switch views, edit sample subscriptions and simulate savings in the landing page. Reset preview restores the fixtures. Changes stay in memory. All four landing tests and the production build passed.

**Landing page guide** After the dashboard preview, visitors can expand five common questions and open their personal workspace. The Savings tab still supports simulations. Four landing tests and the production build passed.

**Dashboard refinement** Sticky navigation and the budget gauge passed both mobile scroll checks and the editor lifecycle test.

**Currencies** Choose NGN, USD, GBP or EUR in onboarding or workspace settings. Subtrack loads [CBN rates](https://www.cbn.gov.ng/rates/exchratebycurrency.html) automatically for foreign bills. Display totals use the budget currency, while rows retain the billed amounts. The mixed-currency reload test and USD onboarding test passed.

**Price suggestions** Enter Spotify, iCloud+, GOtv or DStv with NGN and monthly billing. Choose a tier to fill the price or type your own. The catalog in src/constants/pricing.ts stores regional source links and dates. Refresh those entries manually when providers change their prices. All 15 Edge tests, three billing tests and the build passed.

**Readability pass** Larger system typography, a light spending card and a horizontal budget meter passed seven browser checks.

**5.1** Open Renewals and choose Calendar. Move between months, select a day and open its charges. Four billing checks and TypeScript passed.

**5.2** Calendar includes projected cash flow for each month. Verified a 120 yearly plan averages 10 and schedules 120 only in the renewal month.

**5.3** Savings compares current and projected budget usage. Verified selecting every plan projects zero and clearing preserves the list. Calendar navigation and day selection passed.

## Neon account setup

1. In the Neon console, enable managed Neon Auth for the intended database branch. Enable email/password and allow the exact local app origin (normally http://localhost:3000). Configure email delivery and trusted production origins before a public launch. See [Neon's Next.js setup](https://neon.com/guides/neon-auth-webhooks-nextjs).
2. Copy .env.example to .env.local. Set NEON_AUTH_BASE_URL to that branch's Auth URL. Generate a private NEON_AUTH_COOKIE_SECRET with at least 32 random characters (for example, openssl rand -base64 32). Use a separate secret for each environment.
3. Set DATABASE_URL to the pooled Postgres connection string for the same branch. Keep all three values server-side. Restart npm run dev or rebuild production after changing the environment.
4. Go to /account, create an account, verify email if required, then sign in. Use the account page to sign out. The public demo works without credentials. Missing auth settings disable sign-in.

**Auth verification** TypeScript and the local fallback test passed. Live login requires the branch settings above.

5. Set DATABASE_URL with permission to create subtrack_workspaces. Sign in to open the editor. Saving a plan or settings writes directly to Neon with owner and revision checks. Legacy browser data stays on its original device.

**6.1** Tested 390 and 1440 pixel widths. Open Explore demo, find Spotify in Renewals, select Spotify and Netflix in Savings, then return to Overview. Projected annual savings are 359.76 USD. Original spend remains 145.95 USD.

**6.2** Local production build, five billing tests and 21 Edge tests passed without Neon credentials. Screenshots are in docs. Deployment followed after the local release.

**Currency data** /api/rates reads CBN NFEM weighted USD and central GBP and EUR quotes for the latest common date. The server refreshes hourly and rejects records ten days old. A dated fallback follows the same expiry. Verified the live response and six unit tests.

**Automatic conversions** Removed manual quote entry. The dashboard shows the reference date and rates. Tests covered automatic conversion, original prices and fallback totals.

**Budget** This is a target for monthly subscription costs. Leave the field blank to hide the meter and budget comparisons. Automatic conversion, budget-free onboarding and saved profile tests passed.

**Modal interactions** Framer Motion handles currency switching and scroll feedback. Outside click or Escape discards unsaved changes.

**Site identity** The folded S appears in the header, preview and footer. Framer Motion shades sticky headers on scroll while preserving browser scrolling.

**Plan editor** Choose a category or keep the existing label. Open Billing date to browse months, select a day or jump to today.

**Subscription lists** Search by service or category. A result count shows how many plans match and shared columns align prices across rows.

**Renewals** Open Calendar and select a forecast bar. The optional budget appears below the chart. Select a date to filter the agenda and All dates to restore it.

**Savings** Select plans to preview monthly and annual savings. The two colors separate remaining spending from savings. Clear selection resets the preview.

**UI verification** Run npm run build, set SUBTRACK_RELEASE to 1, then run npm run e2e. All 25 production browser checks passed, including the phone picker flow.

**Scrolling** The document hides the scrollbar. Header tests check the computed style and wheel navigation.

**Renewal calendar** Open Calendar to start in the next payment month. The highlighted next payment jumps to its date. The six bars scale to the largest scheduled amount. The production build and four targeted browser tests passed.

**Account-first onboarding** All dashboard URLs require authentication. Explore demo opens a sample preview. New workspaces start with the editor, and failed saves retain the draft.

**Account menu** Select the avatar to edit the Neon display name, change the password using the current password, or sign out. Budget and currency remain in workspace settings.

**Access checks** All 11 production guest tests and 19 isolated member tests passed. The member tests simulate account storage and sign-out.

**Visual verification** Updated the phone and desktop captures in docs. The release build, six billing tests and five focused interface checks passed.

**Header** The sticky header uses a Tailwind shadow with Framer Motion opacity. Both sticky navigation checks passed.

**Dashboard background** The header and dashboard share a charcoal grain texture. Both mobile and desktop walkthroughs passed.

**Save feedback** The active action shows a spinner. Failed saves keep the draft and show a short inline prompt. Three isolated editor and onboarding tests passed, including a simulated server failure and retry.

**Appearance** Use the sun or moon in the dashboard header to switch backgrounds. The dashboard cookie remembers the selection in this browser for one year. Cards stay light for readability.

**Savings preview** Compare [dark](docs/savings-1440.png) and [light](docs/light-1440.png) backgrounds. The ring shows the percentage of monthly spending saved. TypeScript and seven targeted browser tests passed.

**Live verification** Run node src/tests/neon-live.mjs with the configured server environment. It checks anonymous Auth, table access, temporary records, owner filtering and version conflicts. All passed. This does not verify inbox delivery or authenticated sessions for two actual users.

**Email preferences** Open workspace settings and enable Renewal emails after verifying your address and configuring delivery. Pick 1, 3 or 7 days. The saved device time zone sets the calendar date. Disable the switch and save to opt out.

## Scheduled renewal emails

1. Set up Neon as above. Use Node 24 for the test scripts. Run node src/tests/neon-live.mjs for the anonymous endpoint and temporary database checks. No test emails are sent.
2. Enable [Google 2-Step Verification and app passwords](https://support.google.com/accounts/answer/185833) for a dedicated Gmail account. Create a Subtrack [app password](https://myaccount.google.com/apppasswords). In .env.local set GMAIL_USER to the full Gmail address, GMAIL_APP_PASSWORD to its 16-character app password and CRON_SECRET to a private random value of at least 32 bytes. Never use the normal Google password. Some managed accounts disable app passwords. Restart the server. Run node src/tests/gmail-verify.mjs to check SMTP authentication without sending mail. Configure the same server secrets on the host before deployment. Gmail has sending limits and can block unfamiliar hosting locations. See [Nodemailer Gmail guidance](https://nodemailer.com/usage/using-gmail).
3. Verify the user email with Neon. In dashboard settings enable Renewal emails and set the lead time. The workspace stores the device time zone at opt-in. When travelling, settings can adopt the current zone.
4. Run npm test for the simulated provider and scheduling tests. Run npm run e2e -- onboarding for the isolated opt-in and opt-out tests.
5. The scheduler runs in production. On a production Vercel deployment, vercel.json requests GET /api/cron/renewals daily at 08:00 UTC (09:00 Lagos). The job expects Authorization Bearer with CRON_SECRET. See [Vercel cron configuration](https://vercel.com/docs/cron-jobs/manage-cron-jobs). A local dev server alone does not run a scheduler. Invoking the configured endpoint can send real email to all eligible users.
6. The first run creates subtrack_reminder_log. It retains a hashed event key, renewal date, timestamps, status and provider ID. Accepted means provider acceptance. Check Gmail for bounce notices. The log stores the SMTP Message-ID. Only active plans coming due tomorrow through the selected window qualify. Enabling late can cause shorter notice.
7. An authorized rerun after five minutes can retry a rejected request while the subscription is eligible. Accepted, unknown and interrupted sending states stay blocked to avoid duplicate emails. Inspect the sender mailbox before intervening on an uncertain result. SMTP offers no exactly-once delivery guarantee. This serial worker targets a small portfolio deployment. Move larger batches to a queue before the 60-second runtime becomes a constraint.

**Reminder verification** Production build, eight automated tests, three browser flows and four live Neon checks passed. Provider delivery was simulated. No emails were sent.

**Gmail verification** Production build, eight automated tests and four live Neon checks passed. The SMTP login check requires Gmail credentials. No email was sent.

**Branded reminders** The production email uses the deployment domain for View renewals. Both HTML and plain text include the original amount. The template test covers escaped service names.

**Account recovery** Use Forgot password or Verify email on /account. Neon sends recovery links to /account and verification codes to your email. Unverified members can also request a link in Account details. Allow the deployment origin in Neon. Dashboard branding returns to Overview.

**Live isolation** Two approved Gmail aliases signed up in separate Edge contexts. Each saved one unique test bill, reloaded and saw only its own bill. Both bills were removed and sessions signed out. The two test identities remain in Neon. The opt-in isolation-live.mjs script creates new users on localhost port 3000.

**Interface checks** Ten Edge checks passed across phone, tablet and desktop sizes. Keyboard users can skip to the workspace, focus the editor, use the picker and dismiss dialogs. The dashboard logo returns to Overview.

**Sharing** The landing page has an [Open Graph preview](docs/share.png), Twitter card, sitemap and robots policy. Account and dashboard metadata request no indexing. The production build passed.

**Production checks** Vercel serves https://subtrack-tawny.vercel.app. Run node src/tests/production.mjs to check the mobile preview, sharing image, sitemap, cron authorization, anonymous session and recovery origin. Add the exact HTTPS origin in Neon trusted domains if INVALID_REDIRECT_URL appears. Confirm the first scheduled run in the Vercel Cron Jobs view. Release from [BigOTF/subtrack](https://github.com/BigOTF/subtrack) on main. Push commits to origin and confirm the same Git SHA in Vercel. Keep production secrets in Vercel settings.

**Verification codes** In Workspace settings choose Send verification code and enter the latest code. Neon handles verification separately from Gmail renewal messages. The production build and simulated recovery and invalid-code checks passed.

**Release workflow** Use the private GitHub repository as the source for Vercel deployments. Run the production smoke test after the live alias updates.

### Phase 7.1 - Save a plan to start tracking monthly commitments by currency and up to 12 price revisions per service. No payments are inferred before tracking starts.

**7.2** Open Spending trends on Overview, choose six or twelve months and select a bar. Edit any tracked plan for Price history. Totals use current rates for comparability.

**7.3 and 8.1** Open Notifications for seven-day renewals, similar service names and an alert at 80% of a monthly budget. Mark a trial and enter its first paid date. Its eventual cost counts toward commitments. Enable renewal emails in settings for advance trial mail.

**8.2** Press Ctrl or Cmd + K to find services and pages. Use arrow keys and Enter. Undo restores the most recent deletion until reload or another deletion.

**8.3** Download CSV to see the required header. Use ISO dates and true or false fields, one plan per line. Imports append new IDs. Files omit history and images. Keep exports private.

**8.4** Expand Custom logo in the editor. Choose a PNG, JPEG or WebP up to 2 MB. Only a small locally rendered WebP thumbnail is stored with the plan.

**8.5** Use Install or Add to Home Screen in a supported browser over HTTPS. Installed launches open the dashboard. A connection is required. The worker never caches private routes. Loading rows respect reduced motion.

### Phase 9.1 - Enter the full price in the editor and choose how many people share it. Totals, CSV price and emails reflect your equal share. Search by payment type. No card credentials or money transfers are involved.

**9.2** With USD plans in an NGN workspace, open Dollar impact for scenarios and changes since the previous distinct quote seen in this browser. Compare catalog prices for supported regions in the editor. Official guides cover Spotify, Netflix and iCloud. Cancelling with a provider is separate from removing a plan.

**9.3** Enable Monthly spending email under Personal settings after verification. The daily authenticated job includes reports on the first UTC day only. Each report separates scheduled charges from monthly commitments in original currencies. The event log prevents repeat acceptance. Run npm test for simulated delivery.

**7–9 release checks** Run npm run check, npm test, npm run e2e and npm run build. Tests cover CSV escaping, historical totals, exchange scenarios, undo, opt-in and shared trials. After release run node src/tests/production.mjs for public checks including manifest and icons.

**Dashboard charts** Select a month by touch or keyboard to read its amount. Overview supports 6 and 12 months. Selecting a forecast month changes the renewal calendar. Grey months have no available data.

**Header** The bell opens alerts and shows a count only when needed. Escape or clicking outside dismisses the panel. Header controls retain accessible names without hover text.

**Quick actions** Use the search or transfer icon beside Add subscription. CSV opens a modal with download, upload and confirmation. Run npm run e2e -- charts expansion walkthrough to verify the interactions.

### Phase 10.1 - Open Renewals, choose Calendar, select a month and use Mark paid. Enter the amount and payment date. Find Edit and Undo under Payment history. Records survive plan deletion. A payment suppresses alerts for that service and due date. No bank access or payment processing. The workspace supports up to 4,000 records within its size limit.

**10.2** Select a month on Overview to compare recorded payments with the monthly estimate. Records are grouped by payment date, with current CBN quotes used for conversions. Unrecorded payments are unknown. The comparison is not proof of savings. Run npm test and npm run e2e -- payments.

**10.3** Recharts loads on demand and payment history opens in groups of 20. Install Edge and run npx playwright install firefox webkit. Set SUBTRACK_ENGINE to all and run npm run e2e -- accessibility charts payments walkthrough for three browser engines. Unset it for the default Edge suite. Axe scans the dashboard and payment dialog. Phone widths use emulation. Portfolio walkthroughs use synthetic payment history.

**10.4** The docs folder includes sample desktop and phone screenshots, payment and forecast charts and portfolio-prompt.txt. Use the live demo as the public link. The private repository link is intentionally omitted from the portfolio prompt.

**10.5** Local release checks passed on 28 December 2026. Eight billing and mail tests, 28 Edge dashboard checks, 12 guest and landing checks, and five targeted checks each in Firefox and WebKit. Payment persistence used an isolated fixture. Email tests use mock delivery. Run node src/tests/production.mjs after the GitHub deployment to verify public production routes.
