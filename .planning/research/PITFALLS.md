# Pitfalls Research

**Domain:** Local-first health tracking PWA — v1.1 refactor (Next.js + Dexie + React 19)
**Researched:** 2026-03-10
**Confidence:** HIGH for technical pitfalls (confirmed against codebase); MEDIUM for UX pitfalls (community patterns + analogous apps)

> This file covers **v1.1-specific refactor pitfalls**: replacing custom numpad with device keyboard, adding bottom drawer logging, mood gradient slider, removing milestones, removing baseline gate, icons-only nav, and reworking history. v1.0 pitfalls (Safari ITP, SSR hydration, localStorage vs IndexedDB, chart performance) remain valid — see prior research for those. This file focuses on what NEW mistakes are introduced by the v1.1 changes.

---

## Critical Pitfalls

### Pitfall 1: Device Keyboard Buries the Confirm Button on iOS

**What goes wrong:**
When a native keyboard opens on iOS Safari/PWA, it resizes the visual viewport but NOT `window.innerHeight`. The confirm button and mood slider — currently rendered below the input — shift behind the keyboard and become unreachable without scrolling. The user types an amount, cannot see the "Log dose" button, and either dismisses the keyboard (loses context) or gives up. This is the most common fatal failure when switching from a custom numpad to device keyboard.

**Why it happens:**
The current `DoseModal` uses `fixed inset-0 flex flex-col`. When the keyboard opens on iOS, `100vh` and `fixed` positioning remain anchored to the layout viewport (full screen height), not the visual viewport (screen minus keyboard). The bottom of the drawer is now physically behind the keyboard. Developers test on desktop or Android where keyboard behavior differs.

**How to avoid:**
- Use `window.visualViewport` resize events to detect keyboard open/close and update a CSS variable (`--keyboard-offset`). Position the confirm button relative to `visualViewport.height`, not `window.innerHeight`.
- Alternatively, use `dvh` units (`height: 100dvh`) — supported in Safari 16+, iOS 16+ — which update dynamically as the keyboard opens/closes.
- The drawer should scroll internally (overflow-y-auto on the content area) so the confirm button stays anchored to the visual viewport bottom edge.
- Structure the drawer: `[amount display + slider] [sticky-bottom confirm button]` — confirm button never scrolls away.
- Test on a real iOS device with a real keyboard, not iOS Simulator (simulator keyboard behavior differs).

**Warning signs:**
- `fixed inset-0` container with confirm button at the bottom and no `visualViewport` listener.
- Using `vh` units (not `dvh`) for full-screen drawer height.
- Not testing with device keyboard on a physical iPhone.

**Phase to address:** Dose logging drawer phase (first thing to test after implementing device keyboard input).

---

### Pitfall 2: `input type="number"` Locale and iOS Bugs

**What goes wrong:**
`<input type="number">` behaves inconsistently across iOS locales. On German/French iPhones, the decimal separator is a comma, but iOS Safari may show only a period on the decimal keyboard — or show a comma and then silently clear the field because "1,5" fails the internal number parse. `input.value` returns an empty string instead of "0" or the entered value when parsing fails, causing silent data loss. Additionally, type="number" on iOS may allow non-numeric characters that then return zero on `.value` access.

**Why it happens:**
Developers use `input type="number"` because it triggers the numeric keyboard. But it carries locale normalization behavior that differs between operating systems, browser versions, and even device language settings. This is widely documented as a UX hazard but still widely used.

**How to avoid:**
- Use `<input type="text" inputMode="decimal" pattern="[0-9]*\.?[0-9]*">` instead of `type="number"`. This triggers the numeric/decimal keyboard on both iOS and Android without the locale-parse behavior.
- Parse the value yourself with `parseFloat()` after the user commits (on blur or confirm tap), not on every keystroke.
- Accept both period and comma as decimal separators: `value.replace(',', '.')` before parsing.
- Show the parsed value in a display element above the input (already done in current DoseModal pattern) so the user can verify what the app understood before confirming.

**Warning signs:**
- `<input type="number">` anywhere in the logging drawer.
- Parsing `input.value` on the `input` event (each keystroke) rather than on submit.
- No comma-to-period normalization before parseFloat.

**Phase to address:** Dose logging drawer phase — this must be correct before the keyboard change ships.

---

### Pitfall 3: Dexie Version Must Increment to Drop the Milestones Table

**What goes wrong:**
The `milestones` table was added in Dexie `db.version(2)`. Removing it from the schema in a new version requires explicit `milestones: null` in a new version increment. If the code is simply changed to remove the table from the latest `version(2).stores()` call, existing users who already have the milestones table will not have it removed — but more critically, the code that reads from `db.milestones` will throw because the table still exists in the old user's IndexedDB but the TypeScript type has been removed. Worse: if milestoneEngine is removed but the call in `DoseModal.tsx` (`evaluateMilestones()`) is not also removed, the app will crash at runtime on dose logging.

**Why it happens:**
Developers remove the TypeScript interface and the Dexie table from the latest schema definition, assuming the database will reflect the code. IndexedDB doesn't work this way — the user's database is at version 2; reducing the schema without incrementing the version means the open call is ambiguous. Dexie will throw an error or silently ignore the discrepancy.

**How to avoid:**
- Add `db.version(3).stores({ milestones: null })` to explicitly drop the table for existing users during upgrade.
- Remove ALL call sites before removing the module: `evaluateMilestones()` in `DoseModal.tsx`, `useMilestones()` hook import in `page.tsx`, the `MilestoneCard` render in `page.tsx`.
- Delete files in this order: (1) remove call sites first, (2) verify TypeScript build passes, (3) then delete `milestoneEngine.ts` and `MilestoneCard.tsx`.
- Test the migration by opening the app in a browser that still has the v2 IndexedDB (simulated by seeding), confirm the schema upgrade runs and `milestones: null` removes the table.

**Warning signs:**
- `evaluateMilestones` still imported anywhere after milestones removal.
- No `db.version(3)` with `milestones: null`.
- `milestoneEngine.ts` deleted before all call sites are removed.
- TypeScript build passes but you haven't verified runtime (IndexedDB open in real browser).

**Phase to address:** Milestones removal phase — must be a dedicated step with schema migration verification.

---

### Pitfall 4: Removing the Baseline Gate Without Migrating Existing Users' `onboardingPhase`

**What goes wrong:**
The current `OnboardingGate` checks `onboardingPhase` and blocks app access unless phase is `'complete'` or `'baseline'`. Existing users who are mid-onboarding (phase `'unit_setup'`, `'taper_plan'`, `'goal_setup'`) will be blocked from using the app on v1.1 launch if the gate logic is simply removed without migrating their state. Conversely, users who never completed onboarding will now be dropped directly into the app — if the app assumes certain preferences exist (e.g., `capsuleWeight`, `weeklyReductionTargetGrams`) that were set during onboarding, reading null/undefined for those fields will cause calculation errors.

**Why it happens:**
The onboarding state machine is stored in Zustand `localStorage` persist. Removing the gate removes the screen, but the `onboardingPhase` field remains in localStorage with whatever value the user had. New code that doesn't understand the old phase enum values will behave unexpectedly. The store currently has a `version: 2` migration — any change to how `onboardingPhase` is used requires a `version: 3` migration.

**How to avoid:**
- Add a Zustand store migration (version 3) that sets `onboardingPhase: 'complete'` for all existing users regardless of their current phase — since v1.1 removes the gate entirely, all users should be treated as "complete."
- Audit all code paths that read `onboardingPhase` and remove or replace them. The `BaselineBanner` component conditionally renders based on `isBaseline` — this must be removed.
- Ensure the new taper plan setup flow works correctly even if `weeklyReductionTargetGrams` is null (existing users who skipped the taper plan step).
- Null-check all preference reads that were previously guaranteed to be set by onboarding.

**Warning signs:**
- `OnboardingGate` removed from layout but no Zustand migration added.
- `onboardingPhase === 'baseline'` checks remaining in components (`BaselineBanner` still rendered).
- `weeklyReductionTargetGrams` read without null guard in taper calculation code.

**Phase to address:** Taper plan first-class / onboarding removal phase — migration must ship with the feature.

---

### Pitfall 5: Bottom Drawer Scroll vs. Dismiss Gesture Conflict

**What goes wrong:**
If the bottom drawer has scrollable content (mood slider + amount display + future notes area) and the user implements swipe-to-dismiss, iOS will interpret a downward swipe on scrollable content as "scroll to top" before triggering dismiss. The drawer appears unresponsive to dismiss gestures when content is not at the top. This creates a confusing UX where the user thinks the app is stuck.

A related problem: if the drawer uses `touch-action: none` to capture swipe gestures, it blocks the page from scrolling when the drawer is open, but can also prevent the slider from working if the slider uses the same touch events.

**Why it happens:**
Bottom sheet gesture handling requires distinguishing between swipe-to-dismiss (starts at the grab handle) and content scroll (starts anywhere else). This disambiguation is non-trivial and is why dedicated libraries (vaul, Headless UI Dialog) exist — they handle the touch event logic correctly. Rolling a custom implementation gets this wrong.

**How to avoid:**
- Use `vaul` (the library behind shadcn/ui Drawer component) for the bottom drawer implementation. It correctly handles scroll vs. dismiss disambiguation, snap points, and iOS overscroll behavior out of the box.
- If not using vaul, restrict swipe-to-dismiss to the grab handle element only (`touch-action: none` only on the handle, not the content area).
- Always provide a visible close button (X) at the top of the drawer — do not rely on swipe-dismiss as the only exit path (accessibility + reliability).
- Test on a physical iOS device: the gesture conflict is not reproducible in Chrome DevTools mobile emulation.

**Warning signs:**
- Custom `onTouchStart`/`onTouchMove` handlers on the drawer container without grab-handle targeting.
- No visible close button — swipe-to-dismiss as sole dismiss mechanism.
- Not tested on a physical device.

**Phase to address:** Bottom drawer implementation phase.

---

### Pitfall 6: Mood Gradient Slider Touch Target Too Small and No Screen Reader Label

**What goes wrong:**
A native `<input type="range">` thumb is 16-20px by default — far below the WCAG 2.2 minimum target size of 24x24px (criterion 2.5.8) and the Apple HIG recommended 44x44px. On a narrow phone screen with a gradient background, users with fat fingers or motor impairments will miss the thumb repeatedly. Additionally, without `aria-label` and `aria-valuetext`, screen readers announce the slider as "slider" with a raw number (0-100) rather than a meaningful label like "Mood: Good."

A second problem: gradient CSS on a range input's track requires `-webkit-slider-runnable-track` vendor prefix overrides. These are non-standard and can break between Safari versions. Getting the gradient to appear correctly while keeping the input accessible is non-trivial.

**Why it happens:**
Developers implement a range input and style it with CSS, testing on desktop where the default thumb is adequate. The slider looks good in desktop DevTools mobile view but is unusable on a real device. The accessibility attributes are an afterthought.

**How to avoid:**
- Size the thumb to at least 44x44px using `-webkit-slider-thumb` and `::slider-thumb` pseudo-elements with `height: 44px; width: 44px`.
- Add `aria-label="Mood"` and dynamic `aria-valuetext` that maps the numeric value to a human-readable label: "Rough", "Okay", "Good".
- For the gradient track, use a `<div>` with gradient background overlaid on a transparent range input, or accept native styling with a colored thumb only and skip the track gradient.
- Test with VoiceOver (iOS) and verify the slider announces meaningful text when dragged.
- Consider whether the gradient slider actually communicates mood better than the existing 3-button toggle (Rough / Okay / Good) — the toggle has zero accessibility issues and may be preferable for this use case.

**Warning signs:**
- `<input type="range">` without `aria-label` or `aria-valuetext`.
- Default thumb size not overridden in CSS.
- Testing slider only in desktop DevTools.

**Phase to address:** Logging drawer / mood slider phase.

---

### Pitfall 7: Icons-Only Navigation Breaks Accessibility Without `aria-label`

**What goes wrong:**
When text labels are removed from the tab bar, each `<Link>` element contains only an icon character or SVG. Screen readers (VoiceOver on iOS, TalkBack on Android) announce these as "link" or the raw Unicode character name (e.g., "BULLET" for `●`) — providing no meaningful navigation information. This is a WCAG 2.1 failure (Success Criterion 2.4.6, 4.1.2). Speech recognition users (Dragon, Voice Control) cannot say "tap Today" because there is no accessible name to target.

Additionally, the current TabBar uses Unicode characters (`●`, `◌`, `↗`, `⚙`) as icons — these have poor cross-platform rendering, may look different on Android vs. iOS, and will definitely not render as intended tab icons for a health app. They should be replaced with actual SVG icons.

**Why it happens:**
Removing text labels feels like a clean visual improvement. The accessibility implication (the label was also the accessible name) is easy to miss. The fix is trivial but must be explicit.

**How to avoid:**
- Add `aria-label="Today"` (etc.) to each tab bar `<Link>`. This is the single required fix.
- Optionally, use visually-hidden text (`<span class="sr-only">Today</span>`) inside each link instead of aria-label — this makes the accessible name visible in source code and less likely to become stale.
- Replace Unicode characters with proper SVG icons from Heroicons or Lucide (both tree-shakeable, no network requests if imported from npm package).
- Test with VoiceOver: swipe through tab bar items and verify each announces "Today, tab" / "History, tab" / etc.

**Warning signs:**
- `<Link>` elements containing only icon content with no `aria-label` or `sr-only` text.
- Tab navigation tested visually only, not with a screen reader.
- Unicode characters used as icons in shipped UI.

**Phase to address:** Navigation / visual cleanup phase.

---

### Pitfall 8: History Page Scroll Anchor Jumps When Entries Load Below Calendar

**What goes wrong:**
The v1.1 history page will render entries below the calendar for the selected day. When the user taps a day, entries load asynchronously from IndexedDB. If the entries render below the visible area and there is no scroll management, the page may or may not scroll to show them — depending on how much content is above (the calendar). On small screens, the calendar alone is tall enough that entries below it are off-screen by default, and users will not realize anything loaded.

A related problem: if the selected day changes and new entries load, the previous entries should unmount cleanly. If a loading skeleton is not shown, the area below the calendar appears empty during the async load, which looks like "no entries" rather than "loading."

**Why it happens:**
Developers build the calendar and entries separately, test on desktop where the full page is visible, and don't realize the mobile viewport cuts off the entries section. Scroll-into-view is an afterthought.

**How to avoid:**
- After a day is selected, use `element.scrollIntoView({ behavior: 'smooth', block: 'start' })` on the entries section to bring it into view.
- Show a loading skeleton in the entries section immediately on day select — before the IndexedDB query returns. This signals to the user that something is loading below.
- Keep the selected day highlighted in the calendar even after scrolling down — the user needs to know which day's entries they are viewing.
- Test on a physical phone with the calendar visible — scroll to entries should be smooth and automatic.

**Warning signs:**
- No `scrollIntoView` call on day select.
- No loading state between day selection and entries render.
- Tested only on desktop where full page is visible simultaneously.

**Phase to address:** History rework phase.

---

### Pitfall 9: Dangling References After Feature Deletion Cause Silent Runtime Failures

**What goes wrong:**
The v1.1 refactor removes multiple features: custom Numpad, milestoneEngine, MilestoneCard, BaselineBanner, OnboardingFlow, numpadUtils, and the `evaluateMilestones` call inside DoseModal. TypeScript will catch direct import references. But there are indirect dependencies that TypeScript does NOT catch:
- The `useMilestones` hook is imported in `page.tsx` and will fail if the hook references a deleted IndexedDB table.
- The `numpadUtils.test.ts` and `milestoneEngine.test.ts` test files will fail the test runner even if TypeScript compiles cleanly.
- The Dexie `EntityTable<Milestone>` type is referenced in `db.ts` — removing the TypeScript interface but keeping the Dexie table declaration (or vice versa) causes a type mismatch that TypeScript catches at compile time, but only if the migration is done correctly.

A hidden danger: `evaluateMilestones()` is called inside an async try/catch in `DoseModal.tsx`. If the function is deleted but the import is somehow stale-cached by Next.js hot reload during development, the failure is silent — the app appears to work but milestones are just silently not evaluated. After the import is removed, the failure surfaces as a build error, which is correct.

**Why it happens:**
Feature deletion feels simpler than it is. Developers delete the component file, the TypeScript error fires in the one file that imports it, they fix that import, and declare done. The test files, the DB schema, and the store migration are treated as separate concerns and missed.

**How to avoid:**
Delete features in this order:
1. Remove all call sites (remove `evaluateMilestones()` call in `DoseModal.tsx`, remove `useMilestones()` in `page.tsx`, remove `MilestoneCard` render in `page.tsx`, remove `BaselineBanner` render).
2. Run `pnpm build` — verify zero TypeScript errors.
3. Delete the source files (`milestoneEngine.ts`, `MilestoneCard.tsx`, `BaselineBanner.tsx`, `numpadUtils.ts`, `Numpad.tsx`).
4. Delete the test files (`milestoneEngine.test.ts`, `numpadUtils.test.ts`, `BaselineBanner.test.tsx`).
5. Run `pnpm build && pnpm test` — both must pass clean.
6. Add the Dexie version migration (`db.version(3)` with `milestones: null`).
7. Update the Zustand store version migration.

**Warning signs:**
- Files deleted but test runner shows orphaned test failures.
- `pnpm build` passes but `pnpm test` has failing suites.
- Any `import { evaluateMilestones }` or `import { useMilestones }` remaining after feature deletion.

**Phase to address:** Each removal phase — milestones removal, numpad removal, onboarding removal.

---

### Pitfall 10: Zustand Store Version Not Bumped When `onboardingPhase` Semantics Change

**What goes wrong:**
The current store is at `version: 2`. The v1.1 changes remove the `'baseline'` and `'taper_plan'` and `'goal_setup'` phases from the `OnboardingPhase` type, and the gate logic that uses them. If the store version is NOT bumped to 3, existing users arrive with `onboardingPhase: 'goal_setup'` in localStorage. The Zustand store hydrates with this value — TypeScript has removed it from the type, but localStorage is untyped at runtime. Any component that checks `onboardingPhase` against the new enum will silently skip its render branch because `'goal_setup' !== 'complete'` and `'goal_setup' !== 'baseline'`, etc.

**Why it happens:**
Zustand persist `migrate` function is only called when the version number changes. Developers remove the type but forget to bump the version, so the migrate function never runs for existing users.

**How to avoid:**
- Bump `version` from 2 to 3 in `usePreferences` persist options.
- Add a migration branch: `if (version < 3) { s.onboardingPhase = 'complete'; }` — this forces all existing users into the "complete" state regardless of what phase they were in.
- Remove the `OnboardingPhase` type variants that no longer exist, so TypeScript catches any new code that tries to use them.
- Test by manually setting `taper-preferences` in localStorage to `{"onboardingPhase":"baseline","version":2}` and confirming the migration runs on next page load.

**Warning signs:**
- Store version still at 2 after `onboardingPhase` type changes.
- `migrate` function does not handle version < 3.
- No manual test of migration with a seeded localStorage value.

**Phase to address:** Baseline gate / onboarding removal phase.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| `input type="number"` for dose entry | Triggers numeric keyboard automatically | Locale comma bugs, empty-value-on-invalid, iOS silent failures | Never — use `type="text" inputMode="decimal"` |
| Custom swipe-to-dismiss on bottom drawer | No library dependency | Scroll/dismiss conflict on iOS, unreliable on Android | Never — use vaul or accept fixed drawer with close button only |
| Unicode symbols as icons in tab bar | No SVG dependency | Inconsistent rendering across platforms, no accessible name, looks unprofessional | Never in shipped UI — use SVG icons |
| Skip `aria-label` on icon-only nav items | Saves 3 lines per tab | Screen readers announce nothing useful; WCAG failure | Never |
| Remove milestones table without Dexie version increment | Simpler diff | Existing users' DBs retain the table; future code may conflict | Never — always increment Dexie version |
| Delete feature files before removing call sites | Faster dev loop | Build fails; if hot reload masks it, silent runtime failures | Never — always remove call sites first |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Device keyboard + bottom drawer | Assume `100vh` covers the visible area when keyboard is open | Listen to `visualViewport.resize` or use `dvh` units; confirm button must stay above keyboard |
| `input type="number"` + iOS | Trust `.value` to always return a number | Use `type="text" inputMode="decimal"`; parse value yourself with locale normalization |
| Dexie schema + table removal | Remove table from TypeScript types and skip version increment | Always `db.version(N+1).stores({ removedTable: null })` |
| Zustand persist + phase enum change | Bump version without migration function, or migrate without bumping | Both required: increment `version` AND add migration branch in `migrate()` |
| Bottom drawer + range slider | `touch-action: none` on drawer container prevents slider drag | Scope `touch-action` to grab handle only; slider must receive touch events |
| History page + async entry load | Render entries below calendar without scroll management | `scrollIntoView()` on entries section after day select; show loading skeleton immediately |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Loading all entries for history page when a day is selected | Slow render after calendar day tap if history is large | Query only the selected day's entries by date index, not all entries | Noticeable at 6+ months of data (~1,000+ entries) |
| Range slider causing re-render of entire drawer on every drag event | Dose drawer jank during mood slider drag | Isolate slider state in its own component; use `React.memo` or `useCallback` on the onChange handler | Noticeable on mid-range Android devices immediately |
| Heavy drawer animation (CSS transforms + opacity) running while keyboard is opening | Visible stutter as keyboard slides up and drawer animates simultaneously | Keep drawer animation simple (translate-y only, no filter/blur); disable animation if reduced-motion is preferred | Noticeable on iPhone SE / older hardware |

---

## Security and Privacy Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Bottom drawer content left in DOM when closed via display:none | Health data (amount, mood) readable in DevTools HTML panel when drawer is "closed" | Unmount drawer content when closed (`showDrawer && <Drawer>`) — never use CSS-only hide for health data UI |
| Navigator.clipboard access for "copy dose" feature | Clipboard contents persist across apps on iOS | Do not implement clipboard-based sharing for dose data |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Device keyboard obscures confirm button | User cannot confirm dose entry; quits and doesn't log | Sticky-bottom confirm button tracked to `visualViewport` height |
| Mood slider with no thumb label | User does not know which position corresponds to which mood | Show mood label text above/below slider that updates live as thumb moves |
| Drawer opens but keyboard does not auto-focus input | User taps "Log Dose", drawer opens, nothing happens — they don't know to tap the input field | Auto-focus the input on drawer open: `inputRef.current?.focus()` in `useEffect` when `isOpen` becomes true |
| Keyboard opens on craving drawer too | Craving logging does not need a number — keyboard popup is disorienting | Craving drawer should not have a text input; intensity slider only |
| Icons-only tab bar: users cannot identify the "History" tab | Users avoid the feature because they don't recognize which icon it is | Use widely-recognized icons: clock/history icon for History, chart/trend icon for Progress |
| Removing baseline banner leaves new users with no guidance | First-time users open the app, see the Today screen with no data and no direction | Add a contextual empty state to Today screen: "Tap Log Dose to start tracking" |
| Calendar days with no entries show no visual distinction from future dates | Users cannot easily scan for days that have data | Ensure days-with-entries have a clear dot/indicator; days with no data and future days look different |

---

## "Looks Done But Isn't" Checklist

- [ ] **Device keyboard + confirm button:** Open dose logging drawer on a physical iPhone, type a number — verify the "Log dose" button is visible and tappable without scrolling while the keyboard is open.
- [ ] **Input locale:** Set iOS device language to German or French; enter "1,5" in the dose input — verify the app correctly parses 1.5g, not 0 or empty.
- [ ] **Milestones removal:** Open app in a browser with a v2 IndexedDB (existing user); confirm the milestones table is dropped, no TypeScript errors, no runtime errors.
- [ ] **Baseline gate removal:** Set localStorage `onboardingPhase: 'goal_setup'` (simulating stuck user); reload app — confirm Zustand migration runs, user lands on Today screen, no infinite redirect.
- [ ] **Onboarding phase migration:** Check that existing users with `onboardingPhase: 'baseline'` are migrated to `'complete'` and see the normal Today screen.
- [ ] **Icons-only nav:** Enable VoiceOver on iOS; navigate to the tab bar — verify each tab announces "Today", "History", "Progress", "Settings" (not "link" or "button" or Unicode character name).
- [ ] **Mood slider accessibility:** Enable VoiceOver; navigate to mood slider and drag — verify it announces a meaningful label (e.g., "Mood: Good") not "50" or "slider".
- [ ] **Bottom drawer dismiss:** Open dose logging drawer; try to swipe down inside the scrollable area — verify this does NOT dismiss; verify swipe on grab handle DOES dismiss; verify close X button also dismisses.
- [ ] **History entries below calendar:** On a physical iPhone, select a calendar day — verify entries load below the calendar AND the page auto-scrolls to show them.
- [ ] **Build clean after deletions:** After removing milestones, numpad, and onboarding files — `pnpm build` and `pnpm test` both pass with zero errors.
- [ ] **Drawer unmount:** Open dose drawer, close it; inspect DOM in DevTools — verify no dose amount or mood data remains in the DOM.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Keyboard buries confirm button (shipped) | MEDIUM | Add `visualViewport` listener; CSS change only — no data migration needed; hotfix deploy |
| `input type="number"` locale bug reported by user | LOW | Switch to `type="text" inputMode="decimal"`; add comma normalization; CSS/HTML change only |
| Milestones table not properly dropped (Dexie version not bumped) | MEDIUM | Increment Dexie to version 4; add `milestones: null` again; ship as hotfix |
| Baseline gate removed but no Zustand migration (users stuck) | HIGH | Add version 3 migration that forces `onboardingPhase: 'complete'`; ship immediately; users currently stuck cannot access app |
| Icons-only nav fails accessibility audit | LOW | Add `aria-label` to each Link; CSS and HTML only; zero data impact |
| Dangling `evaluateMilestones` call crashes dose logging | CRITICAL | Hotfix: remove the import and call; no data migration needed; but user may have lost a dose log if the error was silent |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Keyboard buries confirm button | Dose logging drawer phase | Test on physical iPhone with device keyboard open |
| `input type="number"` locale bugs | Dose logging drawer phase | Test with non-English iOS locale; verify `1,5` parses correctly |
| Milestones table not dropped | Milestones removal phase | Seed v2 DB; verify version 3 migration drops milestones table |
| `onboardingPhase` not migrated | Baseline gate removal phase | Seed localStorage with `onboardingPhase: 'goal_setup'`; verify migration to `'complete'` |
| Zustand store version not bumped | Baseline gate removal phase | Verify `version: 3` in store; verify migrate() handles version < 3 |
| Drawer scroll vs. dismiss conflict | Bottom drawer phase | Test swipe-to-dismiss on scrollable content on physical iOS device |
| Mood slider inaccessible | Logging drawer phase | VoiceOver test: slider announces meaningful label |
| Icons-only nav inaccessible | Visual cleanup phase | VoiceOver test: each tab announces correct destination |
| History entries off-screen | History rework phase | Test on physical iPhone: entries auto-scroll into view after day select |
| Dangling references after deletion | Each removal phase | `pnpm build && pnpm test` both pass after every deletion |

---

## Sources

- [DEV Community: Fix mobile keyboard overlap with VisualViewport](https://dev.to/franciscomoretti/fix-mobile-keyboard-overlap-with-visualviewport-3a4a)
- [saricden.com: How to make fixed elements respect the virtual keyboard on iOS](https://saricden.com/how-to-make-fixed-elements-respect-the-virtual-keyboard-on-ios)
- [GitHub: react-ios-keyboard-viewport](https://github.com/RyoSogawa/react-ios-keyboard-viewport)
- [Soledad Penadés: Safari on iOS and input[type=number]](https://soledadpenades.com/posts/2024/safari-ios-input-type-number/)
- [CSS-Tricks: Everything You Ever Wanted to Know About inputmode](https://css-tricks.com/everything-you-ever-wanted-to-know-about-inputmode/)
- [ctrl.blog: Browser support for input[type="number"] with different decimal marks](https://www.ctrl.blog/entry/html5-input-number-localization.html)
- [Dexie.js: Migrating existing DB to Dexie](https://dexie.org/docs/Tutorial/Migrating-existing-DB-to-Dexie)
- [GitHub Dexie: how to handle version downgrade](https://github.com/dexie/Dexie.js/issues/1599)
- [Dexie.js: Drop all tables on upgrade](https://github.com/dfahlander/Dexie.js/issues/349)
- [NNGroup: Bottom Sheets UX Guidelines](https://www.nngroup.com/articles/bottom-sheet/)
- [LogRocket: How to design bottom sheets for optimized user experience](https://blog.logrocket.com/ux-design/bottom-sheets-optimized-ux/)
- [GitHub MUI: SwipeableDrawer scroll conflict issue](https://github.com/mui/material-ui/issues/16942)
- [MDN: ARIA slider role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/slider_role)
- [W3C APG: Range-related properties](https://www.w3.org/WAI/ARIA/apg/practices/range-related-properties/)
- [Sara Soueidan: Accessible Icon Buttons](https://www.sarasoueidan.com/blog/accessible-icon-buttons/)
- [tempertemper: What I wish was in WCAG — prohibit icon-only buttons](https://www.tempertemper.net/blog/what-i-wish-was-in-wcag-prohibit-icon-only-buttons)
- [WCAG 2.2: Target Size (Minimum) 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [Zustand: Persist middleware documentation](https://zustand.docs.pmnd.rs/reference/middlewares/persist)
- [GitHub: tailwindlabs/headlessui iOS scroll locking PWA gap](https://github.com/tailwindlabs/headlessui/issues/1900)
- [n8d.at: Why input[type=number] hurts your UX](https://n8d.at/inputtypenumber-and-why-it-isnt-good-for-your-user-experience/)

---
*Pitfalls research for: kratom taper tracker v1.1 refactor (Next.js 16 + React 19 + Tailwind 4 + Dexie)*
*Researched: 2026-03-10*
