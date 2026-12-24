This is a web-first React + Vite + Tailwind CSS + TypeScript PWA for outpatient physiotherapy exercise prescription and patient daily follow-up.

## Commands

```bash
npm install          # Install dependencies
npm run sync:db      # Validate exercise JSON DB & poses, regenerate MD reference & sync standalone HTML
npm run dev          # Start Vite dev server
npm run build        # Typecheck and build production bundle into dist/
npm run preview      # Preview production build
npm run lint         # Run ESLint across src/ and tests/
npm run typecheck    # Run TypeScript typecheck (tsc --noEmit)
npm test             # Run Vitest unit & contract tests
npm run test:e2e     # Run Playwright E2E tests (supports BASE_URL=...)
```

Run `npm run typecheck`, `npm run lint`, and `npm run build` before declaring any task done.

## Architecture & Routing

- **Router**: `react-router-dom` (`BrowserRouter`) configured in `src/App.tsx`, with lazy-loaded secondary routes inside `<Suspense>` and Vercel SPA rewrites in `vercel.json`.
- **Exercise Protocol & Pose Database (`database/`)**: `database/exercise_database.json` (v3.1.0: 4 specialties incl. sports therapy, 24 clinical protocols KP-01–KP-24, 92 HK/EN exercises; no external source names, eponyms, or URLs), `database/pose_library.json` (92 distinct articulated mannequin poses, 1:1 with exercises), auto-generated `database/EXERCISE_PROTOCOLS.md`, and auto-generated printable/interactive `database/CLINICAL_REVIEW_SHEET.html` (synced to `public/clinical_review_sheet.html`). Run `npm run sync:db` after editing database JSON to keep `public/exercise_database.json`, Markdown docs, the review sheet, and the embedded JSON inside standalone HTML files in sync.
- **Primary Quick Selector (`/`)**: `ExerciseSelectorPage` — bilingual HK Traditional Chinese (`香港繁體中文`) & English "Pic + Amount" selector and printable A4 exercise sheet backed by `src/components/AnatomicalDiagram.tsx` and `src/data/exerciseCatalog.ts`. Mirrors the zero-dependency offline single-file copies at `kinera_exercise_sheet_standalone.html` and `public/kinera_exercise_sheet_standalone.html` (keep both HTML copies identical and free of external scripts).
- **4-Step Clinician Workflow** (unified on the same 92-exercise bilingual database via `src/data/seed.ts`):
  1. **Clients** (`/clients`)
  2. **Exercise library** (`/clients/:id/library`) — left specialty/region/goal/favourites filters, 24 protocol templates, sticky bottom selection tray
  3. **Inline dosing** (`/clients/:id/dosing`) — immediate inline steppers (sets, reps, hold/tempo, VAS pain limit), schedule, form cue editing
  4. **PDF & share** (`/clients/:id/share`) — A4 portrait print-ready clinical prescription sheet (`@media print`), SMS/email/clinic QR channels, and shareable `/p/:code` link
- **Public Patient Portal**: `/p/:code` (e.g. `/p/elena-w3`, `/p/priya-w4`) and sign-in / role switcher at `/login`.
- **Design System**: Tokens in `design/kinera_physio_design_system.md`, `tailwind.config.js`, and `src/theme/tokens.ts`. Preserve Outfit, DM Sans, and IBM Plex Mono typography (with HK Traditional Chinese fallbacks), Crisp Cobalt (`#00288E`) and Mineral Teal (`#006A61` / `#0D9488`) palette, sentence case copy, and tabular numerals.
