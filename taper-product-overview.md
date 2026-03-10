# 🌿 Taper — A Private Kratom Reduction Tracker
### Product Overview

---

## The Science Question First

Your instinct toward **gradual reduction (tapering)** is exactly right and is the most evidence-backed approach for kratom specifically. Because kratom binds to opioid receptors, abrupt cessation can cause real withdrawal (anxiety, insomnia, muscle aches, irritability). The clinical consensus on opioid-like substances is:

- **Taper slowly** — reduce total daily dose by ~10% per week or per cycle
- **Delay your first dose** each day as a secondary strategy — this compresses the usage window and naturally reduces total consumption
- **Track cravings separately from use** — distinguishing "I wanted it" from "I took it" is psychologically powerful and builds self-efficacy
- **Streaks can backfire** if framed as all-or-nothing — a slip after a long streak can cause shame spirals. The app should frame setbacks as *data*, not failure.

---

## Core Philosophy

> *"Progress over perfection. Every gram less is a win."*

The app should feel like a **calm, non-judgmental logbook** — not a punishing streak counter. It exists to show the user their own progress over time, with science-informed nudges.

---

## Onboarding Flow

### Step 1 — Baseline Week
Before setting any goals, the user logs naturally for 5–7 days. No judgment, no goals. Just capturing the real baseline: how many doses per day, what times, how much total.

### Step 2 — Set a Reduction Plan
Based on their baseline, the app suggests a taper schedule:
- *"You averaged 14g/day. A safe taper might target 12.6g by next week."*
- User can accept, adjust, or ignore the suggestion
- Unit toggle: grams ↔ capsules (with a one-time conversion setup, e.g. "my capsules are ~0.5g each")

### Step 3 — Pick a Soft Goal
- Reduce total daily amount
- Reduce number of doses per day
- Push first dose later each day
- Or all three, tracked separately

---

## Core UX — Daily Flow

**The main screen is a single-day view** with three actions always visible:

```
[ + Log a Dose ]   [ 🔥 Craving (didn't take) ]   [ Today's Summary ]
```

### Logging a Dose
- Tap → select unit (grams or capsules, remembered from last time)
- Enter amount (large numpad, fast)
- Time auto-fills to *now*, but is editable
- Optional: mood tag (optional, 1 tap — 😣 Rough / 😐 Okay / 🙂 Good)
- Takes < 10 seconds

### Logging a Craving (the secret weapon)
- Tap → confirms a craving was felt but resisted
- Optional intensity (1–5)
- This is *separate* from dose logs and gets its own insight track
- Over time the user sees: *"You had 12 cravings this week and acted on 5. Two weeks ago it was 14 cravings, 11 acted on."*

---

## Key Screens

### 1. Today
- Doses taken today vs. daily target
- Running total (grams or capsules)
- Time since last dose
- Craving log button

### 2. Progress
- Weekly bar chart of total daily consumption — the downward trend is the reward
- "Dose delay" chart: average time of first dose, trending later = good
- Craving resistance rate (cravings logged vs. doses taken ratio)
- No dramatic streak counter — instead: *"Your lightest week yet was last week: 8.2g/day avg"*

### 3. Insights / Nudges
Delivered as gentle cards, not push notifications (or opt-in notifications). Examples:
- *"You tend to dose most around 2pm. What's happening then?"*
- *"You've gone 4 hours longer before your first dose this week vs. last. That's real."*
- *"Withdrawal symptoms typically peak at 24–48hrs. You're past the hardest window."*

### 4. Milestones (reframed from streaks)
Not "X day streak" but *achievements that can't be lost:*
- 🥇 *"First day under 10g"*
- 🥇 *"First time waiting until noon for first dose"*
- 🥇 *"Lowest weekly total ever: 7.4g"*

These are permanent — a bad day doesn't erase them.

---

## Notable Design Decisions

| Decision | Rationale |
|---|---|
| **No punishing streak counter** | Shame is the #1 relapse driver. Milestones that can't be lost keep motivation without the cliff edge. |
| **Craving log is a first-class feature** | Separating "urge" from "use" is core to addiction science (ACT/CBT frameworks). It builds agency. |
| **Baseline week before goals** | Setting goals without data leads to unrealistic targets and early abandonment. |
| **Dual unit support (g + capsules)** | Forcing a single unit creates friction at the worst moment — when someone just wants to log quickly. |
| **Mood tags are optional, one-tap** | Correlating mood with usage over time is valuable insight, but making it mandatory kills logging compliance. |
| **No social, no sharing, no accounts** | Privacy is the whole point. Local storage only. No login. Less friction, more trust. |

---

## Phase 2 Ideas

- **Withdrawal symptom tracker** (sleep quality, anxiety, physical discomfort) to normalize and contextualize rough days
- **"Why am I taking it?" journal prompts** — time of day, trigger identification
- **Export to PDF** for a doctor/therapist visit
- **Customizable taper schedules** with reminders (*"your target today is ≤ 8g"*)

---

## The One-Line Pitch

> *Taper is a private, science-aligned companion for reducing kratom gradually — turning raw dose logs into visible momentum, without the shame of a broken streak.*
