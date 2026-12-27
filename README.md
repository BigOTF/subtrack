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
