---
status: complete
phase: 03-onboarding-taper-plan-and-goals
source: 03-01-SUMMARY.md, 03-02-SUMMARY.md, 03-03-SUMMARY.md, 03-04-SUMMARY.md
started: 2026-03-10T15:30:00Z
updated: 2026-03-10T19:18:00Z
---

## Current Test

[testing complete]

## Tests

### 1. Cold Start Smoke Test
expected: Kill any running dev server. Start the application from scratch. Server boots without errors. Loading the app in a browser shows either the onboarding overlay (for new users) or the Today screen (for completed onboarding users).
result: pass

### 2. Onboarding Gate Blocks App
expected: On first visit (or after clearing local storage), the main app content is hidden behind a full-screen onboarding overlay. You cannot interact with the Today screen until onboarding is complete.
result: pass

### 3. Unit Setup Step
expected: The first onboarding step asks you to choose your unit (grams or capsules). If capsules, a weight-per-capsule input appears. After selecting, you advance to the baseline step.
result: pass

### 4. Baseline Week Progress
expected: During the baseline phase, a calm "Learning your pattern" banner appears (not the normal summary card). It shows how many days of data you have (e.g., "Day 3 of 7") with a progress bar. No targets or goals are mentioned — just tracking.
result: pass

### 5. Taper Plan Suggestion
expected: After baseline is ready (5+ days of logging), you see a taper plan card suggesting a ~10% weekly reduction. Three options: "Sounds good" (accepts and stores the plan), an adjust slider/input to customize the rate, or "Skip for now" (stores null, moves on).
result: pass

### 6. Goal Setup Step
expected: After the taper plan step, a goal setup card appears with three optional inputs using directional language ("Aim for less than X grams daily", "Aim for fewer than X doses", "Try to wait until X:00"). Language is encouraging — no pass/fail framing. A "Done" button advances to complete.
result: pass

### 7. Today Screen After Onboarding
expected: After completing onboarding, the overlay disappears and the Today screen is visible. If you set goals, a compact goals summary appears showing directional text like "Less than Xg daily", "Fewer than X doses daily", "Wait until X:00".
result: pass

### 8. Milestones Appear After Earning
expected: After logging enough doses/cravings to trigger a milestone (e.g., first dose logged), the Today screen shows a milestones section below the timeline. Each milestone shows a green checkmark, label, description, and earned date.
result: pass

### 9. End-to-End Onboarding Flow
expected: Complete the full onboarding from start to finish: unit setup → baseline (log doses for baseline period or skip if testing) → taper plan → goal setup → Done. The flow transitions smoothly between steps without errors, and completing it reveals the full Today screen.
result: pass

## Summary

total: 9
passed: 9
issues: 0
pending: 0
skipped: 0

## Gaps

[none yet]
