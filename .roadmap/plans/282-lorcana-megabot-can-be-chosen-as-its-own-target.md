---
id: 282
title: Lorcana: MegaBot can be chosen as its own target
type: bug
version: 0.8.4
status: done
created: 2026-12-24
---

# 🐛 Plan 282: Lorcana: MegaBot can be chosen as its own target
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (rules interactions), reproduced on fivem at ink/app 890e74980. LOW. activate with choiceIndex 0 and MegaBot as target: validate accepts it, execute fails with EXECUTION_ERROR and the state is unchanged. The bot also produces such pairs. activate-ability.ts:1165 checks targets while MegaBot is still in play, but the banish is paid first (CR 4.4.3.4, 4.4.4).
- **Expected:** MegaBot is banished as the cost before a target is chosen (CR 4.4.3), so it is never a target. Only the targets of the chosen mode are legal.
- **Repro steps:** Activate DESTROY! with choiceIndex 0 and MegaBot as target, or list the bot's moves with an item in play.

## 🩺 Root Cause
- **Culprit:** activate-ability.ts, automation/planner.ts and getActivateAbilityEffectTargetLayout
- **Why:** Targets were checked while MegaBot was still in play, and against both modes of "Choose one" together, so the bot proposed one card from each mode at once.

## ✅ Acceptance
- **Passes when:** MegaBot is refused as its own target and never offered, and the bot proposes one move for each mode with that mode's target
  > accepted: 2026-12-24 bun test megabot: 5 pass at 266acd8db
- **Passes when:** the new MegaBot test fails on the old code and passes on the fix
  > accepted: 2026-12-24 old code: the self-target was not refused with INVALID_ACTION_TARGET; passes with the fix
- **Fails if:** the bot loses a legal move of a choose-one ability

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: test in 098-megabot (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app 266acd8db (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: engine 1910/0, cards 12135/0, server adapter 54/0, types 0 on fivem at 266acd8db (2026-12-24)
