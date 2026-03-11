# Milestones: Taper

## v1.1 — Refactor & Simplify

**Completed:** 2026-03-11
**Phases:** 5–10 (18 plans, 71 commits)
**Requirements:** 31/31 complete
**Lines of code:** 5,357 TypeScript (+8,033 net)

### What Shipped
- Stripped dead features (milestones, numpad, baseline gate) with Dexie v3→v4 and Zustand v3→v4 migrations
- Bottom drawer dose/craving logging with device keyboard (vaul), mood and intensity gradient sliders
- Unified EntryCard component shared between Today page and History
- Taper plan as first-class data model: setup screen, daily target, days remaining, Settings editing
- Progress page taper chart: actual consumption vs plan line with future projections
- Capsule gram weight configuration in taper setup flow
- Icons-only nav bar with lucide-react and aria-labels
- Visual cleanup: teal-only palette, flattened cards, minimal aesthetic
- PWA icons (iOS apple-touch-icon, Android any/maskable split) and expanded service worker for full offline support

### Key Decisions
- Fixed-gram step-down replaces percentage-based taper model (simpler UX, deterministic math)
- Remove baseline gate — users set taper goal upfront (no 5-7 day wait)
- Remove milestones/achievements — binary framing not effective for reduction
- vaul bottom drawers over full-screen modals (keyboard avoidance)
- Never use input[type=number] — type="text" inputMode="decimal" convention
- Mood as normalized float (0-1) instead of string union
- EntryCard accordion controlled by parent (isExpanded/onExpand/onCollapse props)

---

## v1.0 — Core Taper Tracker

**Completed:** 2026-03-10
**Phases:** 1–4 (13 plans)
**Requirements:** 39/39 complete

### What Shipped
- Local-first data layer (IndexedDB + Dexie, persistent storage, PWA)
- Dose logging with custom numpad (<10s entry)
- Craving logging (one-tap with optional intensity)
- Today screen (doses vs target, running total, time since last dose)
- History calendar with day detail and entry editing
- Onboarding flow with baseline gate (5-7 day wait)
- Auto-suggested taper plan (~10% weekly reduction)
- Soft directional goals (reduce amount, reduce frequency, push first dose later)
- Permanent milestones (cumulative, can't be lost)
- Progress charts (weekly consumption, dose delay trends, craving resistance)
- Gentle insight cards (time patterns, weekly comparisons)

### Key Decisions
- No streak counters (shame spiral prevention)
- Baseline gate before goals
- Local-only storage (IndexedDB via Dexie)
- Hand-written service worker (no Workbox)
- Dexie EntityTable pattern for TypeScript inference
- ISO 8601 strings for all timestamps
