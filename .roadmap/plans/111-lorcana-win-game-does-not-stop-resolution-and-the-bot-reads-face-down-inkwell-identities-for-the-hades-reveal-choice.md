---
id: 111
title: Lorcana: win-game does not stop resolution, and the bot reads face-down inkwell identities for the Hades reveal choice
type: bug
version: 0.3.0
status: planned
created: 2026-12-19
foundIn: 30
---

# 🐛 Plan 111: Lorcana: win-game does not stop resolution, and the bot reads face-down inkwell identities for the Hades reveal choice
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: nothing under runtime-moves checks gameEnded after win-game except pass-turn.ts:564, so later sequence steps or drained bag items still mutate state (Hades unaffected, last step). resolve.ts:320-334 reads definitions of hidden inkwell cards, ignoring informationPolicy. Distinct-name count uses raw definition.name, not getCardNameVariants (CR 5.2.6.1), duplicated in condition-evaluator.ts and resolve-policy-inventory.ts. Public reveal log carries no card ids (move-log-factory.ts:289-391).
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
