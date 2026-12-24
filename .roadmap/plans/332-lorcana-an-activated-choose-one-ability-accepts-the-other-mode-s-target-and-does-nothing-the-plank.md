---
id: 332
title: Lorcana: an activated "choose one" ability accepts the other mode's target and does nothing (The Plank)
type: bug
version: 0.8.4
status: done
created: 2026-12-24
foundIn: 326
---

# 🐛 Plan 332: Lorcana: an activated "choose one" ability accepts the other mode's target and does nothing (The Plank)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the second v0.8.4 release review. The Plank with "banish a Hero" and a Villain as target is accepted: the item is banished, the ink is paid and nothing happens. The bot offers both cards as targets for each mode, so with a Hero and a Villain in play its move does nothing.
- **Expected:** A target belongs to the chosen mode. A target of the other mode is refused, and a target without a mode is refused, because the mode is chosen first (CR 1.7.7).
- **Repro steps:** Activate The Plank with the Hero mode and an opposing Villain as the target, or with a target and no mode.

## 🩺 Root Cause
- **Culprit:** `activate-ability.ts` checked targets against the whole ability when the effect type was `choice`; the bot planner built one target list for all modes.
- **Why:** The mode lookup only knew the effect type `or`.

## ✅ Acceptance
- **Passes when:** The Plank refuses the other mode's target and a target without a mode; every other choose-one ability in the catalog can still be used
  > accepted: 2026-12-24 The Plank test covers the other mode's target and a target without a mode; the reviewer used all five choose-one abilities (Maui's Fish Hook, The Plank, MegaBot, Hidden Trap, Rivera Family Photo) with and without a mode
- **Passes when:** the new cases in `133-the-plank.test.ts` fail on the old code and pass on the fix, and the bot offers each mode only its own targets
  > accepted: 2026-12-24 with the source of 4af072e49 these fail, on b7061a092 they pass: The Plank takes only a target of the chosen mode; reviewer: bot candidates always carry a mode and none failed
- **Fails if:** a legal mode or target is no longer accepted

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: with the source of 4af072e49 these fail, on b7061a092 they pass: The Plank (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: fbb5940b5 and 063e7c8ef: activate-ability.ts, planner.ts (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1920 pass 0 fail, cards 12248 pass 0 fail, adapter 54 pass 0 fail, types/lint/format clean on b7061a092 (fivem) (2026-12-24)
