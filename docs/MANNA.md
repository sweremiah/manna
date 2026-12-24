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
8. [Offline / PWA Architecture](#offline--pwa-architecture)
9. [SEO & Analytics](#seo--analytics)
10. [Testing](#testing)
11. [Known Quirks & Important Constraints](#known-quirks--important-constraints)
12. [Maintenance Protocol](#maintenance-protocol)
13. [Changelog](#changelog)

---

## Project Overview

**Manna** is a local-first, offline-capable Bible reading tracker built with Next.js (App Router). It allows users to:

- Track read/unread status across all **66 books** and **1,189 chapters** of the Bible (39 Old Testament, 27 New Testament).
- Build and view a **daily reading streak** with a 7-day mascot calendar and expandable daily activity log.
- Bookmark up to **3 "Currently reading"** books for quick continuation.
- Customize **6 color palettes** and **3 appearance modes** (`system`, `light`, `dark`) with zero flash of unstyled content (FOUC).
- **Export and import** validated JSON backups of all reading progress, logs, and bookmarks.
- Install and use the app **offline** as a Progressive Web App (PWA) with a build-generated Service Worker.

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
npm run build     # Production build (automatically runs `postbuild` to generate public/sw.js)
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
│   ├── manifest.json                 # PWA Web App Manifest
│   ├── sw.js                         # [GENERATED & GITIGNORED] Offline Service Worker
│   ├── manna-mascot.svg              # Happy mascot (header & completed days)
│   ├── manna-mascot-sleepy.svg       # Sleepy mascot (today, not yet read)
│   ├── manna-mascot-sad.svg          # Sad mascot (past missed days)
│   ├── favicon.ico                   # Browser favicon
│   ├── apple-touch-icon.png          # iOS home screen icon (180x180)
│   ├── icon-192.png                  # PWA icon (192x192)
│   ├── icon-512.png                  # PWA icon & OG/Twitter image (512x512)
│   └── icon-maskable-512.png         # Maskable PWA icon (512x512)
├── scripts/
│   └── build-service-worker.cjs      # `postbuild` script that writes public/sw.js
├── src/
│   ├── instrumentation.ts            # Empty Next.js instrumentation hook
│   ├── app/
│   │   ├── globals.css               # Tailwind layers, palette CSS vars, light-mode contrast overrides, animations
│   │   ├── layout.tsx                # Root layout, SEO/OG metadata, pre-paint theme scripts, Vercel Analytics
│   │   ├── page.tsx                  # Main client page (Home): streak, progress, currently reading, book list, undo toast, replace dialog
│   │   ├── robots.ts                 # Dynamic robots.txt route
│   │   └── sitemap.ts                # Dynamic sitemap.xml route
│   ├── components/
│   │   ├── AppearancePicker.tsx      # <select> for System / Light / Dark appearance
│   │   ├── BookCard.tsx              # Expandable book card with bookmark toggle, progress bar, chapter grid
│   │   ├── OfflineStatus.tsx         # Production SW registration + online/offline status banner
│   │   ├── PalettePicker.tsx         # Popover menu combining AppearancePicker + 6 color palettes
│   │   ├── ProgressRing.tsx          # SVG circular progress ring (currently unused in page.tsx)
│   │   └── ReadingBackup.tsx         # JSON export/import UI with confirmation <dialog>
│   ├── data/
│   │   └── bible.ts                  # Canonical 66-book BIBLE_BOOKS list and TOTAL_CHAPTERS (1,189)
│   ├── hooks/
│   │   ├── useAppearance.ts          # External-store hook syncing appearance across tabs & OS media query
│   │   ├── useBibleProgress.ts       # Main reading state hook (Web Locks atomic writes, undo, stats, backup)
│   │   └── usePalette.ts             # External-store hook syncing color palette across tabs & theme-color meta
│   ├── lib/
│   │   ├── readingActivity.ts        # `localDay()` formatter and `readingStreak()` calculator
│   │   ├── readingData.ts            # Schema, validation, legacy migration, `changeChapters()`, `undoReading()`
│   │   └── site.ts                   # Site URL validation, title, and description constants
│   └── theme/
│       ├── appearance.ts             # Appearance types, storage key, normalizer, pre-paint init script
│       └── palettes.ts               # Palette definitions (6 palettes), default, storage key, lookup helper
├── tests/
│   ├── appearance.test.cjs           # Tests pre-paint appearance init script
│   ├── readingActivity.test.cjs      # Tests local calendar day & streak calculation edge cases
│   └── readingData.test.cjs          # Tests undo, multi-tab conflict guard, backup validation, legacy migration
├── eslint.config.mjs                 # Flat ESLint config (ignores .next, out, build, next-env.d.ts, public/sw.js)
├── next.config.ts                    # Sets `turbopack.root = __dirname`
├── postcss.config.js                 # Tailwind + Autoprefixer
├── tailwind.config.ts                # `darkMode: "selector"`, dynamic `primary-*` RGB CSS variable scale
└── tsconfig.json                     # Path alias `@/*` -> `./src/*`
```

---

## Core Data Model & Storage Engine

### Authoritative Storage Key & Schema

Defined in `src/lib/readingData.ts`:

- **Storage Key:** `manna-reading-state-v1` (`STATE_KEY`)
- **Shape (`ReadingData`):**
  ```ts
  interface ReadingData {
    version: 1;
    revision: string;                   // UUID rotated on every write
    progress: Record<string, boolean[]>; // Keyed by exact book name; array length === book.chapters
    logs: LogEntry[];                   // Most recent first (unshift)
    readingBooks: string[];             // Max 3 unique valid book names
  }

  interface LogEntry {
    id: string;                         // Unique UUID
    bookName: string;
    chapterIndex: number;               // 0-based index
    date: string;                       // ISO 8601 timestamp
    note?: string;                      // Optional note (preserved on backup round-trips)
  }
  ```

### Atomic Multi-Tab Persistence (`useBibleProgress.ts`)

1. **Web Locks API (`navigator.locks.request(STATE_KEY, ...)`):** Every mutation (`toggleChapter`, `markBookComplete`, `bookmarkBook`, `undoLastReading`, `importReading`) acquires an exclusive lock, re-reads fresh state from `localStorage`, applies the pure transformation, writes back atomically, and then updates React state.
2. **Cross-tab sync:** Listens to `window` `"storage"` and `"focus"` events to refresh state and clear stale undo prompts.
3. **Midnight / day rollover:** A 30-second interval updates `today` (`localDay(new Date())`) so the 7-day calendar and streak stay accurate across midnight without a page reload.
4. **Legacy Migration (Non-destructive):** If `manna-reading-state-v1` does not exist yet, `loadReadingData()` reads legacy keys (`bible-reading-progress`, `bible-reading-logs`, `manna-currently-reading`, `bible-reading-favorites`) without deleting them. The first successful edit writes the new v1 record.

### Undo & History Semantics

- **Unmarking a chapter** sets `progress[book][index] = false` but **preserves historical `logs`** (so genuinely past reading isn't erased).
- **Explicit Undo** (available for 3 seconds via the bottom toast) restores the exact `previous` snapshot—removing accidental log entries as well.
- **Multi-tab Undo Guard:** `undoReading()` verifies `current.revision === undo.revision`. If another tab modified state in the meantime, undo fails safely with an error instead of overwriting newer changes.

### Backup Export & Import (`ReadingBackup.tsx`)

- **Export:** Downloads `manna-backup-YYYY-MM-DD.json` containing the validated `ReadingData` plus an `exportedAt` ISO timestamp.
- **Import:** Enforces a **5 MB file size limit**, parses JSON, runs strict `validateReadingData()` (checks version, all 66 books & exact chapter array lengths, unique log IDs, valid chapter indices & dates, ≤ 3 unique valid bookmarks), and opens a confirmation `<dialog>` showing chapter and bookmark counts before replacing device data.

---

## Features & UI Architecture

All primary UI lives in `src/app/page.tsx` (`"use client"`):

1. **Sticky Header:**
   - Brand link with happy mascot (`/manna-mascot.svg`).
   - Streak pill badge (`FireIcon` + `{streak} day(s)`).
   - `PalettePicker` button opening the theme & appearance popover.
2. **7-Day Reading Streak Calendar:**
   - Displays the last 7 local calendar days ending on `today`.
   - Mascot expression per day:
     - Completed (`entries.length > 0`): `/manna-mascot.svg`
     - Today, not yet completed: `/manna-mascot-sleepy.svg`
     - Past day, missed: `/manna-mascot-sad.svg`
   - First chapter/book completion of today triggers the `.mascot-celebrate` bounce animation.
   - Clicking any day expands/collapses a Framer Motion (`AnimatePresence`) panel listing deduplicated `{bookName} {chapterIndex + 1}` chips read that day.
3. **Overall Reading Progress:**
   - Accessible `role="progressbar"` showing `{totalRead}/{totalChapters}` and percentage, plus Old Testament and New Testament completion percentages.
4. **Currently Reading (3-slot Grid):**
   - Displays up to 3 bookmarked books with progress bar, remove-bookmark button, and a **Continue · {nextChapter}** button (or **Choose next** if complete).
   - Clicking Continue clears filters/search, expands that book's `BookCard`, waits 240ms for the collapse transition, and focuses + scrolls to `#chapter-{name}-{nextChapter}`.
   - Attempting to bookmark a 4th book opens a native `<dialog>` allowing the user to pick which of the 3 spots to replace (preserving all chapter progress).
5. **All Books Section:**
   - Search input (case-insensitive substring match on book name).
   - Filter tabs: `All books`, `Old Testament`, `New Testament`.
   - Sorted with bookmarked (`isFavorite`) books pinned to the top.
   - Each book renders a `BookCard`:
     - Uses CSS `grid-template-rows: 0fr -> 1fr` (`.chapter-collapse`) with `inert={!expanded}` and `aria-hidden={!expanded}` for smooth, keyboard-safe expand/collapse.
     - Includes "Mark all read" / "Mark unread" bulk toggle and a responsive 6-column / 10-column chapter button grid.
6. **Footer Utilities:**
   - `OfflineStatus` (live status text) and `ReadingBackup` (Export / Import).
   - Floating Undo toast at the bottom of the viewport when `undoLabel` is active.
   - Visually hidden `role="status"` live region for bookmark announcements.

---

## Theming & Appearance System

### Color Palettes (`src/theme/palettes.ts` + `src/hooks/usePalette.ts` + `src/app/globals.css`)

- **Storage Key:** `manna-palette` (defaults to `"manna"`).
- **Available Palettes:**
  - `manna` (`#f59e0b` amber)
  - `olive` (`#10b981` emerald)
  - `wine` (`#f43f5e` rose)
  - `ocean` (`#0ea5e9` sky)
  - `lavender` (`#8b5cf6` violet)
  - `pink` (`#ec4899` pink)
- **Mechanism:** `document.documentElement.dataset.palette` activates CSS custom properties (`--primary-50` through `--primary-950` as space-separated RGB channels) consumed by Tailwind's `primary` color scale (`rgb(var(--primary-500) / <alpha-value>)`). Also updates `<meta name="theme-color">`.

### Appearance Mode (`src/theme/appearance.ts` + `src/hooks/useAppearance.ts`)

- **Storage Key:** `manna-theme` (values: `"system" | "light" | "dark"`, defaults to `"system"`).
- **Mechanism:** Tailwind uses `darkMode: "selector"`. `useAppearance` toggles `document.documentElement.classList.toggle("dark", ...)` and sets `data-appearance`. Listens to OS `prefers-color-scheme: dark` changes and cross-tab `storage` events.
- **FOUC Prevention:** `src/app/layout.tsx` injects both `paletteInitScript` and `appearanceInitScript` synchronously in `<head>` before first paint, with `suppressHydrationWarning` on `<html>` and `<body>`.
- **Light Mode Contrast Overrides:** `src/app/globals.css` includes `@layer utilities` rules scoped to `html:not(.dark)` to keep stone text, borders, rings, placeholders, and `bg-primary-50` high-contrast and legible in light mode.
- **Reduced Motion:** Both CSS (`@media (prefers-reduced-motion: reduce)`) and JS (`useReducedMotion()` + `window.matchMedia`) disable transitions, animations, and smooth scrolling when requested by the OS.

---

## Offline / PWA Architecture

- **Web App Manifest:** `public/manifest.json` (`display: "standalone"`, `start_url: "/"`, standard + maskable icons).
- **Service Worker Generator:** `scripts/build-service-worker.cjs` runs automatically via `npm run build` (`postbuild` hook).
  - Reads `.next/BUILD_ID` to version the cache (`manna-offline-<BUILD_ID>`).
  - Precaches `/`, public icons/mascots/manifest, and all `.next/static` `.js`, `.css`, `.woff`, `.woff2`, `.png`, `.svg` assets.
  - **Install:** `cache.addAll(ASSETS)`.
  - **Activate:** Deletes old `manna-offline-*` caches and calls `self.clients.claim()`.
  - **Fetch:**
    - `navigate` requests to `/`: **Network-first**, falling back to cached `/` when offline.
    - Precached static assets: **Cache-first**, falling back to network.
  - Writes output to `public/sw.js` (gitignored so build hashes don't pollute git).
- **Registration:** `src/components/OfflineStatus.tsx` registers `/sw.js` with `{ updateViaCache: "none" }` **only when `process.env.NODE_ENV === "production"`**.

---

## SEO & Analytics

- **Metadata (`src/app/layout.tsx`):** Canonical URL, title template (`%s | Manna`), OpenGraph + Twitter cards pointing to `/icon-512.png`, Apple Web App meta tags, and optional Google Search Console verification.
- **Crawl Routes:** `src/app/robots.ts` (allows `/` and points to `${siteUrl}/sitemap.xml`) and `src/app/sitemap.ts` (lists `${siteUrl}/`).
- **Analytics:** `<Analytics />` from `@vercel/analytics/next` mounted in `RootLayout`.

---

## Testing

Run all tests with:

```bash
npm test
```

Tests live in `tests/*.test.cjs` and use Node's built-in `node:test` + `node:assert/strict`. Because the source files are TypeScript, tests transpile them in-memory using `typescript`'s `transpileModule` (and `node:vm` for inline browser scripts):

- **`tests/appearance.test.cjs`**: Verifies `appearanceInitScript` handles saved `light`/`dark` overrides without touching `data-palette`, falls back to system preference for `system`/missing/invalid values, and degrades gracefully when `localStorage` throws.
- **`tests/readingActivity.test.cjs`**: Verifies `localDay()` at local midnight and `readingStreak()` across month boundaries, yesterday-grace-period logic, gap handling, and invalid/future date filtering.
- **`tests/readingData.test.cjs`**: Verifies bulk-action undo, cross-tab revision conflict rejection, unmarking vs. explicit Undo log preservation, backup round-trip fidelity (including optional notes), malformed backup rejection, and non-destructive legacy key migration.

---

## Known Quirks & Important Constraints

1. **`SITE_URL` is mandatory:** Running `npm run build` or loading metadata without `SITE_URL` set in `.env` / environment will throw an error from `src/lib/site.ts`.
2. **Web Locks require a secure context:** Saving reading changes uses `navigator.locks`, which only works on `https://` or `http://localhost` (not plain HTTP LAN IPs).
3. **`public/sw.js` is generated, not tracked:** Never edit `public/sw.js` directly—edit `scripts/build-service-worker.cjs` and run `npm run build`.
4. **Unused component:** `src/components/ProgressRing.tsx` is currently not imported anywhere (retained from earlier UI iterations).
5. **Local `output/` folder:** Any local `output/` directory is untracked workspace output and not part of the application source.

---

## Maintenance Protocol

Whenever you make changes to this repository:

1. Read this file first if starting a new session.
2. Keep the architectural sections above accurate if you add/remove files, env vars, storage keys, or scripts.
3. **Add a new entry at the top of the [Changelog](#changelog) below** with the date, summary, and bullet points of what changed (including affected files).

---

## Changelog

> Entries are listed in reverse chronological order (newest first).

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
- Implemented full Light / Dark / System appearance switching:
  - Added `src/theme/appearance.ts` (storage key `manna-theme`, `normalizeAppearance`, pre-paint `appearanceInitScript`).
  - Added `src/hooks/useAppearance.ts` with `useSyncExternalStore`, OS media query listener, and cross-tab sync.
  - Added `src/components/AppearancePicker.tsx` integrated into `PalettePicker.tsx`.
  - Enabled `darkMode: "selector"` in `tailwind.config.ts` and injected `appearanceInitScript` in `src/app/layout.tsx`.
  - Added light-mode contrast utilities and `.mascot-celebrate` animation updates in `src/app/globals.css`.
  - Added unit tests in `tests/appearance.test.cjs`.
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
- Added offline PWA support:
  - Created `scripts/build-service-worker.cjs` and `postbuild` script to generate `public/sw.js` (added to `.gitignore`).
  - Added `src/components/OfflineStatus.tsx` for production SW registration and online/offline status.
  - Added PWA icons (`favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`), `public/manna-mascot.svg`, and updated `public/manifest.json`.
- Refactored `src/app/page.tsx` and `src/components/BookCard.tsx` with controlled expanded state, 3-book "Currently reading" workflow with replacement `<dialog>`, and smooth CSS grid-row chapter collapse.
- Refactored `src/hooks/usePalette.ts` to use `useSyncExternalStore` with cross-tab sync.
- Added ESLint 9 flat config (`eslint.config.mjs`), Turbopack root config (`next.config.ts`), and unit tests (`tests/readingActivity.test.cjs`, `tests/readingData.test.cjs`).

### 2026-05-24 — Vercel Analytics (`c749554`)
- Installed `@vercel/analytics` and mounted `<Analytics />` in `src/app/layout.tsx`.

### 2026-05-24 — Custom Color Palettes (`bbd48d7`)
- Added 6 selectable color palettes (`manna`, `olive`, `wine`, `ocean`, `lavender`, `pink`) in `src/theme/palettes.ts` and CSS RGB variables in `src/app/globals.css`.
- Added `src/hooks/usePalette.ts` and `src/components/PalettePicker.tsx`.
- Wired `tailwind.config.ts` `primary` color scale to CSS variables and added pre-paint `paletteInitScript` in `src/app/layout.tsx`.
- Updated `page.tsx`, `BookCard.tsx`, and `ProgressRing.tsx` to use dynamic `primary-*` tokens.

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
