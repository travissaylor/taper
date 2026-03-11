---
phase: 9
slug: capsule-gram-weight-configuration-in-taper-setup
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-11
---

# Phase 9 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~10 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test -- --run src/components/TaperSetupScreen.test.tsx`
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 10 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 09-01-01 | 01 | 1 | capsule-weight-setup | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ W0 | ⬜ pending |
| 09-01-02 | 01 | 1 | capsule-weight-setup | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ W0 | ⬜ pending |
| 09-01-03 | 01 | 1 | capsule-weight-store | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ W0 | ⬜ pending |
| 09-01-04 | 01 | 1 | capsule-weight-conversion | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ W0 | ⬜ pending |
| 09-02-01 | 02 | 1 | settings-input-fix | unit | `pnpm test -- --run src/app/settings/page.test.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/components/TaperSetupScreen.test.tsx` — stubs for capsule weight field conditional render + store interaction
- [ ] `src/app/settings/page.test.tsx` — stubs for capsule weight text input behavior (fix type=number)

*If test files already exist from Phase 8, add new test cases rather than creating new files.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Capsule weight field appears with smooth animation | visual-polish | CSS animation timing | Toggle unit to capsules, verify field animates in |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 10s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
