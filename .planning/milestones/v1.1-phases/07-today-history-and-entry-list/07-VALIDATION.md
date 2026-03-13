---
phase: 7
slug: today-history-and-entry-list
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-11
---

# Phase 7 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `pnpm test` |
| **Full suite command** | `pnpm test` |
| **Estimated runtime** | ~5 seconds |

---

## Sampling Rate

- **After every task commit:** Run `pnpm test`
- **After every plan wave:** Run `pnpm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 5 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 07-01-01 | 01 | 0 | TDAY-06 | unit | `pnpm test -- src/lib/dateUtils.test.ts` | ❌ W0 | ⬜ pending |
| 07-01-02 | 01 | 0 | TDAY-05 | unit | `pnpm test -- --reporter=verbose src/components/SummaryCard.test.tsx` | ❌ W0 | ⬜ pending |
| 07-01-03 | 01 | 0 | HIST-03 | unit | `pnpm test -- src/hooks/useDayEntries.test.ts` | ❌ W0 | ⬜ pending |
| 07-xx-xx | xx | 1+ | TDAY-07 | manual | n/a — React component render test | n/a | ⬜ pending |
| 07-xx-xx | xx | 1+ | TDAY-08 | manual | n/a — interaction test | n/a | ⬜ pending |
| 07-xx-xx | xx | 1+ | HIST-04 | manual | n/a — visual test | n/a | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/lib/dateUtils.test.ts` — covers `formatRelativeTime` (TDAY-06)
- [ ] `src/components/SummaryCard.test.tsx` — covers tap-to-toggle rendering (TDAY-05)
- [ ] `src/hooks/useDayEntries.test.ts` — covers date-range query logic (HIST-03)

*Existing infrastructure covers test framework setup (vitest already configured).*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Today page renders EntryCard list | TDAY-07 | React component render with Dexie live queries | Verify entry cards appear on Today page after logging a dose |
| Tap entry expands edit form; delete confirms inline | TDAY-08 | Interaction/UI test | Tap an entry, verify form expands; tap delete, verify inline confirmation |
| EntryCard renders identically in Today and History | HIST-04 | Visual comparison | Compare entry card appearance on Today vs History page |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
