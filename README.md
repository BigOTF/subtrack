# Subtrack

A personal subscription planner built with Next.js App Router and strict TypeScript.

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
3. Brand.tsx renders local service marks from Simple Icons or an initial. Landscape.tsx draws the spending illustration with SVG.
4. Use demo data only on shared devices. There is no server sync. Clearing site data resets all local changes.

## 4. Run the dashboard demo

1. Open Overview. Compare monthly spend with the annual estimate and category chart. The three largest groups appear separately.
2. Choose Add subscription, enter a name, category and price, choose Monthly or Yearly, set the billing date and save.
3. Refresh, open Subscriptions and search by name or category. Click a row to edit, pause or delete. Save after toggling pause.
4. Open Renewals to see the next occurrence of each active plan in date order.
5. Open Savings and check several plans. Monthly and yearly projections update without editing your subscriptions.

The workspace and profile are illustrative. Prices are in USD. Tracking a change does not modify any actual service or send notifications. Navigation uses local state. The GSAP entrance and Motion interactions respect reduced motion.

## 5. Verification

1. Run `npm test` with Node 24 to check short months, leap years, same-day renewals and monthly totals.
2. Run `npm run check` and `npm run build`.
3. For a separate preview use `npm start -- -H 127.0.0.1 -p 4173` and visit http://127.0.0.1:4173. This origin has separate browser storage.
4. On a narrow screen, scroll down the list and use the arrow to return to the top. ScrollProgress.tsx tracks the native scroll position with Framer Motion.
