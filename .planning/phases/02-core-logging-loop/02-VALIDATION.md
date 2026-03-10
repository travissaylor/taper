---
phase: 2
slug: core-logging-loop
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | `vitest.config.ts` (jsdom environment, `@` alias configured) |
| **Quick run command** | `npx vitest run` |
| **Full suite command** | `npx vitest run --coverage` |
| **Estimated runtime** | ~1 second |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run`
- **After every plan wave:** Run `npx vitest run`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 2 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 02-01-01 | 01 | 1 | DOSE-01 | unit | `npx vitest run src/lib/numpadUtils.test.ts` | ❌ W0 | ⬜ pending |
| 02-01-02 | 01 | 1 | DOSE-01, DOSE-02, DOSE-03, DOSE-04, DOSE-05 | unit | `npx vitest run src/components/DoseModal.test.tsx` | ❌ W0 | ⬜ pending |
| 02-01-03 | 01 | 1 | CRAV-01, CRAV-02 | unit | `npx vitest run src/components/CravingToast.test.tsx` | ❌ W0 | ⬜ pending |
| 02-01-04 | 01 | 1 | DOSE-06, DOSE-07, HIST-02 | unit | `npx vitest run src/components/EntryEditForm.test.tsx` | ❌ W0 | ⬜ pending |
| 02-01-05 | 01 | 1 | TDAY-01, TDAY-02 | unit | `npx vitest run src/lib/useTodayStats.test.ts` | ❌ W0 | ⬜ pending |
| 02-01-06 | 01 | 1 | TDAY-03 | unit | `npx vitest run src/lib/dateUtils.test.ts` | ❌ W0 | ⬜ pending |
| 02-01-07 | 01 | 1 | TDAY-04 | unit | `npx vitest run src/app/page.test.tsx` | ❌ W0 | ⬜ pending |
| 02-01-08 | 01 | 1 | HIST-01 | unit | `npx vitest run src/lib/useMonthEntries.test.ts` | ❌ W0 | ⬜ pending |
| 02-01-09 | 01 | 1 | CRAV-03 | unit | `npx vitest run src/lib/db.test.ts` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/lib/numpadUtils.ts` + `src/lib/numpadUtils.test.ts` — pure numpad state logic; covers DOSE-01
- [ ] `src/lib/dateUtils.ts` + `src/lib/dateUtils.test.ts` — `formatRelativeTime`, `startOfDay`; covers TDAY-03
- [ ] `src/components/DoseModal.test.tsx` — covers DOSE-01 through DOSE-05
- [ ] `src/components/CravingToast.test.tsx` — covers CRAV-01, CRAV-02
- [ ] `src/components/EntryEditForm.test.tsx` — covers DOSE-06, DOSE-07, HIST-02
- [ ] `src/lib/useTodayStats.test.ts` — covers TDAY-01, TDAY-02
- [ ] `src/app/page.test.tsx` — covers TDAY-04
- [ ] `src/lib/useMonthEntries.test.ts` — covers HIST-01

*Existing infrastructure covers test framework needs — Vitest, jsdom, RTL, and fake-indexeddb are all installed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Dose entry completes in <10 seconds | DOSE-01 | Timing UX is subjective | Open app → tap Log Dose → enter amount → confirm; count seconds |
| iOS safe area bottom padding | N/A | Requires physical device | Install PWA on iPhone X+; verify tab bar doesn't overlap home indicator |
| Toast auto-dismiss timing | DOSE-05 | CSS animation timing | Log a dose; verify toast appears and fades within ~1.5s |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 2s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
