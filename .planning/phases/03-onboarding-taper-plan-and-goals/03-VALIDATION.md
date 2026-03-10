---
phase: 3
slug: onboarding-taper-plan-and-goals
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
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
| 03-01-01 | 01 | 1 | ONBD-01 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ⬜ pending |
| 03-01-02 | 01 | 1 | ONBD-01 | unit | `npx vitest run src/components/OnboardingGate.test.tsx` | ❌ W0 | ⬜ pending |
| 03-01-03 | 01 | 1 | ONBD-02 | unit | `npx vitest run src/app/page.test.tsx` | ✅ | ⬜ pending |
| 03-01-04 | 01 | 1 | ONBD-03 | unit | `npx vitest run src/components/BaselineBanner.test.tsx` | ❌ W0 | ⬜ pending |
| 03-02-01 | 02 | 1 | ONBD-04 | unit | `npx vitest run src/lib/taperCalc.test.ts` | ❌ W0 | ⬜ pending |
| 03-02-02 | 02 | 1 | ONBD-04 | unit | `npx vitest run src/hooks/useBaselineStats.test.ts` | ❌ W0 | ⬜ pending |
| 03-02-03 | 02 | 1 | ONBD-05 | unit | `npx vitest run src/components/TaperPlanCard.test.tsx` | ❌ W0 | ⬜ pending |
| 03-03-01 | 03 | 2 | PLAN-01 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ⬜ pending |
| 03-03-02 | 03 | 2 | PLAN-02 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ⬜ pending |
| 03-03-03 | 03 | 2 | PLAN-03 | unit | `npx vitest run src/lib/store.test.ts` | ✅ | ⬜ pending |
| 03-03-04 | 03 | 2 | PLAN-04 | unit | `npx vitest run src/components/GoalSetupCard.test.tsx` | ❌ W0 | ⬜ pending |
| 03-04-01 | 04 | 2 | MILE-01 | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ W0 | ⬜ pending |
| 03-04-02 | 04 | 2 | MILE-01 | unit | `npx vitest run src/lib/db.test.ts` | ✅ | ⬜ pending |
| 03-04-03 | 04 | 2 | MILE-02 | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ W0 | ⬜ pending |
| 03-04-04 | 04 | 2 | MILE-03 | unit | `npx vitest run src/lib/milestoneEngine.test.ts` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/OnboardingGate.test.tsx` — stub for ONBD-01 gate rendering
- [ ] `src/components/BaselineBanner.test.tsx` — stub for ONBD-03
- [ ] `src/lib/taperCalc.test.ts` — stub for ONBD-04 computation
- [ ] `src/hooks/useBaselineStats.test.ts` — stub for ONBD-04 data
- [ ] `src/components/TaperPlanCard.test.tsx` — stub for ONBD-05
- [ ] `src/components/GoalSetupCard.test.tsx` — stub for PLAN-04
- [ ] `src/lib/milestoneEngine.test.ts` — stub for MILE-01, MILE-02, MILE-03

*Existing infrastructure covers framework installation — only test file stubs needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Onboarding flow visual progression | ONBD-01 | Multi-step visual flow | Open app as new user, verify each step renders correctly |
| "Learning your pattern" messaging tone | ONBD-03 | Copy/tone review | Read baseline banner text, verify it feels calm and non-judgmental |
| Goal framing language | PLAN-04 | Copy review | Read goal setup UI, verify no "fail"/"failed" language present |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
