# Kinera Physio

Bilingual (**香港繁體中文 / English**) physiotherapy and sports therapy exercise prescription web app (**React + Vite + Tailwind CSS + TypeScript PWA**) and zero-dependency offline single-file HTML tool (`kinera_physiotools_standalone.html`), backed by a structured **exercise protocol database** (`JSON` + `Markdown`) for fast **Pic + Amount** clinical handouts.

- **Live Web App (Quick Exercise Selector)**: [https://kinera-physio.vercel.app/](https://kinera-physio.vercel.app/)
- **Offline Standalone HTML Download**: [https://kinera-physio.vercel.app/kinera_physiotools_standalone.html](https://kinera-physio.vercel.app/kinera_physiotools_standalone.html) (mirrors [`kinera_physiotools_standalone.html`](./kinera_physiotools_standalone.html))
- **Exercise JSON Database**: [`database/exercise_database.json`](./database/exercise_database.json) · [Markdown Reference](./database/EXERCISE_PROTOCOLS.md)
- **Multi-Client Clinician Workspace**: [https://kinera-physio.vercel.app/clients](https://kinera-physio.vercel.app/clients)

---

## 1. Exercise Protocol Database (`JSON` + `Markdown`)

The selector UI and standalone HTML are driven by a validated, self-contained database:

- [`database/exercise_database.json`](./database/exercise_database.json): Single source of truth (**4 specialties**, **24 clinical protocols `KP-01`–`KP-24`**, **92 bilingual HK/EN exercises**, dosage/pain guidelines, regions, goals, frequencies, sides).
- [`database/pose_library.json`](./database/pose_library.json): **91 articulated Start → End anatomical vector mannequin pose pairs**.
- [`database/EXERCISE_PROTOCOLS.md`](./database/EXERCISE_PROTOCOLS.md): Auto-generated human-readable Markdown guide of every protocol and exercise.
- [`public/exercise_database.json`](./public/exercise_database.json): Hosted JSON copy served at `/exercise_database.json`.

### Specialties

| Specialty | Protocols |
| --- | --- |
| `骨科及痛症` *MSK & pain* | Neck, posture, shoulder, rotator cuff, low back, core, lateral hip, hip & thigh, knee OA, functional knee, calf & ankle, plantar heel, elbow & wrist |
| `運動物理治療` *Sports therapy* | Overhead athlete shoulder, athletic core & anti-rotation, groin & adductor return-to-play, hamstring return-to-play, knee / patellar tendon / ACL return-to-play, Achilles & ankle sports rehab |
| `術後及關節復康` *Post-op & joint* | Early post-op hip replacement, early post-op knee replacement |
| `手部 / 神經 / 長者` *Hand, nerve & senior* | Balance & falls prevention, hand tendon & nerve gliding, senior breathing & thoracic mobility |

### Updating or Customising the Database

1. **Repository / Build workflow**: Edit [`database/exercise_database.json`](./database/exercise_database.json) or [`database/pose_library.json`](./database/pose_library.json), then run:
   ```bash
   npm run sync:db
   ```
   [`scripts/sync-db.mjs`](./scripts/sync-db.mjs) validates every foreign key (`category`, `pose`, `protocolIds ↔ exerciseIds`), regenerates [`database/EXERCISE_PROTOCOLS.md`](./database/EXERCISE_PROTOCOLS.md), copies JSON to [`public/exercise_database.json`](./public/exercise_database.json), and embeds the database cleanly into both offline standalone HTML files.
2. **Offline / No-Build Custom JSON workflow**: Inside either the web app or standalone HTML, click **`載入 / Load JSON`** to import a modified `.json` file directly via `FileReader`, then click **`離線 HTML / Offline HTML`** to save a self-contained HTML copy carrying your updated database.

---

## 2. Physiotools-Style Quick Exercise Selector (`/` & Offline Standalone HTML)

Built for rapid chairside prescription showing **only the movement picture and dosing amount** — no verbose paragraphs or screen clutter.

### Offline Single-File Usage (Zero Install)

- Download [`kinera_physiotools_standalone.html`](./kinera_physiotools_standalone.html) (or click **離線 HTML / Offline HTML** in the web app).
- Double-click the `.html` file to open it directly via `file://` in any desktop or tablet browser — requires **no server, no build step, and no internet connection** (database and poses are embedded inside `<script type="application/json">` with zero external scripts).

### Key Features

- **3-Way Language Switch**: Toggle instantly across **`中英雙語`** (Bilingual HK Traditional Chinese + English), **`香港繁中`** (Hong Kong Traditional Chinese), and **`English`**.
- **Left Filter Column**: A sticky sidebar groups search, reset and **`自動彈出 / Auto-pop`**, then **`專科 / Specialty`**, **`部位 / Body region`** (with live counts), **`類別 / Goal`** pills, and the **`臨床方案 / Protocols`** list. The exercise grid sits on the right with a summary bar for the active protocol.
- **Protocol Quick-Apply**: Click any protocol (`KP-01`–`KP-24`) to filter its exercises in order, or **`＋ 套用 / Apply`** to add the whole protocol to the sheet with default dosing.
- **Spec Filtering (92 Exercises across 7 Body Regions & 4 Goals)**:
  - **Body Regions**: `頸部 / 胸椎` (8), `肩關節` (12), `手肘 / 手腕 / 手部` (13), `腰背 / 核心 / 呼吸` (14), `髖關節 / 腹股溝 / 後大腿` (17), `膝關節 / 大腿` (15), `足踝 / 小腿 / 平衡` (13).
  - **Goals**: `伸展及活動` (*Mobility & stretch*), `肌力及離心` (*Strength & eccentric*), `穩定及控制` (*Stability & control*), `平衡及爆發` (*Balance & plyometric*), plus instant bilingual keyword/code search.
- **Streamlined "Pic + Amount" Prescription**:
  - **Articulated Anatomical Diagrams**: Dual-panel **Start → End (`起始 START → 終點 END`)** vector mannequin SVG diagrams rendered from [`pose_library.json`](./database/pose_library.json), including equipment props (bench, box, slider, loop band, anchored band, strap) and hand shapes for grip and nerve-glide work.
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
│   ├── exercise_database.json                  # Canonical specialties, 24 protocols & 92 exercises
│   ├── pose_library.json                       # 91 Start -> End anatomical pose vectors
│   └── EXERCISE_PROTOCOLS.md                   # Auto-generated Markdown protocol database
├── scripts/
│   └── sync-db.mjs                             # Validates JSON & syncs MD + public/ + HTML
├── kinera_physiotools_standalone.html          # Offline single-file HTML selector (canonical copy)
├── public/
│   ├── kinera_physiotools_standalone.html      # Served verbatim at /kinera_physiotools_standalone.html
│   ├── exercise_database.json                  # Served at /exercise_database.json
│   ├── manifest.webmanifest                    # PWA manifest
│   └── sw.js                                   # Service worker
├── src/
│   ├── App.tsx                                 # BrowserRouter routes (/, /clients, /p/:code, /login)
│   ├── components/
│   │   ├── AnatomicalDiagram.tsx               # Start -> End mannequin renderer from pose_library.json
│   │   ├── ClinicianLayout.tsx                 # 4-step workflow layout shell
│   │   ├── DemoPlayerModal.tsx                 # Patient demo modal
│   │   ├── ExerciseIllustration.tsx            # Extended library illustrations
│   │   └── QrCodeSvg.tsx                       # Shareable plan QR generator
│   ├── data/
│   │   ├── physiotoolsCatalog.ts               # Re-exports & parser backed by exercise_database.json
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
npm run sync:db      # Validate exercise JSON DB, regenerate MD & embed into standalone HTML
npm run dev          # Start local Vite dev server
npm run typecheck    # Run TypeScript check (tsc --noEmit)
npm run lint         # Run ESLint across src/
npm run build        # Typecheck and build production bundle to dist/
npm run preview      # Preview production build
```
