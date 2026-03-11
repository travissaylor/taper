# Taper

## What This Is

A private, local-only kratom reduction tracker that helps users gradually taper their usage through a clean, minimal logging experience. Taper plan as first-class citizen, bottom drawer dose/craving entry with device keyboard, mood and intensity tracking, and progress visualization showing actual consumption against the plan. No accounts, no social features, no cloud — just a calm, non-judgmental logbook that turns raw dose logs into visible momentum.

## Core Value

Every interaction makes logging a dose or craving take less than 10 seconds, so the user actually does it — because consistent tracking is what makes gradual reduction work.

## Requirements

### Validated

- ✓ Next.js App Router with React 19 and TypeScript — v1.0
- ✓ Tailwind CSS v4 styling with dark mode support — v1.0
- ✓ pnpm package management — v1.0
- ✓ Local-only data storage (IndexedDB via Dexie, no accounts, no cloud) — v1.0
- ✓ Unit conversion setup (capsule weight configuration) — v1.0
- ✓ Dose logging with amount entry and unit memory — v1.0
- ✓ Craving logging tracked separately from doses — v1.0
- ✓ Today screen with running total and time since last dose — v1.0
- ✓ Progress charts (weekly consumption, dose delay, craving resistance) — v1.0
- ✓ Insight cards based on data patterns — v1.0
- ✓ History calendar with entry editing — v1.0
- ✓ Persistent storage (Safari ITP mitigation) — v1.0
- ✓ PWA with offline support — v1.0
- ✓ Taper plan as first-class citizen (set current dose + weekly reduction upfront) — v1.1
- ✓ Dose logging via bottom drawer with device keyboard (no custom numpad) — v1.1
- ✓ Mood gradient slider on dose entry (red→yellow→green, 0-1 normalized) — v1.1
- ✓ Craving logging redesigned with intensity slider (same drawer pattern) — v1.1
- ✓ Today page: daily total (tap to toggle g/caps), time since last dose, days until taper done — v1.1
- ✓ Today entries list (editable inline or via detail screen) — v1.1
- ✓ Taper plan visualization on Progress page (actual vs plan line, future projections) — v1.1
- ✓ History rework: entries shown below calendar for selected day — v1.1
- ✓ Shared entry component between Today and History — v1.1
- ✓ Bottom nav: icons only (no text labels), more descriptive icons — v1.1
- ✓ Visual cleanup: keep teal, remove yellows, minimal aesthetic — v1.1
- ✓ Remove baseline gate (goals set upfront) — v1.1
- ✓ Remove milestones feature — v1.1
- ✓ Remove custom numpad — v1.1
- ✓ Capsule weight configuration in taper setup flow — v1.1
- ✓ PWA icons for iOS/Android home screens — v1.1
- ✓ Full offline support (service worker caches _next/static and all routes) — v1.1

### Active

(None — planning next milestone)

### Out of Scope

- Social features / sharing — privacy is the whole point
- User accounts / login — local-only by design
- Push notifications — opt-in gentle cards only
- Real-time sync across devices — contradicts local-only philosophy
- Milestones/achievements — removed in v1.1, may revisit later

## Context

Shipped v1.1 with 5,357 LOC TypeScript.
Tech stack: Next.js 16 + React 19, Tailwind CSS 4, Dexie (IndexedDB), Zustand, vaul (drawers), lucide-react (icons).
App is fully functional as a PWA with offline support.
Two milestones shipped (v1.0 MVP + v1.1 Refactor & Simplify).

## Constraints

- **Privacy**: All data stays on device — no server, no accounts, no analytics
- **Tech stack**: Next.js 16 + React 19 + Tailwind CSS 4 (already scaffolded)
- **Speed**: Dose logging must take < 10 seconds from tap to confirmed
- **Tone**: Non-judgmental, calm, science-informed — never punishing

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| No streak counters | Shame spirals from broken streaks are #1 relapse driver | ✓ Good |
| Craving log as first-class feature | Separating urge from use is core to ACT/CBT frameworks | ✓ Good |
| Removed baseline gate (v1.1) | 5-7 day wait frustrated users; upfront taper setup is simpler | ✓ Good |
| Dual unit support (g + capsules) | Forcing single unit creates friction at worst moment | ✓ Good |
| Local storage only | Privacy is the whole point; less friction, more trust | ✓ Good |
| Optional mood tags (float slider) | Correlating mood with usage is valuable but mandatory logging kills compliance | ✓ Good |
| Fixed-gram step-down taper model | Simpler UX and deterministic math vs percentage-based | ✓ Good |
| vaul bottom drawers | Device keyboard + visible confirm button; iOS keyboard avoidance | ✓ Good |
| Removed milestones/achievements | Binary framing not effective for reduction context | ✓ Good |
| type="text" inputMode="decimal" convention | Avoids browser quirks with type="number" | ✓ Good |

---
*Last updated: 2026-03-11 after v1.1 milestone*
