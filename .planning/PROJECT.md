# Taper

## What This Is

A private, local-only kratom reduction tracker that helps users gradually taper their usage through science-informed dose logging, craving tracking, and progress visualization. No accounts, no social features, no cloud — just a calm, non-judgmental logbook that turns raw dose logs into visible momentum.

## Core Value

Every interaction makes logging a dose or craving take less than 10 seconds, so the user actually does it — because consistent tracking is what makes gradual reduction work.

## Requirements

### Validated

- ✓ Next.js App Router with React 19 and TypeScript — existing
- ✓ Tailwind CSS v4 styling with dark mode support — existing
- ✓ pnpm package management — existing

### Active

- [ ] Baseline week logging (no goals, just capture natural usage)
- [ ] Dose logging with grams/capsules toggle and fast numpad entry
- [ ] Craving logging (resisted urges tracked separately from doses)
- [ ] Today screen: doses vs target, running total, time since last dose
- [ ] Progress screen: weekly consumption charts, dose delay trends, craving resistance rate
- [ ] Insights/nudges as gentle cards (time patterns, milestones, encouragement)
- [ ] Permanent milestones that can't be lost (not streak counters)
- [ ] Taper plan: auto-suggested 10% weekly reduction from baseline
- [ ] Soft goals: reduce amount, reduce doses, push first dose later
- [ ] Unit conversion setup (capsule weight configuration)
- [ ] Optional mood tags (one-tap: rough/okay/good)
- [ ] Local-only data storage (no accounts, no cloud)
- [ ] Onboarding flow: baseline → set plan → pick goals

### Out of Scope

- Social features / sharing — privacy is the whole point
- User accounts / login — local-only by design
- Push notifications — opt-in gentle cards only
- Withdrawal symptom tracker — Phase 2
- Journal prompts / trigger identification — Phase 2
- Export to PDF — Phase 2
- Customizable taper schedules with reminders — Phase 2
- Real-time sync across devices — contradicts local-only philosophy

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
*Last updated: 2026-03-09 after initialization*
