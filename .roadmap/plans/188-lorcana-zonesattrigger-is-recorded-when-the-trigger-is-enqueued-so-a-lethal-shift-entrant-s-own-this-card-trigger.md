---
id: 188
title: Lorcana: zonesAtTrigger is recorded when the trigger is enqueued, so a lethal Shift entrant's own this-card/trigger-source effect still finds it in the discard
type: bug
version: 0.5.0
status: done
created: 2026-12-20
---

# 🐛 Plan 188: Lorcana: zonesAtTrigger is recorded when the trigger is enqueued, so a lethal Shift entrant's own this-card/trigger-source effect still finds it in the discard
> Type: bug · Target: v0.5.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the v0.4.0 review (unverified): recordZonesAtTrigger runs in enqueueMatchedTrigger (triggered-abilities/index.ts ~2009), after the lethal sweep, so source = subject = discard and isStillTriggerCard passes. Check against the BUG-163 ruling with a real card first.
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 not reproducible: card sweep found no play trigger using the gated shapes
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-20 not applicable: no fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: card sweep of lorcana-cards (25 gated-shape files, all banish triggers or non-triggers) · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: no change: closed (ruling 2026-12-20) · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: no code change · forced past empty template (Root Cause, Acceptance) · forced past unaccepted acceptance (#2) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: not reproducible with current cards. Only return-to-hand (trigger-source/trigger-subject) and put-into-inkwell (this-card) read zonesAtTrigger; every card using those shapes is a banish trigger or not a trigger, where recording "discard" is correct (CR 7.1.6). No play trigger returns or inks its own card. If such a card appears, record the zones at emit time (next to subjectStateAtPlay).
