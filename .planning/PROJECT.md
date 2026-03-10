# Taper

## What This Is

A private, local-only kratom reduction tracker that helps users gradually taper their usage through science-informed dose logging, craving tracking, and progress visualization. No accounts, no social features, no cloud — just a calm, non-judgmental logbook that turns raw dose logs into visible momentum.

## Core Value

Every interaction makes logging a dose or craving take less than 10 seconds, so the user actually does it — because consistent tracking is what makes gradual reduction work.

## Requirements

## Current Milestone: v1.1 Refactor & Simplify

**Goal:** Strip the app down to a cleaner, more minimal experience — taper plan as first-class citizen, device keyboard instead of custom numpad, redesigned logging drawers, and visual cleanup.

**Target features:**
- Taper plan as first-class citizen (set goals upfront, no baseline gate)
- Dose logging via bottom drawer with device keyboard and mood gradient slider
- Craving logging redesigned with intensity slider (same drawer pattern)
- Clean Today page (tap-toggle grams/capsules, time since last dose, days until done)
- Taper plan visualization on Progress page (actual vs plan, future projections)
- History rework (entries below calendar, shared component with Today)
- Visual cleanup (keep teal, remove yellows, icons-only nav)
- Remove milestones, custom numpad, and baseline gate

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

### Active

- [ ] Taper plan as first-class citizen (set current dose + weekly reduction upfront)
- [ ] Dose logging via bottom drawer with device keyboard (no custom numpad)
- [ ] Mood gradient slider on dose entry (red→yellow→green, 0-1 normalized)
- [ ] Craving logging redesigned with intensity slider (same drawer pattern)
- [ ] Today page: daily total (tap to toggle g/caps), time since last dose, days until taper done
- [ ] Today entries list (editable inline or via detail screen)
- [ ] Taper plan visualization on Progress page (actual vs plan line, future projections)
- [ ] History rework: entries shown below calendar for selected day
- [ ] Shared entry component between Today and History
- [ ] Bottom nav: icons only (no text labels), more descriptive icons
- [ ] Visual cleanup: keep teal, remove yellows, minimal aesthetic
- [ ] Remove baseline gate (goals set upfront, insights suggest adjustments)
- [ ] Remove milestones feature
- [ ] Remove custom numpad

### Out of Scope

- Social features / sharing — privacy is the whole point
- User accounts / login — local-only by design
- Push notifications — opt-in gentle cards only
- Withdrawal symptom tracker — future milestone
- Journal prompts / trigger identification — future milestone
- Export to PDF — future milestone
- Real-time sync across devices — contradicts local-only philosophy
- Milestones/achievements — removed in v1.1, may revisit later

## Context

- Kratom binds to opioid receptors; abrupt cessation causes real withdrawal symptoms
- Clinical consensus: taper slowly (~10% per week), delay first dose, track cravings separately
- Shame/streaks are the #1 relapse driver — app must frame setbacks as data, not failure
- Target user: someone actively trying to reduce kratom usage, likely using daily
- Existing codebase: fresh Next.js 16 scaffold with App Router, React 19, Tailwind CSS 4, TypeScript
- Design philosophy: "Progress over perfection. Every gram less is a win."

## Constraints

- **Privacy**: All data stays on device — no server, no accounts, no analytics
- **Tech stack**: Next.js 16 + React 19 + Tailwind CSS 4 (already scaffolded)
- **Speed**: Dose logging must take < 10 seconds from tap to confirmed
- **Tone**: Non-judgmental, calm, science-informed — never punishing

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| No streak counters | Shame spirals from broken streaks are #1 relapse driver | — Pending |
| Craving log as first-class feature | Separating urge from use is core to ACT/CBT frameworks | — Pending |
| Baseline week before goals | Goals without data lead to unrealistic targets and abandonment | — Pending |
| Dual unit support (g + capsules) | Forcing single unit creates friction at worst moment | — Pending |
| Local storage only | Privacy is the whole point; less friction, more trust | — Pending |
| Optional mood tags (one-tap) | Correlating mood with usage is valuable but mandatory logging kills compliance | — Pending |

---
*Last updated: 2026-03-10 after v1.1 milestone start*
