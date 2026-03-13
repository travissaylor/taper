# Phase 8: Taper Plan and Visualization - Context

**Gathered:** 2026-03-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Users set their taper goal upfront via a lightweight first-launch screen, the app tracks the plan as structured data in Zustand, the Today page shows daily target and days remaining, and the Progress page shows actual consumption against the plan with a full future projection to zero. The taper plan is editable from Settings at any time.

</domain>

<decisions>
## Implementation Decisions

### Taper plan setup flow
- Lightweight dedicated screen before Today — shows whenever no taper plan exists in Zustand (taperStartGrams is null/undefined)
- Covers new users AND existing v1.0 upgraders who have dose data but no plan
- Screen includes: unit preference picker (grams/capsules toggle), current daily dose field, weekly reduction field (default 0.5g)
- "Start My Plan" confirms and navigates to Today; "Skip for now" dismisses permanently (no repeat prompts)
- Skipping means Today page works normally without taper info — no days remaining, no daily target shown
- User can always set up or edit the plan later from Settings

### Taper plan data model
- Three fields in Zustand (persist v4 migration): taperStartDate (ISO string), taperStartGrams (number), weeklyReductionGrams (number, default 0.5)
- Null/undefined = no active plan
- Fixed gram reduction per week, not percentage (replaces old taperCalc.ts percentage model)
- Plan tapers to zero — no floor dose field
- Step-down model: daily target is constant for 7 days, then drops by weeklyReductionGrams at each week boundary
- All derived values computed from these three fields + current date: daily target, days remaining, weeks elapsed
- Editing plan in Settings resets from today with new values — no history preservation of old plan targets

### Progress chart design
- Keep existing bar chart (daily consumption) as-is
- Add a NEW dedicated taper progress line chart below it showing actual daily consumption vs plan target
- Actual consumption: teal dots/line for past days only
- Plan target: solid teal-600 stepped line for past days
- Future projection: stone-400 (gray) for projected plan from today forward, all the way to 0g
- Clear "today" marker separating actual data from projection
- Chart shows the full journey — from plan start date to projected completion at 0g

### Claude's Discretion
- Today page placement of daily target and days remaining (inside SummaryCard vs separate element)
- What happens visually when user exceeds daily target (no punishing language — data, not failure)
- Chart dimensions, axis formatting, tooltip content
- Taper setup screen visual design (spacing, copy, tone)
- Whether to show taper info on Today when no plan exists (probably just don't show it)
- Old taperCalc.ts cleanup/replacement approach
- Zustand v4 migration implementation details

</decisions>

<specifics>
## Specific Ideas

- The setup screen should feel like a 10-second task — two fields and go, not an onboarding wizard
- Unit picker on setup screen is consistent with the existing Settings unit toggle pattern
- "Skip for now" should feel genuinely okay, not guilt-inducing — matches the app's non-judgmental tone
- Future projection in gray (stone-400) creates clear visual distinction from actual teal data — "this is what could happen"
- Step-down weekly model is easy for users to understand: "I'll use 0.5g less each week"

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- ConsumptionChart (src/components/ConsumptionChart.tsx): Existing recharts BarChart with targetGrams/ReferenceLine — stays as-is, new chart is separate
- useProgressData (src/hooks/useProgressData.ts): Provides DailyGrams[] array — reusable for the new taper chart's actual data
- usePreferences (src/lib/store.ts): Zustand v3 with persist — add taper plan fields in v4 migration
- GradientSlider (src/components/GradientSlider.tsx): Not directly needed but establishes the primitive component pattern
- sanitizeDecimalInput: Input sanitization for decimal fields — reuse in setup screen inputs

### Established Patterns
- Zustand persist with versioned migrations (currently v3) — v4 adds taper plan fields
- `type="text" inputMode="decimal"` for numeric inputs (Phase 5 convention)
- useHasMounted guard for hydration safety on persisted state
- Teal-600 for primary actions, stone grays for secondary elements
- recharts for all chart components (ResponsiveContainer, LineChart, BarChart)

### Integration Points
- Zustand store: Add taperStartDate, taperStartGrams, weeklyReductionGrams + setters + v4 migration
- taperCalc.ts: Replace percentage-based model with fixed-gram step-down model; add computeDailyTarget(plan, date) and computeDaysRemaining(plan) functions
- Today page (src/app/page.tsx): Add daily target + days remaining display (when plan exists)
- Progress page (src/app/progress/page.tsx): Add new TaperChart component below existing ConsumptionChart
- Settings page (src/app/settings/page.tsx): Add taper plan editing section
- App routing: New setup screen component, conditional render based on Zustand taper plan state

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 08-taper-plan-and-visualization*
*Context gathered: 2026-03-11*
