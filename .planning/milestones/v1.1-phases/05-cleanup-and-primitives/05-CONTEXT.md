# Phase 5: Cleanup and Primitives - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Remove dead features (milestones, custom numpad, baseline gate), run Dexie v3 and Zustand v3 data migrations, build GradientSlider primitive, convert nav to icons-only, and apply visual cleanup (remove amber, simplify card styling). This phase produces the clean foundation that Phases 6-8 build on.

</domain>

<decisions>
## Implementation Decisions

### Color replacement strategy
- Remove ALL amber/yellow colors from the UI — replace with stone grays only
- Teal remains the sole accent color, used only on interactive/active elements
- Cravings distinguished from doses by icon + text label, not color
- Full CSS cleanup: remove dead amber variables, milestone animations, numpad styles from globals.css
- Simplify card styling: rounded-lg (not rounded-xl), remove shadows, thin stone-200 borders only
- Flatter, more minimal aesthetic across all surviving components

### GradientSlider primitive
- One reusable GradientSlider component with configurable gradient (colors array) and value range
- Mood slider (red→yellow→green, 0-1) and intensity slider (low→high) are different configs of the same component
- Continuous smooth sliding, no snap points — feels like a volume slider
- Color-only feedback: no text labels, no numbers, no emoji — the gradient color under the thumb IS the indicator
- Built with native HTML input[type=range] styled with CSS gradients for best accessibility (screen readers, keyboard support)
- Thin track (~4px), small circular thumb

### Baseline gate removal
- Migrate all existing users to onboardingPhase='complete' in Zustand v3 migration
- Delete entirely: OnboardingGate, OnboardingFlow, BaselineBanner, TaperPlanCard, GoalSetupCard (and their tests)
- Remove old goal fields from Zustand store in v3 migration: dailyAmountGoalGrams, dailyDoseCountGoal, firstDoseHourGoal, weeklyReductionTargetGrams (and their setters)
- Phase 8 adds new taper plan fields (taperStartDate, taperStartGrams, weeklyReductionPct) fresh — no dead fields lingering
- New users with zero entries see a simple prompt: "Log your first dose to get started" with prominent log button — no onboarding wall

### Claude's Discretion
- Exact lucide-react icon choices for each nav tab (Today, History, Progress, Settings)
- GradientSlider thumb styling details and track height
- Empty state layout and copy refinement
- Order of deletion operations (milestones vs numpad vs baseline gate)
- Test file cleanup strategy

</decisions>

<specifics>
## Specific Ideas

- Cards should feel flat and minimal — no shadows, thin borders, rounded-lg
- The app should feel calmer and less decorated after this phase
- Stone grays create visual quiet; teal pops only where it matters (active nav, primary actions)

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- TabBar (src/components/TabBar.tsx): Currently uses unicode symbols + text labels — needs lucide-react icons, remove text
- ErrorBoundary (src/components/ErrorBoundary.tsx): Survives cleanup, may need color audit

### Established Patterns
- Zustand persist middleware with versioned migrations (currently v2) — v3 migration follows same pattern
- Dexie versioned schema (currently v2) — v3 sets milestones to null to drop table
- Components are flat files in src/components/ (no subdirectories)

### Integration Points
- Dexie v3 migration: db.version(3).stores({ milestones: null }) drops milestones table
- Zustand v3 migration: remove goal fields, add taper plan fields placeholder, migrate onboardingPhase → 'complete'
- 8 files contain amber/yellow: Timeline, history/[date]/page, MilestoneCard, EntryEditForm, DoseModal, page.tsx, globals.css, CravingToast
- 10 files reference milestones: MilestoneCard, milestoneEngine, useMilestones, db, seed, settings/page, DoseModal, page.tsx, plus tests
- 5 files reference numpad: Numpad.tsx, numpadUtils.ts, DoseModal, plus tests

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 05-cleanup-and-primitives*
*Context gathered: 2026-03-10*
