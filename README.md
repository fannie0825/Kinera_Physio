# Kinera Physio

Bilingual (**香港繁體中文 / English**) physiotherapy exercise prescription web app (**React + Vite + Tailwind CSS + TypeScript PWA**) and zero-dependency offline single-file HTML tool (`kinera_physiotools_standalone.html`), backed by a structured **NHS Musculoskeletal (MSK) & Live Well Exercise Protocol Database** (`JSON` + `Markdown`) for fast **Pic + Amount** clinical handouts.

- **Live Web App (Quick Exercise Selector)**: [https://kinera-physio.vercel.app/](https://kinera-physio.vercel.app/)
- **Offline Standalone HTML Download**: [https://kinera-physio.vercel.app/kinera_physiotools_standalone.html](https://kinera-physio.vercel.app/kinera_physiotools_standalone.html) (mirrors [`kinera_physiotools_standalone.html`](./kinera_physiotools_standalone.html))
- **NHS Exercise JSON Database**: [`database/nhs_exercise_database.json`](./database/nhs_exercise_database.json) · [Markdown Reference](./database/NHS_EXERCISE_PROTOCOLS.md)
- **Multi-Client Clinician Workspace**: [https://kinera-physio.vercel.app/clients](https://kinera-physio.vercel.app/clients)

---

## 1. NHS Exercise Protocol Database (`JSON` + `Markdown`)

The selector UI and standalone HTML are driven by a validated **NHS Inform (`nhsinform.scot`)** & **NHS Live Well (`nhs.uk`)** database:

- [`database/nhs_exercise_database.json`](./database/nhs_exercise_database.json): Single source of truth (**15 official NHS source URLs**, **14 clinical NHS protocols**, **52 bilingual HK/EN exercises**, dosage/pain guidelines, regions, goals, frequencies, sides).
- [`database/nhs_pose_library.json`](./database/nhs_pose_library.json): **52 articulated Start → End anatomical vector mannequin pose pairs**.
- [`database/NHS_EXERCISE_PROTOCOLS.md`](./database/NHS_EXERCISE_PROTOCOLS.md): Auto-generated human-readable Markdown guide linking every protocol and exercise back to official NHS references.
- [`public/nhs_exercise_database.json`](./public/nhs_exercise_database.json): Hosted JSON copy served at `/nhs_exercise_database.json`.

### Updating or Customising the Database

1. **Repository / Build workflow**: Edit [`database/nhs_exercise_database.json`](./database/nhs_exercise_database.json) or [`database/nhs_pose_library.json`](./database/nhs_pose_library.json), then run:
   ```bash
   npm run sync:db
   ```
   [`scripts/sync-nhs-db.mjs`](./scripts/sync-nhs-db.mjs) validates every foreign key (`pose`, `sourceId`, `protocolIds ↔ exerciseIds`), regenerates [`database/NHS_EXERCISE_PROTOCOLS.md`](./database/NHS_EXERCISE_PROTOCOLS.md), copies JSON to [`public/nhs_exercise_database.json`](./public/nhs_exercise_database.json), and embeds the database cleanly into both offline standalone HTML files.
2. **Offline / No-Build Custom JSON workflow**: Inside either the web app or standalone HTML, click **`載入 / Load JSON`** to import a modified `.json` file directly via `FileReader`, then click **`離線 HTML / Offline HTML`** to save a self-contained HTML copy carrying your updated database.

---

## 2. Physiotools-Style Quick Exercise Selector (`/` & Offline Standalone HTML)

Built for rapid chairside prescription showing **only the movement picture and dosing amount** — no verbose paragraphs or screen clutter.

### Offline Single-File Usage (Zero Install)

- Download [`kinera_physiotools_standalone.html`](./kinera_physiotools_standalone.html) (or click **離線 HTML / Offline HTML** in the web app).
- Double-click the `.html` file to open it directly via `file://` in any desktop or tablet browser — requires **no server, no build step, and no internet connection** (database and poses are embedded inside `<script type="application/json">` with zero external scripts).

### Key Features

- **3-Way Language Switch**: Toggle instantly across **`中英雙語`** (Bilingual HK Traditional Chinese + English), **`香港繁中`** (Hong Kong Traditional Chinese), and **`English`**.
- **NHS Protocol Quick-Apply (`NHS 臨床方案`)**: Filter by any of the **14 official NHS protocols** (e.g., *NHS Cervical Spondylosis*, *Rotator Cuff Rehab*, *Low Back Pain & Sciatica*, *Lateral Hip Pain / GTPS*, *Knee Pain / OA*, *Plantar Heel*, *Balance & Falls Prevention*, *Tennis / Golfer's Elbow*), open the verified **NHS source link**, or click **`＋ 套用整套方案 / + Apply Protocol`** to add every exercise in that protocol with default dosing.
- **Spec Filtering (52 Exercises across 7 Body Regions & 4 Goals)**:
  - **Body Regions**:
    - `頸部 / 胸椎` (*Neck & Upper Back* — 6)
    - `肩關節` (*Shoulder* — 7)
    - `腰背部 / 核心` (*Lumbar & Core* — 9)
    - `髖關節` (*Hip* — 7)
    - `膝關節` (*Knee* — 9)
    - `足踝及小腿` (*Ankle & Foot* — 8)
    - `手肘及手腕` (*Elbow & Wrist* — 6)
  - **Clinical Goals**: `伸展及活動` (*Mobility / Stretch*), `肌力訓練` (*Strength*), `穩定控制` (*Stability*), and `平衡訓練` (*Balance*), plus instant bilingual keyword/code search and optional **`自動彈出 / Auto-pop`** modal preview.
- **Streamlined "Pic + Amount" Prescription**:
  - **Articulated Anatomical Diagrams**: Dual-panel **Start → End (`起始 START → 終點 END`)** vector mannequin SVG diagrams rendered from [`nhs_pose_library.json`](./database/nhs_pose_library.json).
  - **Clean Pop-Up Dosing Modal**: Adjust **`組數 Sets`**, **`次數 Reps`**, **`維持秒數 Hold (s)`**, **`頻率 Frequency`** (`每日 1/2/3 次`, `隔日 1 次`, `每週 3 次`), and **`側別 Side`** (`雙側`, `患側`, `左側`, `右側`, `左右交替`), with `◀` / `▶` prev/next cycling.
  - **Print & Export**: Switch to **`2. 處方圖表 / 2. Sheet`**, set patient/physio/date metadata, toggle **`2 欄 / 2 Cols`** or **`3 欄 / 3 Cols`** A4 portrait layout, print directly to PDF (`@media print`), or export a self-contained patient `.html` sheet.

---

## 3. Full 4-Step Clinician Workflow (`/clients`) & Patient Portal (`/p/:code`)

Click the **Clients icon** (`Users`) in the top bar or navigate to `/clients` for longitudinal patient tracking:

1. **Step 1 — Clients (`/clients`)**: Client roster with search, status filters (*Shared Plans*, *Needs Action*), clinical snapshot inspector (adherence, VAS pain trend chart, 7-day completion log), and new client intake modal.
2. **Step 2 — Exercise Library (`/clients/:id/library`)**: Left sidebar filters (*All* / *★ Favourites* / *In Plan*, body regions, modalities/equipment, one-click protocol templates), interactive demo playback, and sticky bottom selection tray.
3. **Step 3 — Inline Dosing Editor (`/clients/:id/dosing`)**: Plan metadata controls, drag-free reordering, inline steppers (`Sets`, `Reps`, `Hold`/`Tempo`, `VAS Pain Limit`), schedule picker, and editable patient form cues.
4. **Step 4 — Print PDF & Share Link (`/clients/:id/share`)**: Live A4/Letter clinical prescription sheet (`@media print`) with diagram cards, large dosing pills, 7-day paper log, embedded QR code, SMS / Email / Clinic QR sharing, and shareable `/p/:code` link.

### Patient Shared View & Auth

- **Patient Portal (`/p/:code`)**: e.g. `/p/elena-w3`, `/p/priya-w4` — mobile-first exercise checklist, animated demo modal, pain-limit precautions, and daily VAS pain check-in.
- **Role Switcher / Sign-In (`/login`)**:
  - Physiotherapist: `maya.lin@kineraphysio.com` (any password >= 6 chars)
  - Patient: `elena-w3` / `1988`

---

## 4. Repository Structure

```text
├── database/
│   ├── nhs_exercise_database.json              # Canonical NHS protocols, sources & 52 exercises
│   ├── nhs_pose_library.json                   # 52 Start -> End anatomical pose vectors
│   └── NHS_EXERCISE_PROTOCOLS.md               # Auto-generated Markdown protocol database
├── scripts/
│   └── sync-nhs-db.mjs                         # Validates JSON & syncs MD + public/ + HTML
├── kinera_physiotools_standalone.html          # Offline single-file HTML selector (canonical copy)
├── public/
│   ├── kinera_physiotools_standalone.html      # Served verbatim at /kinera_physiotools_standalone.html
│   ├── nhs_exercise_database.json              # Served at /nhs_exercise_database.json
│   ├── manifest.webmanifest                    # PWA manifest
│   └── sw.js                                   # Service worker
├── src/
│   ├── App.tsx                                 # BrowserRouter routes (/, /clients, /p/:code, /login)
│   ├── components/
│   │   ├── AnatomicalDiagram.tsx               # Start -> End mannequin renderer from nhs_pose_library.json
│   │   ├── ClinicianLayout.tsx                 # 4-step workflow layout shell
│   │   ├── DemoPlayerModal.tsx                 # Patient demo modal
│   │   ├── ExerciseIllustration.tsx            # Extended library illustrations
│   │   └── QrCodeSvg.tsx                       # Shareable plan QR generator
│   ├── data/
│   │   ├── physiotoolsCatalog.ts               # Re-exports & parser backed by nhs_exercise_database.json
│   │   ├── seed.ts / store.ts / helpers.ts     # Client & longitudinal plan state
│   │   └── types.ts                            # TypeScript domain models
│   ├── pages/
│   │   ├── PhysiotoolsPage.tsx                 # Root (/) quick Pic + Amount selector & print sheet
│   │   ├── ClientsPage.tsx                     # Step 1: Client roster
│   │   ├── LibraryPage.tsx                     # Step 2: Full exercise library
│   │   ├── DosingPage.tsx                      # Step 3: Inline dosing editor
│   │   ├── SharePage.tsx                       # Step 4: Print PDF & share
│   │   ├── PatientPortalPage.tsx               # Public /p/:code patient portal
│   │   └── LoginPage.tsx                       # Role switcher / sign-in
│   └── theme/tokens.ts                         # Design tokens synced with tailwind.config.js
├── design/kinera_physio_design_system.md       # Color, typography & layout spec
└── vercel.json                                 # Vite build & SPA fallback rewrites
```

---

## 5. Design Tokens & Commands

Preserved from [`design/kinera_physio_design_system.md`](./design/kinera_physio_design_system.md) in [`tailwind.config.js`](./tailwind.config.js) and [`src/theme/tokens.ts`](./src/theme/tokens.ts):

- **Colors**: Crisp Cobalt (`#00288E` / `#1E40AF`), Mineral Teal (`#006A61` / `#0D9488`), Amber/Terracotta (`#B45309` / `#BA1A1A`) on `#F6F8FC`
- **Typography**: Outfit, DM Sans, IBM Plex Mono (tabular numerals), plus Noto Sans HK / PingFang HK fallback for standalone offline views

```bash
npm install          # Install dependencies
npm run sync:db      # Validate NHS JSON DB, regenerate MD & embed into standalone HTML
npm run dev          # Start local Vite dev server
npm run typecheck    # Run TypeScript check (tsc --noEmit)
npm run lint         # Run ESLint across src/
npm run build        # Typecheck and build production bundle to dist/
npm run preview      # Preview production build
```
