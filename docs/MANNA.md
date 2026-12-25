# Manna — Project Reference & Changelog

> **Purpose of this document:** This is the canonical technical reference and living changelog for **Manna** (`bible-tracker`). Read this file at the start of every development or AI-assisted session to understand the architecture, conventions, storage guarantees, and constraints. **Update the [Changelog](#changelog) section every time changes are made to the project.**

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack & Dependencies](#tech-stack--dependencies)
3. [Environment Variables & Commands](#environment-variables--commands)
4. [Repository Structure](#repository-structure)
5. [Core Data Model & Storage Engine](#core-data-model--storage-engine)
6. [Features & UI Architecture](#features--ui-architecture)
7. [Theming & Appearance System](#theming--appearance-system)
8. [SEO & Analytics](#seo--analytics)
9. [Testing](#testing)
10. [Known Quirks & Important Constraints](#known-quirks--important-constraints)
11. [Maintenance Protocol](#maintenance-protocol)
12. [Changelog](#changelog)

---

## Project Overview

**Manna** is a local-first Bible reading tracker built with Next.js (App Router). It allows users to:

- Track read/unread status across all **66 books** and **1,189 chapters** of the Bible (39 Old Testament, 27 New Testament).
- Build and view a **daily reading streak** with a 7-day mascot calendar on the homepage and a **12-week GitHub-style reading heatmap** opened from the streak pill.
- Bookmark up to **3 "Currently reading"** books with **1-tap chapter logging** (`Read ch. N`) directly on each card, plus a floating **`+ Log`** button for logging any book/chapter from anywhere on the page.
- Switch instantly between **Light** and **Dark** mode via a single pressable sun/moon icon in the header (seeded from OS `prefers-color-scheme` with zero FOUC).
- **Export and import** validated JSON backups of all reading progress, logs, and bookmarks from the header **Settings** dialog.

All reading data is stored strictly on the user's device in `localStorage`—there is no backend database or user account system.

- **Package Name:** `bible-tracker` (`v0.1.0`)
- **Author:** Jeremiah Manalang

---

## Tech Stack & Dependencies

| Layer | Technology | Version (from `package.json`) |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | `^16.2.6` |
| UI Library | React / React DOM | `^19.2.6` |
| Language | TypeScript (`strict: true`) | `^5` |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.1` |
| Animations | Framer Motion (`motion`, `AnimatePresence`, `useReducedMotion`) | `^14.9.0` |
| Icons | Heroicons (`@heroicons/react/24/outline` & `solid`) | `^2.2.0` |
| Font | `Geist` via `next/font/google` | Built-in |
| Analytics | `@vercel/analytics` | `^2.0.1` |
| Linting | ESLint 9 + `eslint-config-next` (Core Web Vitals + TypeScript) | `^9.39.5` / `^16.2.6` |
| Testing | Node.js built-in test runner (`node --test`) | Node runtime |

---

## Environment Variables & Commands

### Environment Variables (`.env`)

`.env` is gitignored (along with `.env.local`, `.env.*.local`, etc.).

| Variable | Required | Used In | Description |
| --- | --- | --- | --- |
| `SITE_URL` | **Yes** | `src/lib/site.ts` | Public origin URL of the site (e.g. `https://manna.example.com`). **Throws at module load if missing.** Used for `metadataBase`, `robots.ts`, and `sitemap.ts`. |
| `GOOGLE_SITE_VERIFICATION` | No | `src/app/layout.tsx` | Google Search Console verification token injected into `<meta name="google-site-verification">`. |

### NPM Scripts

```bash
npm run dev       # Start Next.js development server
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint across the repo
npm test          # Run unit tests via `node --test tests/*.test.cjs`
```

---

## Repository Structure

```text
manna/
├── docs/
│   └── MANNA.md                      # This file: project reference & changelog
├── public/
│   ├── manifest.json                 # Web App Manifest
│   ├── manna-mascot.svg              # Happy mascot (header & completed days)
│   ├── manna-mascot-sleepy.svg       # Sleepy mascot (today, not yet read)
│   ├── manna-mascot-sad.svg          # Sad mascot (missed days after user started)
│   ├── favicon.ico                   # Browser favicon
│   ├── apple-touch-icon.png          # iOS home screen icon (180x180)
│   ├── icon-192.png                  # App icon (192x192)
│   ├── icon-512.png                  # App icon & OG/Twitter image (512x512)
│   └── icon-maskable-512.png         # Maskable app icon (512x512)
├── src/
│   ├── app/
│   │   ├── globals.css               # Tailwind layers, Manna amber palette CSS vars, selection/caret, animations
│   │   ├── layout.tsx                # Root layout, SEO/OG metadata, pre-paint appearance script, Vercel Analytics
│   │   ├── page.tsx                  # Main client page (Home): header, 7-day strip, progress, currently reading, book list, undo toast, replace dialog
│   │   ├── robots.ts                 # Dynamic robots.txt route
│   │   └── sitemap.ts                # Dynamic sitemap.xml route
│   ├── components/
│   │   ├── BookCard.tsx              # Expandable book card with bookmark toggle, progress bar, two-step bulk toggle, 5/10-col chapter grid
│   │   ├── QuickLogDialog.tsx        # Floating "+ Log" pill button + modal with Up Next 1-tap logging & any book/chapter selector
│   │   ├── ReadingBackup.tsx         # JSON export/import UI with confirmation <dialog> (rendered inside SettingsDialog)
│   │   ├── ReadingHeatmapDialog.tsx  # Interactive streak pill + 12-week GitHub-style reading heatmap <dialog>
│   │   ├── SettingsDialog.tsx        # Header gear icon + Settings <dialog> housing ReadingBackup
│   │   └── ThemeToggle.tsx           # Single pressable Sun/Moon Light ↔ Dark toggle button
│   ├── data/
│   │   └── bible.ts                  # Canonical 66-book BIBLE_BOOKS list and TOTAL_CHAPTERS (1,189)
│   ├── hooks/
│   │   ├── useAppearance.ts          # External-store hook syncing appearance & resolvedTheme across tabs & OS media query
│   │   └── useBibleProgress.ts       # Main reading state hook (Web Locks + fallback writes, 8s pausable undo, stats, backup, legacy SW cleanup)
│   ├── lib/
│   │   ├── readingActivity.ts        # `localDay()`, `readingStreak()`, `earliestReadingDay()`, `heatmapLevel()`, `buildHeatmapWeeks()`
│   │   ├── readingData.ts            # Schema, validation, legacy migration, `makeId()`, `slugifyId()`, `changeChapters()`, `undoReading()`
│   │   └── site.ts                   # Site URL validation, title, and description constants
│   └── theme/
│       └── appearance.ts             # Appearance types, storage key, normalizer, pre-paint init script
├── tests/
│   ├── appearance.test.cjs           # Tests pre-paint appearance init script
│   ├── readingActivity.test.cjs      # Tests local calendar day, streak, earliest day, and 12-week heatmap generation
│   └── readingData.test.cjs          # Tests slugifyId, undo, multi-tab conflict guard, backup validation, legacy migration
├── eslint.config.mjs                 # Flat ESLint config
├── next.config.ts                    # Sets `turbopack.root = __dirname`
├── postcss.config.js                 # Tailwind + Autoprefixer
├── tailwind.config.ts                # `darkMode: "selector"`, `primary-*` RGB CSS variable scale (50–950)
└── tsconfig.json                     # Path alias `@/*` -> `./src/*`
```

---

## Core Data Model & Storage Engine

### Authoritative Storage Key & Schema

Defined in `src/lib/readingData.ts`:

- **Storage Key:** `manna-reading-state-v1` (`STATE_KEY`)
- **Shape (`ReadingData` in memory / `CompactReadingData` in `localStorage` & backups):**
  ```ts
  interface ReadingData {
    version: 1;
    revision: string;                   // UUID (or fallback ID) rotated on every write
    progress: Record<string, boolean[]>; // Serialized as 0 | 1 arrays in localStorage & backups
    logs: LogEntry[];                   // Most recent first (unshift)
    readingBooks: string[];             // Max 3 unique valid book names
  }

  interface LogEntry {
    id: string;                         // Unique ID
    bookName: string;
    chapterIndex: number;               // 0-based index
    date: string;                       // ISO 8601 timestamp
    note?: string;                      // Optional note (preserved on backup round-trips)
  }
  ```

### Atomic Multi-Tab Persistence (`useBibleProgress.ts`)

1. **Web Locks API + Fallback:** Every mutation (`toggleChapter`, `markChapterRead`, `markBookComplete`, `bookmarkBook`, `undoLastReading`, `importReading`) uses `navigator.locks.request(STATE_KEY, ...)` when available, and falls back to a direct synchronous `localStorage` write on non-secure contexts (e.g., HTTP LAN testing) or older WebViews.
2. **Cross-tab sync:** Listens to `window` `"storage"` and `"focus"` events to refresh state and clear stale undo prompts.
3. **Midnight / day rollover:** A 30-second interval updates `today` (`localDay(new Date())`) so the 7-day calendar, heatmap, and streak stay accurate across midnight without a page reload.
4. **Legacy Migration (Non-destructive):** If `manna-reading-state-v1` does not exist yet, `loadReadingData()` reads legacy keys (`bible-reading-progress`, `bible-reading-logs`, `manna-currently-reading`, `bible-reading-favorites`) without deleting them.
5. **Legacy Service Worker Cleanup:** On mount, `useBibleProgress` unregisters any leftover Service Workers from earlier offline builds and clears `manna-offline-*` caches so returning users never get stuck on stale cached assets.

### Undo & History Semantics

- **Unmarking a chapter** sets `progress[book][index] = false` while **preserving historical `logs`**.
- **Explicit Undo** (available for **8 seconds** via the bottom toast, pausing automatically on hover/focus, with a manual dismiss button) restores the exact `previous` snapshot—removing accidental log entries as well.
- **Explicit status copy:** `undoLabel` states whether a chapter was marked `"read"` or `"unread"`, and is announced via a permanently mounted `role="status"` live region.
- **Multi-tab Undo Guard:** `undoReading()` verifies `current.revision === undo.revision` so another tab's newer edits are never overwritten.

### Backup Export & Import (`ReadingBackup.tsx`, inside `SettingsDialog.tsx`)

- **Export:** Downloads `manna-backup-YYYY-MM-DD.json` containing the validated `ReadingData` plus an `exportedAt` ISO timestamp.
- **Import:** Enforces a **5 MB file size limit**, parses JSON, runs strict `validateReadingData()`, and opens a confirmation `<dialog>` (with Escape guarded while restoring) showing chapter and bookmark counts before replacing device data.

---

## Features & UI Architecture

All primary UI lives in `src/app/page.tsx` (`"use client"`):

1. **Sticky Header:**
   - Brand link with happy mascot (`/manna-mascot.svg`) and `<h1>Manna</h1>`.
   - Interactive **Streak Pill** (`ReadingHeatmapDialog`) opening the **12-week GitHub-style reading heatmap** with tappable days, 4 amber intensity levels, and daily chapter breakdowns.
   - Single pressable **Light/Dark toggle icon** (`ThemeToggle`).
   - **Settings (gear) icon** (`SettingsDialog`) housing `ReadingBackup`.
2. **7-Day Reading Streak Calendar:**
   - Displays the last 7 local calendar days ending on `today`.
   - Mascot/state per day:
     - Completed (`entries.length > 0`): `/manna-mascot.svg`
     - Today, not yet completed: `/manna-mascot-sleepy.svg`
     - Past day **before** user's `earliestDay` (or brand-new Day-1 user): calm dashed resting circle (no guilt).
     - Past missed day **after** `earliestDay`: `/manna-mascot-sad.svg`.
   - First chapter/book completion of today triggers `.mascot-celebrate` bounce animation.
   - Clicking any day expands/collapses a Framer Motion (`AnimatePresence`) panel listing deduplicated chapters read that day.
3. **Overall Reading Progress:**
   - Accessible `role="progressbar"` with tabular numerals showing `{totalRead}/{totalChapters}`, overall percentage, and Old/New Testament completion percentages.
4. **Currently Reading (Responsive 1-col Mobile / 3-col Desktop):**
   - When empty (`0/3`), renders a single welcoming `"Choose your first book"` card instead of 3 empty boxes.
   - Each active book card features a **1-tap `Read ch. N`** CTA that marks `nextChapter` read immediately without scrolling away from the mascot celebration.
   - Clicking the book title/progress area smoothly expands and scrolls to that book's chapter grid.
   - Bookmarking a 4th book opens a native `<dialog>` to choose which spot to replace (preserving all chapter progress).
5. **All Books Section:**
   - Search input with an explicit clear `X` button.
   - Filter bar (`role="group"`): `All books`, `Old Testament`, `New Testament`.
   - Bookmarked books sort to the top.
   - Each `BookCard` has `aria-controls`, slugified DOM IDs, a responsive `grid-cols-5 sm:grid-cols-10` chapter grid (`min-h-11` targets) highlighting `nextChapter`, and a two-step confirmation for `"Mark all read"` / `"Mark unread"`.
6. **Floating `+ Log` Quick-Log Pill (`QuickLogDialog.tsx`):**
   - Positioned bottom-right and automatically shifts upward when the Undo toast is visible so they never overlap.
   - Opens a dialog with 1-tap **"Up next"** buttons for active Currently Reading books plus Book/Chapter selectors for logging any chapter in the Bible.

---

## Theming & Appearance System

- **Single Signature Brand Palette:** Warm Manna amber (`--primary-50` through `--primary-950` in `src/app/globals.css`) paired with stone neutrals, themed `::selection`, and themed `caret-color`.
- **Appearance Mode (`src/theme/appearance.ts` + `src/hooks/useAppearance.ts` + `src/components/ThemeToggle.tsx`):**
  - Storage key: `manna-theme` (`"system" | "light" | "dark"`, defaults to `"system"`).
  - Tailwind uses `darkMode: "selector"`. `ThemeToggle` flips directly between `"light"` and `"dark"` based on `resolvedTheme` for immediate 1-click feedback while still honoring OS preference on first visit.
  - Pre-paint `appearanceInitScript` in `src/app/layout.tsx` prevents FOUC.
  - Reduced motion is respected via `@media (prefers-reduced-motion: reduce)` and Framer Motion `useReducedMotion()`.

---

## SEO & Analytics

- **Metadata (`src/app/layout.tsx`):** Canonical URL, title template (`%s | Manna`), OpenGraph + Twitter cards (`/icon-512.png`), adaptive `themeColor`, Apple Web App meta tags, and optional Google Search Console verification.
- **Crawl Routes:** `src/app/robots.ts` and `src/app/sitemap.ts`.
- **Analytics:** `<Analytics />` from `@vercel/analytics/next` mounted in `RootLayout`.

---

## Testing

Run all tests with:

```bash
npm test
```

- **`tests/appearance.test.cjs`**: Verifies `appearanceInitScript` handles saved `light`/`dark` overrides, falls back to system preference for `system`/missing/invalid values, and degrades gracefully when `localStorage` throws.
- **`tests/readingActivity.test.cjs`**: Verifies `localDay()`, `readingStreak()`, `earliestReadingDay()`, `heatmapLevel()`, and `buildHeatmapWeeks()` (12-week Sun–Sat alignment, deduplication, future flags).
- **`tests/readingData.test.cjs`**: Verifies `slugifyId()`, bulk-action undo, cross-tab revision conflict rejection, unmarking vs. explicit Undo log preservation, backup round-trip fidelity, malformed backup rejection, and legacy key migration.

---

## Known Quirks & Important Constraints

1. **`SITE_URL` is mandatory:** Running `npm run build` or loading metadata without `SITE_URL` set in `.env` / environment will throw an error from `src/lib/site.ts`.
2. **Local `output/` folder:** Any local `output/` directory is untracked workspace output and not part of the application source.
3. **Google Fonts during offline builds:** `next/font/google` fetches `Geist` at build time, so `npm run build` requires network access to `fonts.googleapis.com`.

---

## Maintenance Protocol

Whenever you make changes to this repository:

1. Read this file first if starting a new session.
2. Keep the architectural sections above accurate if you add/remove files, env vars, storage keys, or scripts.
3. **Add a new entry at the top of the [Changelog](#changelog) below** with the date, summary, and bullet points of what changed (including affected files).

---

## Changelog

> Entries are listed in reverse chronological order (newest first).

### 2026-12-24 — Compact `1`/`0` Progress Storage
- Updated `src/lib/readingData.ts` (`toCompactReadingData`, `serializeReadingData`) and `src/hooks/useBibleProgress.ts` to serialize `progress` chapter arrays as `1` and `0` instead of `true` and `false` in `localStorage` and exported JSON backups, reducing stored character count by ~60%.
- Kept `validateReadingData()` and legacy migration backward-compatible with existing `true`/`false` records and backups, while rejecting invalid values (`2`, `"1"`, etc.).
- Added unit test coverage in `tests/readingData.test.cjs`.

### 2026-12-24 — Codebase Cleanup
- Removed empty `scripts/` directory and unused `src/instrumentation.ts`.
- Removed stale `public/sw.js` ignore entries from `.gitignore` and `eslint.config.mjs`.

### 2026-12-24 — Smooth Light/Dark Mode Transitions
- Added Framer Motion `AnimatePresence` rotate/scale/opacity swap for the Sun/Moon icons in `src/components/ThemeToggle.tsx` (respecting `useReducedMotion()`).
- Added a circular View Transitions API reveal originating from the toggle button in `src/hooks/useAppearance.ts` with a 300ms CSS color-crossfade fallback (`html.theme-transitioning`) in `src/app/globals.css`, disabled automatically when `prefers-reduced-motion: reduce` is set.

### 2026-12-24 — Daily Loop Overhaul, 12-Week Heatmap, Quick-Log, Settings & Accessibility Hardening
- **Header IA & Theme Simplification:**
  - Replaced `PalettePicker` and `AppearancePicker` with a single 2-state pressable `ThemeToggle` (Sun/Moon) button (`src/components/ThemeToggle.tsx`, `src/hooks/useAppearance.ts`) and a `SettingsDialog` gear icon (`src/components/SettingsDialog.tsx`) housing `ReadingBackup`.
  - Standardized on Manna's signature warm amber/stone palette and removed the 5 extra color palettes (`src/theme/palettes.ts`, `src/hooks/usePalette.ts`, `src/app/globals.css`, `src/app/layout.tsx`).
- **12-Week Reading Heatmap:**
  - Added `earliestReadingDay()`, `heatmapLevel()`, and `buildHeatmapWeeks()` in `src/lib/readingActivity.ts`.
  - Built `src/components/ReadingHeatmapDialog.tsx` triggered from the header streak pill, showing a tappable 12-week GitHub-style contribution grid with 4 intensity levels and daily chapter breakdowns.
- **Fast Chapter Logging (`1-tap` + `+ Log`):**
  - Converted Currently Reading cards' CTA in `src/app/page.tsx` to 1-tap `Read ch. N` logging (`markChapterRead`), keeping the mascot celebration visible; clicking the book title/progress area jumps to its chapter grid.
  - Added `src/components/QuickLogDialog.tsx` with a floating `+ Log` pill (automatically shifting above the Undo toast) offering 1-tap "Up next" buttons and any book/chapter logging.
- **Removed Inaccurate Offline Mode:**
  - Removed `src/components/OfflineStatus.tsx`, `scripts/build-service-worker.cjs`, `public/sw.js`, and the `postbuild` script from `package.json`; added one-time Service Worker unregistration + cache cleanup in `src/hooks/useBibleProgress.ts`; updated `src/lib/site.ts` copy.
- **Mobile Layout, Day-1 Onboarding, Accessibility & Polish:**
  - Switched Currently Reading to `grid-cols-1 sm:grid-cols-3`, replaced 3 empty dashed boxes with a single welcoming `"Choose your first book"` card, and switched Day-1/pre-start days in the 7-day strip to a calm neutral resting circle instead of sad mascots.
  - Updated `src/components/BookCard.tsx` with two-step bulk-toggle confirmation, `grid-cols-5 sm:grid-cols-10` chapter buttons (`min-h-11`), `nextChapter` highlight, `aria-controls`, slugified IDs (`slugifyId`), and WCAG AA contrast.
  - Hardened `useBibleProgress.ts` with 8-second hover/focus-pausable Undo toast, explicit read/unread `undoLabel`, manual dismiss, permanently mounted `role="status"`, and `localStorage`/`makeId()` fallbacks when `navigator.locks` or `crypto.randomUUID` is unavailable.
  - Fixed missing `<h1>`, `<dialog>` inner-padding click-to-close & Escape-during-restore, `type="button"` / `role="group"` / `aria-hidden` hygiene, mascot `scale-110` overflow, and removed blanket `html:not(.dark)` CSS overrides in `src/app/globals.css` plus unused `ProgressRing.tsx`.
  - Expanded unit tests in `tests/readingActivity.test.cjs` and `tests/readingData.test.cjs` (17/17 passing).

### 2026-12-24 — Project Documentation & Living Changelog
- Created [docs/MANNA.md](MANNA.md) as the central project reference, architecture guide, and living changelog for future development sessions.

### 2026-11-01 — Framer Motion & Smooth UI Transitions (`d64c235`, `1e86694`, `cf075d4`)
- Added `framer-motion` (`^14.9.0`) to `package.json`.
- Animated the `PalettePicker` popover open/close transition and the 7-day streak day-detail drawer with `AnimatePresence` + `motion.div`, respecting `useReducedMotion()`.
- Refined `globals.css`, `page.tsx`, `AppearancePicker.tsx`, and `PalettePicker.tsx` transitions and styling.
- Triggered CI rechecks (`1e86694`, `cf075d4`).

### 2026-11-01 — Mascot Expressions & Appearance Mode System (`0cba3a7`)
- Added mascot expression variants: `public/manna-mascot-sleepy.svg` (today unread) and `public/manna-mascot-sad.svg` (past missed days), and updated `public/manna-mascot.svg`.
- Updated `scripts/build-service-worker.cjs` to precache the new mascot SVGs.
- Implemented Light / Dark / System appearance switching (`src/theme/appearance.ts`, `src/hooks/useAppearance.ts`, `src/components/AppearancePicker.tsx`, `tests/appearance.test.cjs`).
- Removed `.env` from git tracking.

### 2026-10-31 — SEO, Sitemap, Robots & Google Site Verification (`ec463e0`, `727e475`)
- Added `src/lib/site.ts` (`SITE_URL` validation, `siteTitle`, `siteDescription`).
- Added `src/app/robots.ts` and `src/app/sitemap.ts`.
- Expanded `src/app/layout.tsx` metadata with `metadataBase`, canonical URL, OpenGraph, Twitter cards, and `GOOGLE_SITE_VERIFICATION` meta tag support.
- Updated `.gitignore` to ignore `.env` files.

### 2026-10-31 — Author Signature & CI Retrigger (`12f3880`, `d0cd72f`)
- Added author signature comment in `src/app/page.tsx`.
- Retriggered Vercel deployment checks.

### 2026-10-31 — Offline PWA, Atomic Storage v1, Backup/Restore & Redesigned UX (`ad877dd`)
- Introduced versioned atomic storage (`manna-reading-state-v1`) in `src/lib/readingData.ts` with strict validation, non-destructive legacy key migration, revision-guarded Undo, and Web Locks (`navigator.locks`) concurrency safety in `src/hooks/useBibleProgress.ts`.
- Extracted streak and local calendar logic into `src/lib/readingActivity.ts`.
- Added JSON backup export/import with confirmation dialog in `src/components/ReadingBackup.tsx`.
- Added initial offline PWA support (`scripts/build-service-worker.cjs`, `src/components/OfflineStatus.tsx`, PWA icons, `public/manna-mascot.svg`, `public/manifest.json`).
- Refactored `src/app/page.tsx` and `src/components/BookCard.tsx` with controlled expanded state, 3-book "Currently reading" workflow with replacement `<dialog>`, and smooth CSS grid-row chapter collapse.
- Added ESLint 9 flat config (`eslint.config.mjs`), Turbopack root config (`next.config.ts`), and unit tests (`tests/readingActivity.test.cjs`, `tests/readingData.test.cjs`).

### 2026-05-24 — Vercel Analytics (`c749554`)
- Installed `@vercel/analytics` and mounted `<Analytics />` in `src/app/layout.tsx`.

### 2026-05-24 — Custom Color Palettes (`bbd48d7`)
- Added 6 selectable color palettes (`src/theme/palettes.ts`, `src/hooks/usePalette.ts`, `src/components/PalettePicker.tsx`, CSS RGB variables in `src/app/globals.css`).

### 2026-05-14 — Build & Configuration Fixes (`137454e`)
- Updated dependencies in `package.json` / `package-lock.json` and `tsconfig.json`.
- Added `src/instrumentation.ts` and fixed `src/app/layout.tsx`.

### 2026-05-14 — Initial Commit (`d017999`)
- Bootstrapped Next.js + TypeScript + Tailwind CSS Bible reading tracker (`bible-tracker`).
- Added canonical 66-book dataset (`src/data/bible.ts`), initial `useBibleProgress.ts` hook, `BookCard.tsx`, `ProgressRing.tsx`, `page.tsx`, `layout.tsx`, and `public/manifest.json`.

---

<!--
### YYYY-MM-DD — Short Title of Change
- Describe what was added, changed, or fixed.
- List key files modified.
-->
