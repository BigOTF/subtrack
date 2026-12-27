# Subtrack

A personal subscription planner built with Next.js App Router and strict TypeScript.

## 1. Set up the project

1. Install Node.js 24 with npm. Open a terminal in the repository root.
2. Run `npm ci` to install the locked dependencies.
3. Run `npm run dev` and open http://localhost:3000.
4. Stop the server with Ctrl+C. Run `npm run check` for TypeScript, then `npm run build` and `npm start` for the production version.
5. Run `npm run format` before committing changes. Use `git log --oneline --reverse` to follow the build stages.

The initial commit sets up the App Router in src/app, the @/ import alias for src, and locally bundled DM Sans. Configuration and npm files live at the root.
