---
phase: 3
slug: onboarding-taper-plan-and-goals
status: validated
nyquist_compliant: true
wave_0_complete: true
created: 2026-03-10
validated: 2026-03-10
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `npx vitest run` |
| **Full suite command** | `npx vitest run --coverage` |
| **Estimated runtime** | ~2 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | ONBD-01 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ✅ green |
| 03-01-02 | 01 | 1 | ONBD-01 | unit | `npx vitest run src/components/OnboardingGate.test.tsx` | ✅ | ✅ green |
| 03-01-03 | 01 | 1 | ONBD-02 | unit | `npx vitest run src/app/page.test.tsx` | ✅ | ✅ green |
| 03-01-04 | 01 | 1 | ONBD-03 | unit | `npx vitest run src/components/BaselineBanner.test.tsx` | ✅ | ✅ green |
| 03-02-01 | 02 | 1 | ONBD-04 | unit | `npx vitest run src/lib/taperCalc.test.ts` | ✅ | ✅ green |
| 03-02-02 | 02 | 1 | ONBD-04 | unit | `npx vitest run src/hooks/useBaselineStats.test.ts` | ✅ | ✅ green |
| 03-02-03 | 02 | 1 | ONBD-05 | unit | `npx vitest run src/components/TaperPlanCard.test.tsx` | ✅ | ✅ green |
| 03-03-01 | 03 | 2 | PLAN-01 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ✅ green |
| 03-03-02 | 03 | 2 | PLAN-02 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ✅ green |
| 03-03-03 | 03 | 2 | PLAN-03 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ✅ green |
| 03-03-04 | 03 | 2 | PLAN-04 | unit | `npx vitest run src/components/GoalSetupCard.test.tsx` | ✅ | ✅ green |
| 03-04-01 | 04 | 2 | MILE-01 | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ✅ | ✅ green |
| 03-04-02 | 04 | 2 | MILE-01 | unit | `npx vitest run src/lib/db.test.ts` | ✅ | ✅ green |
| 03-04-03 | 04 | 2 | MILE-02 | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ✅ | ✅ green |
| 03-04-04 | 04 | 2 | MILE-03 | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

All Wave 0 test files were created during phase execution:

- [x] `src/components/OnboardingGate.test.tsx` — 4 tests for ONBD-01 gate rendering
- [x] `src/components/BaselineBanner.test.tsx` — 6 tests for ONBD-03
- [x] `src/lib/taperCalc.test.ts` — 6 tests for ONBD-04 computation
- [x] `src/hooks/useBaselineStats.test.ts` — 5 tests for ONBD-04 data
- [x] `src/components/TaperPlanCard.test.tsx` — 7 tests for ONBD-05
- [x] `src/components/GoalSetupCard.test.tsx` — 13 tests for PLAN-04
- [x] `src/lib/milestoneEngine.test.ts` — 17 tests for MILE-01, MILE-02, MILE-03

*All stubs created and passing during execution. No outstanding Wave 0 gaps.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Onboarding flow visual progression | ONBD-01 | Multi-step visual flow | Open app as new user, verify each step renders correctly |
| "Learning your pattern" messaging tone | ONBD-03 | Copy/tone review | Read baseline banner text, verify it feels calm and non-judgmental |
| Goal framing language | PLAN-04 | Copy review | Read goal setup UI, verify no "fail"/"failed" language present |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 5s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-03-10

---

## Validation Audit 2026-03-10

| Metric | Count |
|--------|-------|
| Gaps found | 0 |
| Resolved | 0 |
| Escalated | 0 |

All 16 tasks have automated test coverage. 135 tests across 18 suites pass in ~2 seconds.
