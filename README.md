# Kinera Physio

Clinical-grade mobile application for physiotherapists to build, dose, and share structured patient exercise plans, paired with a patient-facing daily view for video demos, completion tracking, and VAS pain check-ins.

Built with **Expo (SDK 58)**, **React Native**, **Expo Router**, and **TypeScript**, implementing the design system and 8 screens exported in `design/`.

## Screens & Flows

1. **Welcome & Sign-In** (`src/app/index.tsx`) — Role switcher for **Physiotherapist** (`maya.lin@kineraphysio.com`) and **Patient** (`planCode` + birth year verification).
2. **Patient Roster** (`src/app/(clinic)/patients/index.tsx`) — Search, status filter chips (*All*, *Shared Plans*, *Needs Action*), contextual actions, and demo reset.
3. **New Patient Intake** (`src/app/(clinic)/patients/new.tsx`) — Intake modal that validates details and routes into protocol template selection.
4. **Protocol Templates** (`src/app/(clinic)/patients/[id]/templates.tsx`) — Region-filtered clinical templates with condition-matched recommendations.
5. **Patient Overview** (`src/app/(clinic)/patients/[id]/(workspace)/index.tsx`) — Adherence, average pain, pain limit, 7-day completion strip, VAS pain trend chart, and active plan cards.
6. **Plan Builder** (`src/app/(clinic)/patients/[id]/(workspace)/builder.tsx`) — Quick-apply protocol chips, inline steppers for sets, reps, hold/tempo seconds, and VAS pain limits, plus form-cue editing.
7. **Exercise Library** (`src/app/(clinic)/patients/[id]/(workspace)/library.tsx`) — Search and multi-tag region/equipment filtering with one-tap add/remove.
8. **Share Plan** (`src/app/(clinic)/patients/[id]/share.tsx`) — SMS, Email, and Clinic QR delivery channels, clipboard link copy, clinician note, and live patient preview.
9. **Patient Daily Plan** (`src/app/p/[code].tsx`) — Shared patient view (`/p/elena-w3`, `/p/priya-w4`) with exercise completion toggles, simulated video demo player, and daily VAS pain check-in.

## Demo Credentials

- **Physiotherapist**: `maya.lin@kineraphysio.com` with any password ≥ 6 characters (prefilled `kinera-demo`)
- **Patients**:
  - Elena Rostova: code `elena-w3`, birth year `1988`
  - Priya Nair: code `priya-w4`, birth year `1979`

## Design Tokens

Defined in `src/theme/tokens.ts` from `design/kinera_physio_design_system.md`:

- **Palette**: Crisp Cobalt (`#00288E` / `#1E40AF`), Mineral Teal (`#006A61` / `#0D9488`), Amber/Terracotta (`#B45309` / `#BA1A1A`) on `#F6F8FC` canvas
- **Typography**: Outfit (headings), DM Sans (clinical copy/labels), IBM Plex Mono (tabular dosing and VAS metrics)

## Commands

```bash
npm install
npx expo start      # Start Expo dev server
npx expo lint       # Lint codebase
npx tsc --noEmit    # TypeScript check
```
