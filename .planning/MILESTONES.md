# Milestones: Taper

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
