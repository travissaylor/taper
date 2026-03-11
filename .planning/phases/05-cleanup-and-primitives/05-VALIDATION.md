---
phase: 5
slug: cleanup-and-primitives
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 |
| **Config file** | vitest.config.ts (root) |
| **Quick run command** | `npm test -- --reporter=verbose 2>&1 \| tail -10` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --reporter=verbose 2>&1 | tail -10`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | CLNP-02 | unit | `npm test -- src/lib/db.test.ts` | ✅ (needs update) | ⬜ pending |
| 05-01-02 | 01 | 1 | CLNP-03 | unit | `npm test -- src/lib/store.test.ts` | ✅ (needs update) | ⬜ pending |
| 05-01-03 | 01 | 1 | CLNP-04 | unit | `npm test -- src/components/DoseModal.test.tsx` | ✅ (needs update) | ⬜ pending |
| 05-01-04 | 01 | 1 | CLNP-01 | grep | `grep -r "amber\|yellow" src/` returning 0 | N/A | ⬜ pending |
| 05-01-05 | 01 | 1 | CLNP-05 | grep | `grep -r "shadow-sm\|rounded-xl" src/` returning 0 | N/A | ⬜ pending |
| 05-02-01 | 02 | 2 | NAV-01 | unit | `npm test -- src/components/TabBar.test.tsx` | ❌ W0 | ⬜ pending |
| 05-02-02 | 02 | 2 | NAV-02 | unit | `npm test -- src/components/TabBar.test.tsx` | ❌ W0 | ⬜ pending |
| 05-02-03 | 02 | 2 | CLNP-05 | unit | `npm test -- src/components/GradientSlider.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/TabBar.test.tsx` — stubs for NAV-01, NAV-02
- [ ] `src/components/GradientSlider.test.tsx` — stubs for GradientSlider rendering and aria
- [ ] Delete dead test files: `milestoneEngine.test.ts`, `numpadUtils.test.ts`, `OnboardingGate.test.tsx`, `BaselineBanner.test.tsx`, `TaperPlanCard.test.tsx`, `GoalSetupCard.test.tsx`

*Existing infrastructure covers migration and DoseModal requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Visual amber/yellow removal | CLNP-01 | CSS class names verified by grep, but visual render needs eye check | Run app, scan all pages for any amber/yellow |
| Card flatness (no shadows) | CLNP-05 | Structural grep check + visual confirmation | Check cards on Today, History, Progress pages |
| App loads without errors after migrations | SC-5 | Integration test across Dexie + Zustand + UI | Fresh load + load with existing v2 data |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
