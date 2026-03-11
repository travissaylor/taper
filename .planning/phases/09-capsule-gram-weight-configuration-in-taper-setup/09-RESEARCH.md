# Phase 9: Capsule Gram Weight Configuration in Taper Setup - Research

**Researched:** 2026-03-11
**Domain:** React form UX, Zustand persisted state, input conventions — all within existing codebase
**Confidence:** HIGH

---

## Summary

Phase 9 closes a UX gap left after Phase 8. The `TaperSetupScreen` (first-launch gate) lets users pick "Capsules" as their unit, but provides no way to configure the capsule gram weight inside the setup flow. The capsule weight input lives in Settings — but a new user going through setup has no way to get there first.

The root issue: a new user who prefers capsules is forced to submit the setup form using the default 0.5g/capsule assumption, then navigate to Settings to correct it. This creates a silent calculation error — their taper plan values (stored in grams) are wrong until they find and update the setting.

The fix is straightforward: when the user selects "Capsules" in `TaperSetupScreen`, conditionally reveal a "Grams per capsule" input inline. This mirrors the existing pattern in Settings where `unit === 'capsules'` conditionally renders the capsule weight field. All existing infrastructure — the `setCapsuleWeight` store action, `capsuleWeight` state, `convertAmount` conversion — already exists.

A secondary fix addresses the Settings page: its capsule weight input uses `type="number"` which violates the project convention (`type="text" inputMode="decimal"`). This should be corrected to match all other numeric inputs in the codebase.

**Primary recommendation:** Add a conditional "Grams per capsule" input to `TaperSetupScreen` (shown when unit is capsules), and fix the `type="number"` violation in the Settings capsule weight input.

---

## Problem Analysis

### What exists after Phase 8

| Component | Capsule Weight UX |
|-----------|------------------|
| `TaperSetupScreen` | Reads `capsuleWeight` from store (default 0.5) to convert inputs. No way to set it. |
| `Settings` capsule weight section | Fully working input, shown when `unit === 'capsules'`. Uses `type="number"` (convention violation). |
| `store.ts` | `capsuleWeight: number` (default 0.5), `setCapsuleWeight(weight: number)` action. |
| `DoseDrawer` | Reads `capsuleWeight` from store for conversion. No configuration UI. |

### The UX gap

A new user flow with the gap:
1. Opens app → sees `TaperSetupScreen`
2. Toggles to "Capsules"
3. Enters their daily dose as capsules (e.g. 16)
4. Enters weekly reduction as capsules (e.g. 1)
5. Taps "Start My Plan"
6. **Problem:** The app stores `16 * 0.5 = 8g` start dose and `1 * 0.5 = 0.5g` weekly reduction. If their actual capsules are 0.6g, the plan is wrong from day one.
7. To fix it: go to Settings, update capsule weight, then save taper plan again.

### Why the existing Settings fix isn't enough

Changing capsule weight in Settings after setup does NOT retroactively fix the stored gram values. The plan was stored at submission time using the wrong capsule weight. The user must re-enter and re-save the taper plan. A new user is unlikely to know to do this.

---

## Standard Stack

### Core (all already installed, no additions needed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zustand | ^5.0.11 | `capsuleWeight` state + `setCapsuleWeight` action | Already in use; action already exists |
| React useState | built-in | Local text state for capsule weight input | Same pattern as dose/reduction inputs |
| sanitizeDecimalInput | `src/lib/inputUtils.ts` | Decimal input normalization | Project convention for all decimal inputs |
| convertAmount | `src/lib/inputUtils.ts` | Unit conversion on toggle | Already used in TaperSetupScreen for dose/reduction fields |
| Tailwind CSS | ^4 | Conditional section styling | Matches existing conditional sections in Settings |

**Installation:** No new packages needed.

---

## Architecture Patterns

### Pattern 1: Conditional Section Reveal (already used in Settings)

The Settings page already implements the exact UX pattern needed:

```typescript
// src/app/settings/page.tsx — existing pattern (lines 131-157)
{unit === 'capsules' && (
  <section className="mb-8">
    <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-teal-700">
      Grams per capsule
    </h2>
    <div className="flex items-center gap-3">
      <input
        type="number"           // ← BUG: should be type="text" inputMode="decimal"
        min="0.1"
        max="2"
        step="0.05"
        value={capsuleWeight}
        onChange={(e) => {
          const val = parseFloat(e.target.value);
          if (!isNaN(val) && val > 0) {
            setCapsuleWeight(val);
          }
        }}
        className="w-28 rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
      />
      <span className="text-sm text-teal-600">g / capsule</span>
    </div>
    <p className="mt-2 text-xs text-teal-500">
      Typical capsule weight is 0.5g. Adjust to match your capsules.
    </p>
  </section>
)}
```

For `TaperSetupScreen`, the same conditional reveal approach applies. Place it between the unit toggle section and the "Current daily dose" section so users configure capsule weight before entering capsule counts.

### Pattern 2: TaperSetupScreen capsule weight as local state (not direct store writes)

The TaperSetupScreen uses local state for `dose` and `reduction` and only writes to the store on submit. Capsule weight should be handled differently because it needs to affect the conversion math for dose and reduction inputs immediately as the user types.

Two viable approaches:

**Option A: Write to store immediately (preferred)**
Call `setCapsuleWeight(newWeight)` on input change, just like the Settings page does. The `convertAmount` calls in `handleUnitToggle` and `handleStart` already read `capsuleWeight` from the store via `usePreferences`. Immediate store write means conversion math is always correct.

**Option B: Keep as local state and pass through convertAmount**
Track capsule weight as local `useState`, pass it to `convertAmount` calls. More self-contained but requires threading the value through more of the component.

**Recommendation: Option A.** Direct store write is the existing Settings pattern, it's simpler, and it means if the user abandons setup and goes to Settings later, their chosen capsule weight is already saved.

### Pattern 3: Input text state for capsule weight in TaperSetupScreen

The `dose` and `reduction` fields use local `string` state + `sanitizeDecimalInput`. For capsule weight in the setup screen, use the same approach: local string state, sanitized on change, commit to store when the value is valid.

Wait — in Settings, the capsule weight writes to store on every change (with parseFloat guard). In TaperSetupScreen, the simpler approach is to write to store immediately as well, keeping it consistent with Settings.

```typescript
// src/components/TaperSetupScreen.tsx — addition
const setCapsuleWeight = usePreferences((s) => s.setCapsuleWeight);

// In local state: track the text value for the capsule weight input
const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));

// On change: sanitize text, update local state, write to store if valid
function handleCapsuleWeightChange(raw: string) {
  const sanitized = sanitizeDecimalInput(raw);
  setCapsuleWeightText(sanitized);
  const val = parseFloat(sanitized);
  if (!isNaN(val) && val > 0) {
    setCapsuleWeight(val);
  }
}
```

This means: display uses local text state (preserves partial input like "0."), store always has the last valid value.

### Pattern 4: Re-convert dose/reduction when capsule weight changes

When the user changes the capsule weight while unit is "capsules", the dose and reduction values displayed should update to reflect the new conversion. However, the displayed values ARE already in capsules — the capsule weight change doesn't change the capsule count shown. The capsule weight only matters at submit time when converting capsules → grams.

Concretely: if a user types "16 capsules", changing capsule weight from 0.5 to 0.6 does NOT change the "16" shown in the dose field. It changes what gets stored in grams at submit (16 * 0.5 vs 16 * 0.6). This is correct behavior — no re-conversion needed when capsule weight changes.

The only time `convertAmount` needs `capsuleWeight` is:
1. When toggling unit (grams ↔ capsules) — to convert the current field values
2. At submit time — to convert capsule count to grams for storage

### Pattern 5: Settings `type="number"` fix

The Settings page capsule weight input uses `type="number"`. Project convention (STATE.md): "Never use input[type=number] — use type='text' inputMode='decimal'". Fix:

```typescript
// Before (settings/page.tsx, line 139):
<input
  type="number"
  min="0.1"
  max="2"
  step="0.05"
  value={capsuleWeight}
  onChange={(e) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val) && val > 0) setCapsuleWeight(val);
  }}
/>

// After:
<input
  type="text"
  inputMode="decimal"
  value={capsuleWeightText}  // local string state
  onChange={(e) => {
    const sanitized = sanitizeDecimalInput(e.target.value);
    setCapsuleWeightSettingsText(sanitized);
    const val = parseFloat(sanitized);
    if (!isNaN(val) && val > 0) setCapsuleWeight(val);
  }}
/>
```

Note: Settings needs a local string state `capsuleWeightText` (similar to `doseText`, `reductionText` already there) since `type="text"` inputs can't be driven by a numeric store value directly.

### Recommended Project Structure Changes

```
src/
├── components/
│   └── TaperSetupScreen.tsx    # MODIFY: add capsule weight input when unit === 'capsules'
├── app/
│   └── settings/page.tsx       # MODIFY: fix type="number" → type="text" inputMode="decimal"
```

No new files needed.

### Anti-Patterns to Avoid

- **Using `type="number"` for the new capsule weight input in TaperSetupScreen:** Project convention is `type="text" inputMode="decimal"`. Don't replicate the Settings bug.
- **Re-converting dose/reduction fields when capsule weight changes:** Not needed — those fields already show capsule counts; capsule weight only matters at store-write time.
- **Placing the capsule weight section after the dose/reduction fields:** Users enter dose as capsules without knowing what weight is assumed. Weight config must come before dose entry. Place it between the unit toggle and the dose field.
- **Not initializing capsuleWeightText from current store value:** If user already configured a non-default capsule weight in Settings, the TaperSetupScreen should show that value, not reset to "0.5".

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Decimal input sanitization | Custom regex | `sanitizeDecimalInput` from `src/lib/inputUtils.ts` | Already handles comma→period, multi-dot, leading zeros |
| Unit conversion | Inline math | `convertAmount` from `src/lib/inputUtils.ts` | Handles both directions, rounding, empty/NaN cases |
| Capsule weight persistence | Custom localStorage | `setCapsuleWeight` Zustand action | Already persisted in `taper-preferences` localStorage key |

---

## Common Pitfalls

### Pitfall 1: Capsule Weight Input Position
**What goes wrong:** Capsule weight field appears after dose/reduction inputs. User enters "16 capsules" then sees capsule weight config — realizes they need to change it but aren't sure if the conversion already happened.
**Why it happens:** Natural "add a new field" instinct puts it at the end.
**How to avoid:** Place capsule weight section immediately after the unit toggle, before dose/reduction fields. Config before usage.
**Warning signs:** User confusion in testing — "did my values already convert?"

### Pitfall 2: Settings local state initialization for capsule weight
**What goes wrong:** After fixing Settings to use `type="text"`, the input initializes with `""` instead of the current capsule weight value, confusing returning users.
**Why it happens:** `doseText` and `reductionText` are initialized from store values; capsule weight needs the same treatment.
**How to avoid:** Initialize local `capsuleWeightText` state from `String(capsuleWeight)` store value.
**Warning signs:** Settings page shows blank capsule weight field instead of "0.5".

### Pitfall 3: Capsule weight change not persisted on setup screen abandon
**What goes wrong:** User configures 0.6g/capsule in setup screen, then taps "Skip for now". Later in Settings, capsule weight shows 0.5.
**Why it happens:** If capsule weight was tracked as local state only (Option B from Pattern 2), it was never written to the store.
**How to avoid:** Use Option A — write to store immediately via `setCapsuleWeight` on valid input change. Since `setCapsuleWeight` goes through Zustand persist, it's saved even if the user skips.
**Warning signs:** "Skip for now" and check Settings — capsule weight reverted to 0.5.

### Pitfall 4: Re-initialization of dose/reduction on capsule weight change
**What goes wrong:** Developer adds `useEffect` to re-convert dose/reduction fields when `capsuleWeight` changes, causing inputs to jump while user is typing the capsule weight.
**Why it happens:** Over-eager reactive programming. Misunderstanding of when conversion is needed.
**How to avoid:** Capsule weight affects grams-at-save, not capsule-count-display. Fields show capsule counts when unit is capsules; those counts don't change when capsule weight changes.
**Warning signs:** Input field value jumps while user is still typing the capsule weight.

---

## Code Examples

### Complete capsule weight section for TaperSetupScreen
```typescript
// To add in src/components/TaperSetupScreen.tsx
// After unit toggle section, before current daily dose section

const setCapsuleWeight = usePreferences((s) => s.setCapsuleWeight);
const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));

function handleCapsuleWeightChange(raw: string) {
  const sanitized = sanitizeDecimalInput(raw);
  setCapsuleWeightText(sanitized);
  const val = parseFloat(sanitized);
  if (!isNaN(val) && val > 0) {
    setCapsuleWeight(val);
  }
}

// In JSX, between unit toggle and current daily dose sections:
{unit === 'capsules' && (
  <section className="mb-6">
    <label
      htmlFor="setup-capsule-weight"
      className="block text-xs font-medium uppercase tracking-wider text-teal-700 mb-3"
    >
      Grams per capsule
    </label>
    <div className="flex items-center gap-3">
      <input
        id="setup-capsule-weight"
        type="text"
        inputMode="decimal"
        placeholder="e.g. 0.5"
        value={capsuleWeightText}
        onChange={(e) => handleCapsuleWeightChange(e.target.value)}
        className="w-28 rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
      />
      <span className="text-sm text-stone-500">g / capsule</span>
    </div>
    <p className="text-xs text-stone-400 mt-2">
      Typical capsule weight is 0.5g. Check your capsule packaging.
    </p>
  </section>
)}
```

### Settings capsule weight fix
```typescript
// src/app/settings/page.tsx — add local state initialization
const [capsuleWeightText, setCapsuleWeightText] = useState(String(capsuleWeight));

// Replace existing type="number" input with:
<input
  type="text"
  inputMode="decimal"
  value={capsuleWeightText}
  onChange={(e) => {
    const sanitized = sanitizeDecimalInput(e.target.value);
    setCapsuleWeightText(sanitized);
    const val = parseFloat(sanitized);
    if (!isNaN(val) && val > 0) {
      setCapsuleWeight(val);
    }
  }}
  className="w-28 rounded-lg border-2 border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 focus:border-teal-600 focus:outline-none"
/>
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| No capsule weight config in setup flow | Capsule weight configurable inline in TaperSetupScreen | Phase 9 | New users who use capsules get correct gram conversions from day one |
| `type="number"` in Settings capsule weight | `type="text" inputMode="decimal"` | Phase 9 | Matches project convention; eliminates browser-specific number input quirks |

---

## Open Questions

1. **Should capsule weight reset when user toggles back to grams?**
   - What we know: Toggling unit back to grams hides the capsule weight field.
   - What's unclear: Should `capsuleWeight` reset to 0.5 when unit is "grams"? Probably not — user might toggle back and forth to compare.
   - Recommendation: Do NOT reset capsule weight on unit toggle. The value persists in the store regardless of current unit.

2. **capsuleWeightText initialization in TaperSetupScreen when user already set capsule weight**
   - What we know: `capsuleWeight` defaults to 0.5 in the store. A returning user (if somehow seeing TaperSetupScreen again) might have changed it.
   - What's unclear: Edge case — setup screen only shows when `taperStartGrams === null && !taperSetupDismissed`. It's new-user only.
   - Recommendation: Initialize `capsuleWeightText` from `String(capsuleWeight)` regardless — handles both default and any pre-existing value cleanly.

---

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 |
| Config file | `vitest.config.ts` |
| Quick run command | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` |
| Full suite command | `pnpm test` |

### Phase Requirements → Test Map

Phase 9 has no formal requirement IDs yet (TBD in REQUIREMENTS.md). The behaviors to test are:

| Behavior | Test Type | Automated Command | File Exists? |
|----------|-----------|-------------------|-------------|
| TaperSetupScreen shows capsule weight field when unit is capsules | unit | `pnpm test -- --run src/components/TaperSetupScreen.test.tsx` | ❌ to create |
| TaperSetupScreen hides capsule weight field when unit is grams | unit | included in TaperSetupScreen.test.tsx | ❌ to create |
| Changing capsule weight in TaperSetupScreen updates store | unit | included in TaperSetupScreen.test.tsx | ❌ to create |
| TaperSetupScreen "Start My Plan" uses updated capsule weight for gram conversion | unit | included in TaperSetupScreen.test.tsx | ❌ to create |
| Settings capsule weight input accepts decimal text without `type=number` quirks | unit | `pnpm test -- --run src/app/settings/page.test.tsx` | ❌ to create |

### Sampling Rate
- **Per task commit:** `pnpm test -- --run src/components/TaperSetupScreen.test.tsx`
- **Per wave merge:** `pnpm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `src/components/TaperSetupScreen.test.tsx` — covers capsule weight field conditional render + store interaction
- [ ] `src/app/settings/page.test.tsx` — covers capsule weight text input behavior

*(Note: these test files likely need to be created. If they were created in Phase 8, add new test cases to existing files rather than creating new ones.)*

---

## Sources

### Primary (HIGH confidence)
- Direct codebase read: `src/components/TaperSetupScreen.tsx` — confirmed no capsule weight field exists
- Direct codebase read: `src/app/settings/page.tsx` — confirmed `type="number"` bug on line 139, confirmed conditional reveal pattern
- Direct codebase read: `src/lib/store.ts` — confirmed `capsuleWeight`, `setCapsuleWeight` exist in store v4
- Direct codebase read: `src/lib/inputUtils.ts` — confirmed `sanitizeDecimalInput` and `convertAmount` signatures
- `.planning/STATE.md` — confirmed "Never use input[type=number]" decision recorded

### Secondary (MEDIUM confidence)
- Phase 8 summaries (08-02-SUMMARY.md, 08-03-SUMMARY.md) — confirmed what was built and what remains

---

## Metadata

**Confidence breakdown:**
- Problem identification: HIGH — gap confirmed by direct code inspection
- Solution approach: HIGH — directly mirrors existing Settings pattern, uses existing infrastructure
- Code examples: HIGH — derived from actual codebase patterns
- Test gaps: HIGH — test files absence confirmed; test cases derived from behaviors

**Research date:** 2026-03-11
**Valid until:** 2026-04-11 (stable, internal codebase only — no external dependencies)
