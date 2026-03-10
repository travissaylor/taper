---
phase: quick
plan: 1
type: execute
wave: 1
depends_on: []
files_modified:
  - src/lib/seed.ts
  - src/app/settings/page.tsx
autonomous: true
requirements: [QUICK-SEED-01]
must_haves:
  truths:
    - "User can trigger seed from the settings page"
    - "Seed populates 14+ days of realistic dose data with varying amounts"
    - "Seed populates cravings, milestones, and sets preferences to post-onboarding state"
    - "After seeding, all app views (home, history, calendar) show meaningful data"
  artifacts:
    - path: "src/lib/seed.ts"
      provides: "Seed function that populates all Dexie tables and Zustand preferences"
    - path: "src/app/settings/page.tsx"
      provides: "Seed button in settings UI"
  key_links:
    - from: "src/lib/seed.ts"
      to: "src/lib/db.ts"
      via: "db.doses.bulkAdd, db.cravings.bulkAdd, db.milestones.bulkAdd"
      pattern: "db\\.(doses|cravings|milestones)\\.bulk"
    - from: "src/lib/seed.ts"
      to: "src/lib/store.ts"
      via: "usePreferences.setState or getState().setX calls"
      pattern: "usePreferences"
    - from: "src/app/settings/page.tsx"
      to: "src/lib/seed.ts"
      via: "import and call seedSampleData"
      pattern: "seedSampleData"
---

<objective>
Create a seed data function and expose it in settings so the user can populate the app with realistic sample data for testing all functionality.

Purpose: Enable rapid testing of the full app experience (home stats, history timeline, calendar dots, milestones, taper plan, goals) without manually logging dozens of entries.
Output: A seed module and a "Seed Sample Data" button on the settings page.
</objective>

<execution_context>
@/Users/tsaylor/.claude/get-shit-done/workflows/execute-plan.md
@/Users/tsaylor/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@src/lib/db.ts
@src/lib/store.ts
@src/lib/milestoneEngine.ts
@src/app/settings/page.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Create seed data module</name>
  <files>src/lib/seed.ts</files>
  <action>
Create `src/lib/seed.ts` exporting an async function `seedSampleData()` that:

1. **Clears existing data first** — call `db.doses.clear()`, `db.cravings.clear()`, `db.milestones.clear()` so seed is idempotent.

2. **Generates 14 days of dose data** (today back to 13 days ago):
   - Days 1-7 (oldest): "baseline period" — 3-5 doses/day, total ~8-12g/day, scattered between 7am-10pm local time. Use varied amounts (1.5g, 2g, 2.5g, 3g) to look realistic.
   - Days 8-14 (most recent week): "tapering period" — 2-4 doses/day, total ~5-8g/day, first dose pushed later (some days starting at 10am+, one day after noon for the milestone).
   - All timestamps as ISO 8601 strings. Use `new Date(year, month, day, hour, minute).toISOString()`.
   - Unit: `'grams'`, `gramsEquivalent` equals `amount`.
   - Assign `mood` to roughly half the doses: mix of `'rough'`, `'okay'`, `'good'`.

3. **Generates cravings** — 8-12 cravings spread across the 14 days, with intensity values 1-5, more frequent in the recent tapering week.

4. **Sets Zustand preferences** via `usePreferences.getState()`:
   - `setUnit('grams')`
   - `setCapsuleWeight(0.5)`
   - `setOnboardingPhase('complete')`
   - `setWeeklyReductionTarget(2)` (2g/week reduction)
   - `setDailyAmountGoal(8)` (baseline ~8g)
   - `setDailyDoseCountGoal(4)`
   - `setFirstDoseHourGoal(10)` (aim for 10am)

5. **Calls `evaluateMilestones()`** from milestoneEngine to naturally earn milestones based on seeded data (first_dose_logged, first_craving_logged, five_days_logged, first_day_under_baseline, first_dose_after_noon, taper_plan_accepted).

6. Use `db.doses.bulkAdd()` and `db.cravings.bulkAdd()` for efficiency. Do NOT include `id` fields — let Dexie auto-increment.

Keep the function simple and deterministic (no Math.random — use a fixed pattern of amounts/times so results are predictable and testable).
  </action>
  <verify>
    <automated>npx vitest run --reporter=verbose 2>&1 | tail -5</automated>
  </verify>
  <done>seedSampleData() exists, imports compile cleanly, existing tests still pass</done>
</task>

<task type="auto">
  <name>Task 2: Add seed button to settings page</name>
  <files>src/app/settings/page.tsx</files>
  <action>
Read the current `src/app/settings/page.tsx` first.

Add a "Developer Tools" section at the bottom of the settings page (below existing content) with:

1. A section heading: "Developer Tools" styled with the same heading pattern as other sections.
2. A button labeled "Seed Sample Data" that:
   - Calls `seedSampleData()` from `@/lib/seed` on click
   - Shows a loading state while seeding (disable button, show "Seeding...")
   - After success, shows brief confirmation text "Done! Reload to see data." and calls `window.location.reload()` after a 1-second delay to refresh all live queries
3. A button labeled "Clear All Data" that:
   - Calls `db.doses.clear()`, `db.cravings.clear()`, `db.milestones.clear()` and resets preferences to defaults via `usePreferences.setState({ onboardingPhase: 'unit_setup', dailyAmountGoalGrams: null, dailyDoseCountGoal: null, firstDoseHourGoal: null, weeklyReductionTargetGrams: null })`
   - Shows confirmation then reloads

Style buttons with Tailwind: seed button gets a blue/indigo style, clear button gets a red/destructive style. Both full-width with rounded corners matching the app's existing button patterns.

Mark both buttons as `'use client'` compatible (the settings page likely already is a client component; if not, add the directive).
  </action>
  <verify>
    <automated>npx vitest run --reporter=verbose 2>&1 | tail -5</automated>
  </verify>
  <done>Settings page shows "Developer Tools" section with Seed and Clear buttons. Clicking Seed populates the app with 14 days of data. Clicking Clear wipes everything.</done>
</task>

</tasks>

<verification>
- `pnpm build` completes without errors
- Navigate to Settings page, "Developer Tools" section visible
- Click "Seed Sample Data" — app reloads with data visible on home page (today's stats), history page (timeline entries), and calendar (dots on 14 days)
</verification>

<success_criteria>
- seedSampleData() populates 14 days of doses (40-60 entries), 8-12 cravings, sets all preferences, and earns milestones
- Settings page has working Seed and Clear buttons
- All existing tests continue to pass
- After seeding, every major view (home, history, calendar, milestones) displays meaningful data
</success_criteria>

<output>
After completion, create `.planning/quick/1-i-want-to-be-able-to-seed-sample-data-to/1-SUMMARY.md`
</output>
