# Kinera Physio

Web-first **React + Vite + Tailwind CSS + TypeScript PWA** for physiotherapists designing, dosing, printing, and sharing patient exercise plans.

## 4-Step Clinician Workflow

1. **Step 1 — Clients** (`/clients`): Client roster with search, status filters (*Shared Plans*, *Needs Action*), clinical snapshot inspector (adherence, VAS pain trend chart, 7-day completion log), and new client intake modal.
2. **Step 2 — Exercise Library** (`/clients/:id/library`): Left sidebar filters (All / ★ Favourites / In Plan, body regions, modalities/equipment, and one-click evidence-based clinical protocol templates), vector SVG exercise diagrams with interactive demo playback, and a sticky bottom selection tray.
3. **Step 3 — Inline Dosing Editor** (`/clients/:id/dosing`): Plan metadata controls, drag-free reordering, inline tabular steppers (`Sets`, `Reps`, `Hold`/`Tempo`, `VAS Pain Limit`), schedule picker, and editable patient form cues.
4. **Step 4 — Print PDF & Share Link** (`/clients/:id/share`): Live A4/Letter clinical prescription sheet with `@media print` styling (diagram cards, large dosing pills, 7-day paper log, embedded QR code) alongside SMS / Email / Clinic QR sharing and copyable `/p/:code` patient links.

## Patient Shared View & Auth

- **Patient Portal** (`/p/:code`, e.g. `/p/elena-w3`, `/p/priya-w4`): Mobile-first exercise checklist, animated demo modal, pain-limit precautions, and daily VAS pain check-in.
- **Role Switcher / Sign-In** (`/login`): Physiotherapist (`maya.lin@kineraphysio.com` / any password ≥ 6 chars) and Patient (`elena-w3` / `1988`).

## Design Tokens

Preserved from `design/kinera_physio_design_system.md` in `tailwind.config.js` and `src/theme/tokens.ts`:

- **Colors**: Crisp Cobalt (`#00288E` / `#1E40AF`), Mineral Teal (`#006A61` / `#0D9488`), Amber/Terracotta (`#B45309` / `#BA1A1A`) on `#F6F8FC`
- **Typography**: Outfit, DM Sans, IBM Plex Mono (tabular numerals)

## Commands

```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # Run TypeScript check
npm run lint       # Run ESLint
npm run build      # Typecheck and build production bundle to dist/
```
