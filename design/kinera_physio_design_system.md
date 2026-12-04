---
name: "Kinera Physio"
description: "High-clarity sports medicine and outpatient physiotherapy design system built around Crisp Cobalt, Mineral Teal, and structured clinical geometry."
---

## Overview

Kinera Physio is a clinical-grade mobile workspace for physiotherapists designing and adjusting patient exercise plans. The interface balances medical precision with human warmth: clean cobalt and teal accents guide clinician focus during fast-paced appointments, while generous spacing and crisp rounded controls keep complex dosing parameters—sets, reps, hold times, pain limits, and form cues—scannable at a glance.

The aesthetic blends **Corporate / Modern** clarity with **Soft Clinical** rounded-rectangle controls on a light, high-legibility canvas.

## Colors

The palette pairs a crisp **Cobalt** primary (`#00288E` / `#1E40AF`) for primary clinical actions with a **Mineral Teal** secondary (`#006A61` / `#0D9488`) for progression, adherence, and active plan indicators. Warm terracotta/amber tones (`#BA1A1A` / `#B45309`) are reserved strictly for pain limits, red-flag warnings, and clinical alerts.

```yaml
colors:
  accent: "#0D9488"
  success: "#0F766E"
  warning: "#B45309"
  light:
    primary: "#00288E"
    on-primary: "#FFFFFF"
    primary-container: "#1E40AF"
    on-primary-container: "#A8B8FF"
    secondary: "#006A61"
    on-secondary: "#FFFFFF"
    secondary-container: "#86F2E4"
    on-secondary-container: "#006F66"
    tertiary: "#611E00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#872D00"
    on-tertiary-container: "#FFA583"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F6F8FC"
    on-background: "#1A1B22"
    surface: "#FBF8FF"
    surface-dim: "#DAD9E3"
    surface-bright: "#FBF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F2FC"
    surface-container: "#EEEDF7"
    surface-container-high: "#E8E7F1"
    surface-container-highest: "#E3E1EB"
    on-surface: "#1A1B22"
    surface-variant: "#E1E1F2"
    on-surface-variant: "#444653"
    outline: "#757684"
    outline-variant: "#C4C5D5"
    inverse-surface: "#2F3037"
    inverse-on-surface: "#F1F0FA"
    inverse-primary: "#B8C4FF"
  dark:
    primary: "#B8C4FF"
    on-primary: "#002584"
    primary-container: "#1E40AF"
    on-primary-container: "#A8B8FF"
    secondary: "#6BD8CB"
    on-secondary: "#003732"
    secondary-container: "#29A195"
    on-secondary-container: "#001D1A"
    tertiary: "#FFB59A"
    on-tertiary: "#5A1B00"
    tertiary-container: "#872D00"
    on-tertiary-container: "#FFA583"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#12131A"
    on-background: "#E3E1EB"
    surface: "#12131A"
    surface-dim: "#12131A"
    surface-bright: "#383940"
    surface-container-lowest: "#0D0E14"
    surface-container-low: "#1A1B22"
    surface-container: "#1E1F26"
    surface-container-high: "#282A31"
    surface-container-highest: "#33343C"
    on-surface: "#E3E1EB"
    surface-variant: "#444653"
    on-surface-variant: "#C4C5D5"
    outline: "#8E909F"
    outline-variant: "#444653"
    inverse-surface: "#E3E1EB"
    inverse-on-surface: "#2F3037"
    inverse-primary: "#3755C3"
```

## Typography

**Outfit** brings approachable geometric clarity to screen titles and patient headers. **DM Sans** handles all clinical instructions, form cues, and navigation labels with generous x-height legibility on 390px viewports. **IBM Plex Mono** renders sets, reps, hold durations, VAS pain scores, and weekly adherence percentages with crisp tabular alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Outfit"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "IBM Plex Mono"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first **Fluid Grid** for `390px` viewports with `16px` horizontal page margins and `12px`–`16px` vertical rhythm between cards. All spacing derives from a strict `4px` base unit (`8px` primary step). Internal card padding uses `16px` (`gutter-md`), while distinct page sections separate by `24px` (`gutter-lg`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`background` `#F6F8FC` -> `surface-container-lowest` `#FFFFFF` for active cards -> `surface-container-low` `#F4F2FC` for inset parameter wells) paired with **soft ambient shadows** (`0 2px 10px rgba(30, 64, 175, 0.05)`) and subtle `1px` `outline-variant` hairlines (`#C4C5D5`). Avoid heavy drop shadows or glassmorphism blurs.

## Shapes

**Soft Clinical** geometry: primary exercise cards and modal sheets use `16px` (`lg`) rounded corners, primary buttons, steppers, and searchbars use `12px` (`md`) rounded corners, and compact filter chips, icon buttons, and status badges use `6px` (`sm`) rounded corners. Full `9999px` (`full`) rounding is reserved strictly for circular patient avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp and responsive so clinicians can adjust dosing parameters rapidly between patients. Stepper taps and chip toggles settle in `100ms`; drawer and bottom-sheet transitions decelerate smoothly in `250ms`. Honor `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clinical, encouraging, and direct. Write for a busy physiotherapist reviewing a patient chart—e.g. `"Stop if sharp pain > 3/10"` rather than `"Please advise the patient to discontinue if discomfort arises"`.
- **Capitalisation:** Sentence case for headings, form cues, and button labels (`"Add to plan"`, `"Publish week 3"`).
- **Terminology:** Use `"Plan"` (not "Program" or "Routine"), `"Dosing"` (for sets/reps/hold), `"Form cue"` (for technique instructions), and `"Pain limit"` (for VAS threshold).
- **Numbers & units:** Always use tabular numerals (`3 × 12`, `5s hold`, `VAS ≤ 3/10`, `86% adherence`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
