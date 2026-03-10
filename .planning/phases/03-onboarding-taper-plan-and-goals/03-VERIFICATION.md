---
phase: 03-onboarding-taper-plan-and-goals
verified: 2026-03-10T11:15:00Z
status: human_needed
score: 11/12 must-haves verified
re_verification: false
human_verification:
  - test: "Complete onboarding flow end-to-end"
    expected: "Full-screen overlay on first open -> unit setup -> baseline step with day counter -> taper plan (after 5+ days or localStorage hack) -> goal setup with directional language -> Today screen with goals + milestones"
    why_human: "Multi-step UI flow and visual correctness of onboarding overlay cannot be verified programmatically"
  - test: "Milestone appears after logging a dose"
    expected: "After tapping 'Log Dose' and confirming, a 'First dose logged' MilestoneCard appears below the Timeline on the Today screen"
    why_human: "Live Dexie reactivity via useLiveQuery and DOM update requires runtime verification"
  - test: "Milestone appears after logging a craving"
    expected: "After tapping 'Log Craving', a 'First craving resisted' MilestoneCard appears"
    why_human: "Same as above — requires runtime verification"
  - test: "BaselineBanner replaces SummaryCard during baseline phase"
    expected: "When onboardingPhase is 'baseline', Today screen shows 'Learning your pattern' card with day count progress, not the normal SummaryCard with targets"
    why_human: "Conditional rendering driven by Zustand persisted state requires runtime verification"
  - test: "Milestones are absent during baseline phase"
    expected: "No milestones section appears on Today screen when onboardingPhase is not 'complete'"
    why_human: "Phase-gated rendering requires runtime verification"
---

# Phase 3: Onboarding, Taper Plan and Goals — Verification Report

**Phase Goal:** New users are gently guided through baseline logging, receive a data-driven taper suggestion, and can set soft directional goals — with milestones that can never be lost

**Verified:** 2026-03-10T11:15:00Z
**Status:** human_needed
**Re-verification:** No — initial verification

---

## Goal Achievement

### Observable Truths

| #  | Truth | Status | Evidence |
|----|-------|--------|---------|
| 1  | Dexie DB has a milestones table (append-only, string PK) | ✓ VERIFIED | `db.version(2).stores({ milestones: 'id' })` in `src/lib/db.ts`; no `milestones.delete()` in production code |
| 2  | Zustand store tracks onboarding as a named enum, not a boolean | ✓ VERIFIED | `OnboardingPhase` type and `onboardingPhase` field in `src/lib/store.ts`; `onboardingComplete: boolean` removed |
| 3  | Existing users with `onboardingComplete: true` migrate to `onboardingPhase: 'complete'` | ✓ VERIFIED | `migrate` function in persist config (v < 2 path sets `onboardingPhase: 'complete'` when old field was true) |
| 4  | `computeTaperPlan` correctly computes 10% weekly reduction | ✓ VERIFIED | Pure function in `src/lib/taperCalc.ts`; 6 test cases pass; rounds to 1 decimal |
| 5  | `evaluateMilestones` writes milestone rows, never deletes | ✓ VERIFIED | Uses `db.milestones.put()` throughout; no `delete/clear/bulkDelete` in production code; 17 tests pass |
| 6  | Zustand store has nullable fields for all three soft goal types | ✓ VERIFIED | `dailyAmountGoalGrams`, `dailyDoseCountGoal`, `firstDoseHourGoal`, `weeklyReductionTargetGrams` all nullable in store |
| 7  | New user sees onboarding overlay, not the main app | ✓ VERIFIED | `OnboardingGate` wraps `{children}` in `layout.tsx`; renders `fixed inset-0 z-50` overlay when phase != 'complete'; 4 tests pass |
| 8  | After 5+ days of data, user is shown a taper plan suggestion | ✓ VERIFIED | `useBaselineStats.isReady` (dayCount >= 5) gated in `BaselineStep`; `TaperPlanCard` uses `computeTaperPlan`; wired via `require()` |
| 9  | User can accept, adjust, or skip the taper suggestion | ✓ VERIFIED | `TaperPlanCard` has "Sounds good", "Adjust" (with confirm), and "Skip for now" buttons; each stores correct values |
| 10 | Goals use directional language, never pass/fail | ✓ VERIFIED | `GoalSetupCard` copy: "guidelines, not rules. Any progress counts.", "Aim for less", "Aim for fewer", "Try to wait". No "fail"/"pass"/"target met" in production files |
| 11 | Earned milestones appear on Today screen | ✓ VERIFIED | `useMilestones()` + `MilestoneCard` wired in `page.tsx`; guarded by `onboardingPhase === 'complete'` and `milestones.length > 0` |
| 12 | Complete onboarding flow works end-to-end (all 4 steps wired) | ? NEEDS HUMAN | Code verified: `OnboardingFlow` renders `GoalSetupCard` (not placeholder) in `goal_setup` case; visual/runtime flow requires human |

**Score:** 11/12 automated truths verified; 5 items flagged for human verification

---

### Required Artifacts

| Artifact | Provides | Status | Details |
|----------|----------|--------|---------|
| `src/lib/db.ts` | Dexie v2 schema with milestones table | ✓ VERIFIED | `db.version(2)` present; `Milestone` interface exported; `milestones: EntityTable<Milestone, 'id'>` typed |
| `src/lib/store.ts` | OnboardingPhase enum, goal fields, v1 migration | ✓ VERIFIED | All fields and setters present; persist version 2; migrate function correct |
| `src/lib/taperCalc.ts` | Pure taper plan computation | ✓ VERIFIED | Exports `computeTaperPlan` and `TaperPlan`; no imports beyond types |
| `src/lib/milestoneEngine.ts` | Append-only milestone evaluator | ✓ VERIFIED | Exports `evaluateMilestones` and `MILESTONE_DEFINITIONS` (6 entries); uses `put()` only |
| `src/components/OnboardingGate.tsx` | Full-screen overlay when onboarding incomplete | ✓ VERIFIED | `usePreferences((s) => s.onboardingPhase)`; SSR-safe; `fixed inset-0 z-50` overlay |
| `src/components/OnboardingFlow.tsx` | Multi-step controller with all real components | ✓ VERIFIED | All four steps wired: `UnitSetupStep`, `BaselineStep`, `TaperPlanStepWrapper`, `<GoalSetupCard />` |
| `src/components/BaselineBanner.tsx` | Calm baseline-mode UI | ✓ VERIFIED | "Learning your pattern" heading; day count progress bar; today's total only — no targets |
| `src/components/TaperPlanCard.tsx` | Accept/adjust/skip taper suggestion | ✓ VERIFIED | Imports `computeTaperPlan`; three button handlers; advances to `goal_setup` |
| `src/hooks/useBaselineStats.ts` | 7-day dose average and baseline readiness | ✓ VERIFIED | Exports `useBaselineStats` and `BaselineStats`; `isReady: dayCount >= 5`; 5 tests pass |
| `src/components/GoalSetupCard.tsx` | Three directional goal pickers | ✓ VERIFIED | All three inputs; directional framing; `Done` calls all three setters then `setOnboardingPhase('complete')` |
| `src/components/MilestoneCard.tsx` | Single earned milestone display | ✓ VERIFIED | Renders label, description, earned date; no delete/edit affordance; read-only |
| `src/hooks/useMilestones.ts` | Reactive milestone list from Dexie | ✓ VERIFIED | Exports `useMilestones`; uses `useLiveQuery` on `db.milestones.orderBy('earnedAt').toArray()` |

---

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| `src/lib/milestoneEngine.ts` | `src/lib/db.ts` | `db.milestones.put()` | ✓ WIRED | `db.milestones.put(...)` called in 6 milestone evaluation branches |
| `src/lib/store.ts` | localStorage | Zustand persist migrate function | ✓ WIRED | `version: 2`, `migrate` reads `onboardingComplete`, sets `onboardingPhase`, deletes old field |
| `src/components/OnboardingGate.tsx` | `src/lib/store.ts` | `usePreferences` onboardingPhase selector | ✓ WIRED | `usePreferences((s) => s.onboardingPhase)` on line 12 |
| `src/components/TaperPlanCard.tsx` | `src/lib/taperCalc.ts` | `computeTaperPlan` import | ✓ WIRED | `import { computeTaperPlan } from '@/lib/taperCalc'`; called with `avgDailyGrams` |
| `src/app/layout.tsx` | `src/components/OnboardingGate.tsx` | `<OnboardingGate>` wrapping children | ✓ WIRED | `<OnboardingGate>{children}</OnboardingGate>` in layout body |
| `src/hooks/useMilestones.ts` | `src/lib/db.ts` | `useLiveQuery` on `db.milestones` | ✓ WIRED | `useLiveQuery(() => db.milestones.orderBy('earnedAt').toArray(), [])` |
| `src/components/GoalSetupCard.tsx` | `src/lib/store.ts` | Zustand goal setters | ✓ WIRED | `setDailyAmountGoal`, `setDailyDoseCountGoal`, `setFirstDoseHourGoal` all called in `handleDone` |
| `src/app/page.tsx` | `src/hooks/useMilestones.ts` | `useMilestones` import | ✓ WIRED | `import { useMilestones } from '@/hooks/useMilestones'`; `const milestones = useMilestones()` used in JSX |
| `src/components/DoseModal.tsx` | `src/lib/milestoneEngine.ts` | `evaluateMilestones` after dose write | ✓ WIRED | `await evaluateMilestones()` on line 77, after `db.doses.add()` |
| `src/app/page.tsx` | `src/lib/milestoneEngine.ts` | `evaluateMilestones` after craving write | ✓ WIRED | `await evaluateMilestones()` in `handleLogCraving` after `db.cravings.add()` |
| `src/components/OnboardingFlow.tsx` | `src/components/GoalSetupCard.tsx` | `<GoalSetupCard>` in goal_setup step | ✓ WIRED | `import { GoalSetupCard } from '@/components/GoalSetupCard'`; rendered in `goal_setup` case |

---

### Requirements Coverage

| Requirement | Source Plan | Description | Status | Evidence |
|-------------|------------|-------------|--------|---------|
| ONBD-01 | 03-01, 03-02, 03-04 | New user goes through onboarding: unit config → baseline week → taper plan → soft goals | ✓ SATISFIED | OnboardingFlow wires all four steps; OnboardingGate blocks main app |
| ONBD-02 | 03-02, 03-04 | Baseline week: user logs naturally with no goals or targets shown | ✓ SATISFIED | `BaselineBanner` shows no targets; `BaselineStep` shows only day count progress |
| ONBD-03 | 03-02 | App clearly communicates baseline purpose ("learning your pattern") | ✓ SATISFIED | "Learning your pattern" heading in both `BaselineBanner` and `BaselineStep` |
| ONBD-04 | 03-01, 03-02 | After baseline, app suggests taper schedule based on ~10% weekly reduction | ✓ SATISFIED | `computeTaperPlan` applies 10% default; `TaperPlanCard` presents the suggestion |
| ONBD-05 | 03-02 | User can accept, adjust, or ignore the suggested taper plan | ✓ SATISFIED | "Sounds good" / "Adjust" / "Skip for now" buttons with correct store writes |
| PLAN-01 | 03-01, 03-03 | User can set a soft goal: reduce total daily amount | ✓ SATISFIED | `dailyAmountGoalGrams` field + setter; `GoalSetupCard` input wired |
| PLAN-02 | 03-01, 03-03 | User can set a soft goal: reduce number of doses per day | ✓ SATISFIED | `dailyDoseCountGoal` field + setter; `GoalSetupCard` input wired |
| PLAN-03 | 03-01, 03-03 | User can set a soft goal: push first dose later each day | ✓ SATISFIED | `firstDoseHourGoal` field + setter; `GoalSetupCard` hour select wired |
| PLAN-04 | 03-01, 03-03 | Goals are framed as directional progress, not binary pass/fail | ✓ SATISFIED | "Aim for less", "Aim for fewer", "Try to wait"; goals summary uses "Less than", "Fewer than", "Wait until" |
| MILE-01 | 03-01, 03-03 | User earns permanent milestones that cannot be lost | ✓ SATISFIED | `db.milestones.put()` only; no delete in production code; `MilestoneCard` is read-only |
| MILE-02 | 03-01, 03-03 | Milestones based on cumulative facts | ✓ SATISFIED | 6 milestone predicates in `evaluateMilestones`: first dose, first craving, 5 days, under baseline, noon, plan accepted |
| MILE-03 | 03-01, 03-03 | A bad day does not erase any earned milestone | ✓ SATISFIED | Append-only engine: earned set checked, only unearned milestones evaluated; 17 tests include permanence-after-delete test |

All 12 requirement IDs claimed across plans are accounted for. No orphaned requirements found.

---

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `src/components/OnboardingFlow.tsx` | 94 | HTML `placeholder="0.5"` attribute on input | ℹ️ Info | Input placeholder text — not a stub, normal HTML attribute |
| `src/components/GoalSetupCard.tsx` | 67, 94 | HTML `placeholder` attributes on inputs | ℹ️ Info | Same — input hint text, not placeholder implementation |
| `src/lib/db.test.ts` | 10 | `db.milestones.clear()` | ℹ️ Info | Test file only — clearing DB between tests is correct pattern |
| `src/lib/milestoneEngine.test.ts` | 11 | `db.milestones.clear()` | ℹ️ Info | Test file only — correct pattern |

No blocker anti-patterns found. No TODO/FIXME/HACK comments. No empty implementations. No placeholder components. No stub API routes.

---

### Human Verification Required

#### 1. Complete Onboarding Flow (End-to-End)

**Test:** Clear app data (DevTools -> Application -> Storage -> Clear site data), open http://localhost:3000
**Expected:**
- Full-screen green overlay appears immediately (not the Today screen)
- Step 1: Radio buttons for Grams/Capsules; capsule weight input appears only when Capsules selected; Continue advances
- Step 2: "Learning your pattern" messaging with X/5 days progress bar; no targets shown
- Step 3 (skip to via localStorage): Taper plan shows "Your average" and "Suggested target" with three buttons
- Step 4: Goal setup with "These are guidelines, not rules" framing, three optional pickers
- After Done: Normal Today screen with goals summary card visible
**Why human:** Multi-step UI flow, overlay appearance, and SSR hydration behavior require runtime verification

#### 2. Baseline Banner Replaces SummaryCard

**Test:** Set `onboardingPhase: 'baseline'` in localStorage, open app
**Expected:** "Learning your pattern" card with day progress bar and today's total — no SummaryCard, no targets
**Why human:** Conditional rendering driven by Zustand hydration requires runtime

#### 3. Milestone Earned After Dose Log

**Test:** After completing onboarding, log a dose via "Log Dose" button
**Expected:** "Milestones" section appears below Timeline with "First dose logged" MilestoneCard
**Why human:** Dexie useLiveQuery reactivity and DOM update require runtime

#### 4. Milestone Earned After Craving Log

**Test:** Tap "Log Craving" button
**Expected:** "First craving resisted" MilestoneCard appears in milestones section
**Why human:** Same as above

#### 5. Milestones Hidden During Baseline

**Test:** While `onboardingPhase === 'baseline'`, log a dose
**Expected:** No milestones section visible on Today screen (section is phase-gated)
**Why human:** Phase-conditional rendering requires runtime verification

---

### Test Suite Status

All 135 tests pass across 18 suites (`npx vitest run` exits 0):
- `src/lib/db.test.ts` — 11 tests (milestones table, v1 stores intact)
- `src/lib/store.test.ts` — 15 tests (OnboardingPhase enum, goal setters)
- `src/lib/taperCalc.test.ts` — 6 tests (all computation cases)
- `src/lib/milestoneEngine.test.ts` — 17 tests (all predicates, idempotency, permanence)
- `src/hooks/useBaselineStats.test.ts` — 5 tests (query logic)
- `src/components/OnboardingGate.test.tsx` — 4 tests (overlay, pass-through, SSR)
- `src/components/BaselineBanner.test.tsx` — 6 tests (heading, day count, no targets)
- `src/components/TaperPlanCard.test.tsx` — 7 tests (accept, skip, adjust)
- `src/components/GoalSetupCard.test.tsx` — 13 tests (framing text, language restrictions, goal storage)
- `src/components/DoseModal.test.tsx` — 8 tests (includes milestone evaluation wiring)

---

### Gaps Summary

No gaps found. All automated checks pass. The phase goal is fully achieved at the code level:

- Data layer (Plan 01): Dexie v2 milestones table, OnboardingPhase enum, migration, computeTaperPlan, evaluateMilestones — all implemented and tested
- Onboarding UI (Plan 02): OnboardingGate, OnboardingFlow, useBaselineStats, BaselineBanner, TaperPlanCard, layout integration — all implemented and tested
- Goals and milestones UI (Plan 03): GoalSetupCard, MilestoneCard, useMilestones, Today screen wiring, DoseModal wiring — all implemented and tested
- Integration (Plan 04): GoalSetupCard wired into OnboardingFlow goal_setup step (not placeholder); goals summary on Today screen — implemented

Five items require human runtime verification: the visual onboarding flow, baseline banner display, milestone appearance after logging, milestone permanence through phases.

---

_Verified: 2026-03-10T11:15:00Z_
_Verifier: Claude (gsd-verifier)_
