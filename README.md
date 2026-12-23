# Kinera Physio

Bilingual (**香港繁體中文 / English**) physiotherapy and sports therapy exercise prescription web app (**React + Vite + Tailwind CSS + TypeScript PWA**) and zero-dependency offline single-file HTML tool (`kinera_exercise_sheet_standalone.html`), backed by a structured **exercise protocol database** (`JSON` + `Markdown`) for fast **Pic + Amount** clinical handouts.

- **Live Web App (Quick Exercise Selector)**: [https://kinera-physio.vercel.app/](https://kinera-physio.vercel.app/)
- **Offline Standalone HTML Download**: [https://kinera-physio.vercel.app/kinera_exercise_sheet_standalone.html](https://kinera-physio.vercel.app/kinera_exercise_sheet_standalone.html) (mirrors [`kinera_exercise_sheet_standalone.html`](./kinera_exercise_sheet_standalone.html))
- **Exercise JSON Database**: [`database/exercise_database.json`](./database/exercise_database.json) · [Markdown Reference](./database/EXERCISE_PROTOCOLS.md)
- **Multi-Client Clinician Workspace**: [https://kinera-physio.vercel.app/clients](https://kinera-physio.vercel.app/clients)

---

## 1. Exercise Protocol Database (`JSON` + `Markdown`)

The quick selector (`/`), the multi-client library (`/clients/:id/library`), and the standalone offline HTML are all driven by one validated, self-contained database:

- [`database/exercise_database.json`](./database/exercise_database.json): Single source of truth (**v3.1.0**, **4 specialties**, **24 clinical protocols `KP-01`–`KP-24`**, **92 bilingual HK/EN exercises**, dosage/pain guidelines, regions, goals, frequencies, sides).
- [`database/pose_library.json`](./database/pose_library.json): **92 distinct articulated Start → End anatomical vector mannequin pose pairs** (1:1 with exercises).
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
   [`scripts/sync-db.mjs`](./scripts/sync-db.mjs) validates every foreign key (`category`, `pose`, `protocolIds ↔ exerciseIds`), checks pose bounds/prop parity and forbids external URLs or source fields, regenerates [`database/EXERCISE_PROTOCOLS.md`](./database/EXERCISE_PROTOCOLS.md), copies JSON to [`public/exercise_database.json`](./public/exercise_database.json), and embeds the database cleanly into both offline standalone HTML files.
2. **Offline / No-Build Custom JSON workflow**: Inside either the web app or standalone HTML, click **`載入 JSON / Load JSON`** to import a modified `.json` file directly via `FileReader`, then click **`離線 HTML / Offline HTML`** to download a self-contained HTML copy carrying your loaded database.

---

## 2. Quick Exercise Sheet Selector (`/` & Offline Standalone HTML)

Built for rapid chairside prescription showing **only the movement picture and dosing amount** — no verbose paragraphs or screen clutter.

### Offline Single-File Usage (Zero Install)

- Download [`kinera_exercise_sheet_standalone.html`](./kinera_exercise_sheet_standalone.html) (or click **離線 HTML / Offline HTML** in the web app).
- Double-click the `.html` file to open it directly via `file://` in any desktop or tablet browser — requires **no server, no build step, and no internet connection** (database and poses are embedded inside `<script type="application/json">` with zero external scripts).

### Key Features

- **3-Way Language Switch**: Toggle instantly across **`中英雙語`** (Bilingual HK Traditional Chinese + English), **`香港繁中`** (Hong Kong Traditional Chinese), and **`English`**.
- **Left Filter Column**: A sticky sidebar groups search, reset, and **`選擇後自動彈出 / Auto-pop on select`**, then **`專科分類 / Specialty`**, **`身體部位 / Body region`** (with live counts), **`訓練目標 / Goal`** pills, and the **`臨床及運動方案 / Protocols`** list. The exercise grid sits on the right with a summary bar for the active protocol.
- **Protocol Quick-Apply**: Click any protocol (`KP-01`–`KP-24`) to filter its exercises in order, or **`＋ 套用 / Apply`** to append the whole protocol to the sheet with default dosing without losing your current filter view.
- **Spec Filtering (92 Exercises across 7 Body Regions & 4 Goals)**:
  - **Body Regions**: `頸部 / 胸椎` (8), `肩關節` (12), `手肘 / 手腕 / 手部` (13), `腰背 / 核心 / 呼吸` (14), `髖關節 / 腹股溝 / 後大腿` (17), `膝關節 / 大腿` (15), `足踝 / 小腿 / 平衡` (13).
  - **Goals**: `伸展及活動` (*Mobility & stretch*), `肌力及離心` (*Strength & eccentric*), `穩定及控制` (*Stability & control*), `平衡及爆發` (*Balance & plyometric*), plus instant bilingual keyword/code search.
- **Streamlined "Pic + Amount" Prescription**:
  - **Articulated Anatomical Diagrams**: 92 distinct dual-panel **Start → End (`起始 START → 終點 END`)** vector mannequin SVG diagrams rendered from [`pose_library.json`](./database/pose_library.json), including equipment props (bench, box, slider, loop band, anchored band, strap) and hand shapes for grip and nerve-glide work.
  - **Clean Pop-Up Dosing Modal**: Adjust **`組數 / Sets`**, **`次數 / Reps`**, **`維持秒數 / Hold (s)`**, **`頻率 / Frequency`** (`每日 1/2/3 次`, `隔日 1 次`, `每週 3 次`), and **`側別 / Side`** (`雙側`, `患側`, `左側`, `右側`, `左右交替`), with `◀` / `▶` prev/next cycling.
  - **Print & Offline HTML Export**: Switch to **`2. 處方圖表 / 2. Sheet`**, set patient/physio/date metadata, toggle **`2 欄 / 2 Cols`** or **`3 欄 / 3 Cols`** A4 portrait layout (`10mm` margins), print directly to PDF (`@media print`), or export a zero-dependency self-contained patient `.html` sheet.

---

## 3. Full 4-Step Clinician Workflow (`/clients`) & Patient Portal (`/p/:code`)

Click the **Clients icon** (`Users`) in the top bar (or **`Quick sheet`** inside `/clients` to return to `/`) for longitudinal patient tracking backed by the same 92-exercise bilingual database:

1. **Step 1 — Clients (`/clients`)**: Client roster with search, status filters (*Shared plans*, *Needs action*), clinical snapshot inspector (adherence, VAS pain trend chart, 7-day completion log), and new client intake modal.
2. **Step 2 — Exercise library (`/clients/:id/library`)**: Left sidebar filters (*All* / *Favourites* / *In plan*, specialty, 7 body regions, 4 goals, 24 protocol templates with *+ Append* / *Replace*), interactive demo playback, and sticky bottom selection tray.
3. **Step 3 — Inline dosing (`/clients/:id/dosing`)**: Plan metadata controls, drag-free reordering, inline steppers (*Sets*, *Reps*, *Hold*/*tempo*, *VAS pain limit*), schedule picker, and editable patient form cues.
4. **Step 4 — PDF & share (`/clients/:id/share`)**: Live A4 portrait clinical prescription sheet (`@media print`) with diagram cards, large dosing pills, 7-day paper log, embedded QR code, SMS / email / clinic QR sharing, and shareable `/p/:code` link.

### Patient Shared View & Auth

- **Patient Portal (`/p/:code`)**: e.g. `/p/elena-w3`, `/p/priya-w4` — mobile-first bilingual exercise checklist, animated demo modal, pain-limit precautions, and daily VAS pain check-in.
- **Role Switcher / Sign-In (`/login`)**:
  - Physiotherapist: `maya.lin@kineraphysio.com` (any password ≥ 6 chars)
  - Patient: `elena-w3` / `1988` (Elena Chan), `priya-w4` / `1979` (Priya Nair)

---

## 4. Repository Structure

```text
├── database/
│   ├── exercise_database.json                  # Canonical specialties, 24 protocols & 92 exercises
│   ├── pose_library.json                       # 92 distinct Start -> End anatomical pose vectors
│   └── EXERCISE_PROTOCOLS.md                   # Auto-generated Markdown protocol database
├── scripts/
│   └── sync-db.mjs                             # Validates JSON & poses, syncs MD + public/ + HTML
├── kinera_exercise_sheet_standalone.html       # Offline single-file HTML selector (canonical copy)
├── public/
│   ├── kinera_exercise_sheet_standalone.html   # Served verbatim at /kinera_exercise_sheet_standalone.html
│   ├── exercise_database.json                  # Served at /exercise_database.json
│   ├── manifest.webmanifest                    # PWA manifest
│   └── sw.js                                   # Offline service worker (v3)
├── src/
│   ├── App.tsx                                 # BrowserRouter routes with lazy-loaded sub-routes
│   ├── components/
│   │   ├── AnatomicalDiagram.tsx               # Start -> End mannequin renderer from pose_library.json
│   │   ├── ClinicianLayout.tsx                 # 4-step workflow layout shell (with Quick sheet link)
│   │   ├── DemoPlayerModal.tsx                 # Patient demo modal
│   │   ├── ExerciseIllustration.tsx            # Unified bilingual card illustration wrapper
│   │   └── QrCodeSvg.tsx                       # Shareable plan QR generator
│   ├── data/
│   │   ├── exerciseCatalog.ts                  # Types, matcher & parser backed by exercise_database.json
│   │   ├── seed.ts / store.ts / helpers.ts     # Unified 92-exercise catalog, Zustand store (v3 migration)
│   │   └── types.ts                            # TypeScript domain models
│   ├── pages/
│   │   ├── ExerciseSelectorPage.tsx            # Root (/) quick Pic + Amount selector & A4 sheet
│   │   ├── ClientsPage.tsx                     # Step 1: Client roster
│   │   ├── LibraryPage.tsx                     # Step 2: Unified 92-exercise bilingual library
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
- **Typography**: Outfit, DM Sans, IBM Plex Mono (tabular numerals), with `"Noto Sans HK"`, `"PingFang HK"`, and `"Microsoft JhengHei"` fallbacks for HK Traditional Chinese

```bash
npm install          # Install dependencies
npm run sync:db      # Validate exercise JSON DB & poses, regenerate MD & embed into standalone HTML
npm run dev          # Start local Vite dev server
npm run typecheck    # Run TypeScript check (tsc --noEmit)
npm run lint         # Run ESLint across src/
npm run build        # Typecheck and build production bundle to dist/
npm run preview      # Preview production build
```
