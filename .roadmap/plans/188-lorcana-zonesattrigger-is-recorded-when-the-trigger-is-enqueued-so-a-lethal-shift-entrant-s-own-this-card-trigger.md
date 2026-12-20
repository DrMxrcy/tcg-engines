---
id: 188
title: Lorcana: zonesAtTrigger is recorded when the trigger is enqueued, so a lethal Shift entrant's own this-card/trigger-source effect still finds it in the discard
type: bug
version: 0.5.0
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
