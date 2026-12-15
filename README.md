<div align="center">

![Embr — Gamified Practice Coach for Adobe Photoshop & After Effects](docs/embr-banner.svg)

<br />

<img src="https://img.shields.io/badge/PWA-Installable-F2613F?style=for-the-badge&labelColor=481E14" alt="PWA Installable" />
<img src="https://img.shields.io/badge/React_19-Vite_8-F2613F?style=for-the-badge&labelColor=481E14" alt="React 19 + Vite 8" />
<img src="https://img.shields.io/badge/Tailwind_CSS-v4-F2613F?style=for-the-badge&labelColor=481E14" alt="Tailwind CSS v4" />
<img src="https://img.shields.io/badge/Storage-Local_Offline-F2613F?style=for-the-badge&labelColor=481E14" alt="Offline-First Local Storage" />

</div>

---

## What is Embr?

**Embr** is a mobile-first Progressive Web App and personal practice coach built for beginner-to-intermediate designers preparing for motion graphics and animation asset internships.

Instead of simulating Adobe tools in the browser, Embr keeps you practicing inside the real **Adobe Photoshop** and **Adobe After Effects** on your computer—then gives you a warm, game-inspired home base to organize your three-day sprints, attach visual proof of your work, light up your skill tree, and keep your daily flame alive.

<div align="center">

![Embr App Walkthrough](docs/embr-demo.gif)

</div>

---

## Core Features

| Feature | What It Does |
| :--- | :--- |
| **Software Selection Onboarding** | Pick **Adobe Photoshop**, **Adobe After Effects**, or **both** on launch. Backed by an extensible catalog (`src/data/software.ts`) ready for future creative tools. |
| **Three-Day Practice Blocks** | 6 beginner-to-intermediate blocks per program (**12 blocks total**, 31 specific hands-on tasks) with rolling 3-day date windows instead of rigid daily quotas. |
| **Photo & Camera Proof** | Attach screenshots or camera photos when marking tasks complete. Client-side compression keeps local storage snappy while feeding your **Work Gallery**. |
| **Points, Levels & Ember Burst** | Earn points per task (`+40`), photo proof (`+15`), early block finish (`+50`), full-proof block (`+45`), and weekly projects (`+120`). Unlock ranks from **Spark** to **Phoenix** with a celebratory ember burst. |
| **Daily Streaks & Reminders** | Track consecutive practice days via completed tasks or quick 10-minute check-ins. Configure daily reminder hours using the **Notifications API + Service Worker**, with a gentle in-app banner fallback. |
| **Project of the Week** | Weekly featured mini-brief with a rolling Sunday deadline, deliverables checklist, badge reward, and gallery showcase. |
| **Interactive Skills Map** | Visual prerequisite node graph for Photoshop (`Layers`, `Selections`, `Masks`, `Adjustments`, `Typography`, `Blending Modes`, `Retouching`) and After Effects (`Keyframes`, `Easing`, `Shape Layers`, `Text Animation`, `Masks`, `Parenting`, `Expressions`). |
| **Curated Resources & Ratings** | Every task includes inline **YouTube embed previews** and **official Adobe Help articles**. Vote tutorials up or down to float the best resources to the top. |
| **Block Reflection Notes** | Log what clicked or tripped you up on any task; all notes automatically aggregate inside each block summary in your **Plan**. |
| **Offline-First PWA** | Installable on Android Chrome, iOS Safari (`Add to Home Screen`), and Desktop Chrome/Edge with full offline asset caching and an in-app install prompt. |

---

## Visual Theme & Palette

Embr is designed like **warm light in a dark room**—avoiding harsh neon glare while keeping every surface crisp, legible, and tactile across mobile and desktop screens.

<div align="center">

![Embr Color Palette](docs/embr-palette.svg)

</div>

- **Typography**: `Bricolage Grotesque` for expressive display headings and numerals, `Plus Jakarta Sans` for friendly body prose, and `JetBrains Mono` (`tabular-nums`) for dates, timers, and progress readouts.
- **Navigation**: Ergonomic 5-tab bottom bar (`Home`, `Plan`, `Skills`, `Gallery`, `Profile`) on mobile viewports, expanding cleanly to a 240px left sidebar on desktop.

---

## Level Progression

| Level | Title | Points Required | Milestone |
| :---: | :--- | :---: | :--- |
| **1** | **Spark** | `0+` | First light on the canvas |
| **2** | **Flicker** | `150+` | Finding daily rhythm |
| **3** | **Kindle** | `350+` | Building real studio habits |
| **4** | **Blaze** | `650+` | Consistent creative momentum |
| **5** | **Inferno** | `1050+` | Sharp craft under deadlines |
| **6** | **Phoenix** | `1600+` | Internship-ready motion & design |

---

## Project Structure

```text
├── docs/                      # README visual banner, color swatches, and demo GIF
├── public/                    # SVG icon + 180px, 192px, 512px, and maskable PNG icons
├── src/
│   ├── components/            # Modular screens (Home, Plan, Skills, Gallery, Profile) & modals
│   ├── data/
│   │   ├── software.ts        # Extensible software registry (Photoshop, After Effects)
│   │   ├── plans.ts           # 3-day starter blocks & Weekly Projects
│   │   ├── resources.ts       # Single file for all YouTube embeds & article links
│   │   └── skills.ts          # Skill graph nodes, descriptions & prerequisites
│   ├── hooks/
│   │   ├── usePWAInstall.ts   # Chromium beforeinstallprompt + iOS Safari detection
│   │   └── useOnlineStatus.ts # Real-time offline banner state
│   ├── types/embr.ts          # Core TypeScript domain types
│   └── utils/
│       ├── gamification.ts    # Pure streak, level, bonus, date-window & skill math
│       ├── gamification.test.ts # Deterministic unit tests (node:test)
│       ├── notifications.ts   # Notifications API + Service Worker trigger helpers
│       └── storage.ts         # Local persistence adapter & client image compressor
└── vite.config.ts             # Vite + Tailwind v4 + vite-plugin-pwa configuration
```

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** (or compatible package manager)

### Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

> **Tip:** Append `?autostart=1` to skip onboarding during local testing (`http://localhost:3000/?autostart=1`).

### Verification & Build

```bash
# Run decoupled domain logic unit tests
npx --yes tsx --test src/utils/gamification.test.ts

# Type-check the TypeScript codebase
npm run lint

# Build the production PWA bundle into dist/
npm run build
```

---

## Customizing Content

- **Add or edit tutorials**: Open `src/data/resources.ts` to swap YouTube `videoId` values or external article URLs in one central place.
- **Expand practice tracks**: Add a new software entry in `src/data/software.ts`, append blocks in `src/data/plans.ts`, and map its skill nodes in `src/data/skills.ts`—the UI renders new software tracks automatically.
- **Swap local storage for a backend later**: All read/write operations live cleanly inside `src/utils/storage.ts`.
