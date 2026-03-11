# Phase 7: Today, History, and Entry List - Context

**Gathered:** 2026-03-11
**Status:** Ready for planning

<domain>
## Phase Boundary

Today entries and History entries share one component, Today shows an editable live list, and History displays entries inline below the calendar. The shared entry component replaces both the current Timeline (Today) and the history/[date] detail page. The /history/[date] route is removed entirely.

</domain>

<decisions>
## Implementation Decisions

### Shared entry component
- Bordered card style (rounded-lg, thin stone-200 border) — each entry is a distinct card, not divider-separated rows
- Self-contained component: renders entry display AND handles expand-to-edit behavior internally
- Dose entries show the unit from Zustand preferences (not as-logged unit) — all entries display consistently
- Entries sorted newest first (most recent at top)
- One entry expands at a time — tapping a new entry collapses the previously open one
- Mood badge (Rough/Okay/Good) and intensity badge (percentage) render inline on the card
- Component handles both dose and craving entry types via a `kind` prop

### Editing interaction
- Tap an entry card to expand it in-place, revealing an edit form below the card summary
- Edit form includes amount, unit, mood/intensity, and timestamp (all fields editable including time)
- Delete button shows inline in the expanded form
- Delete requires confirmation — inline "Delete this entry?" prompt with Cancel/Delete buttons
- Only one entry can be expanded at a time (accordion behavior)

### History inline layout
- Tapping a calendar day shows entries directly below the calendar grid (no route navigation)
- Calendar stays visible above the entries — tapping another day swaps the entries
- Today is pre-selected when History page loads — user sees today's entries immediately
- Date + daily total header above entries: "March 11 — 7.5g" (respects unit preference)
- /history/[date] route is removed entirely — all entry viewing happens inline
- Empty days show a simple "No entries" message below the calendar

### Today page summary
- SummaryCard keeps its current bordered card style (rounded-lg, stone-200 border)
- Tap-to-toggle: tapping anywhere on the total number + unit label toggles grams/capsules
- Toggle persists to Zustand preferences — consistent with Phase 6's drawer unit toggle
- Toggling the summary also updates all entry cards below (everything syncs via Zustand)
- Subtle transition animation on unit toggle (cross-fade or brief scale) to confirm the tap registered
- Time since last dose and dose count remain as secondary info below the total

### Claude's Discretion
- EntryCard component API details (prop naming, internal state management)
- Edit form layout within expanded card (field arrangement, save/cancel button placement)
- Delete confirmation UI details (inline vs small modal)
- Transition animation specifics for unit toggle
- Loading states and skeletons for History inline entries
- How to handle the consolidation of duplicated renderMoodBadge/renderIntensityBadge utilities

</decisions>

<specifics>
## Specific Ideas

- Unit toggle on Today summary is consistent with Phase 6's dose drawer tap-to-toggle — same mental model
- Newest-first sort means the most recent dose is always at the top, which is what matters most on Today
- Removing /history/[date] route simplifies the codebase — one way to view entries, not two
- Today pre-selected in History means the page is useful immediately without requiring a tap

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- EntryEditForm (src/components/EntryEditForm.tsx): Existing edit form for entries — needs timestamp editing added, then embed in shared EntryCard
- SummaryCard (src/components/SummaryCard.tsx): Keeps current structure, just add tap-to-toggle behavior
- CalendarGrid (src/components/CalendarGrid.tsx): Calendar grid component — change onSelectDay from route push to state update
- renderMoodBadge / renderIntensityBadge: Duplicated in Timeline.tsx and history/[date]/page.tsx — extract to shared utility
- useTodayStats (src/hooks/useTodayStats.ts): Already provides today's doses, cravings, totals
- useMonthEntries (src/hooks/useMonthEntries.ts): Provides which days have entries for calendar dots
- formatRelativeTime (src/lib/dateUtils.ts): Human-readable time since last dose

### Established Patterns
- Zustand preferences with persist for unit preference — toggle reads/writes `unit` field
- useLiveQuery for reactive Dexie queries (entries update in real-time)
- useHasMounted guard for hydration safety on persisted state
- `type="text" inputMode="decimal"` for numeric inputs (Phase 5 convention)
- Teal-600 for primary actions, stone grays for secondary elements

### Integration Points
- Today page (src/app/page.tsx): Replace Timeline with shared EntryCard list, add tap-to-toggle on SummaryCard
- History page (src/app/history/page.tsx): Replace route navigation with inline entry display below CalendarGrid
- Delete /history/[date]/page.tsx route entirely
- DoseDrawer/CravingDrawer remain for NEW entries — editing uses the in-place EntryCard expand

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 07-today-history-and-entry-list*
*Context gathered: 2026-03-11*
