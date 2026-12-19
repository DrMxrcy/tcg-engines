---
id: 111
title: Lorcana: win-game does not stop resolution, and the bot reads face-down inkwell identities for the Hades reveal choice
type: bug
version: 0.3.0
status: done
created: 2026-12-19
foundIn: 30
---

# 🐛 Plan 111: Lorcana: win-game does not stop resolution, and the bot reads face-down inkwell identities for the Hades reveal choice
> Type: bug · Target: v0.3.0

## 🔍 Symptom & Reproduction
- **Observed:** Fable adversarial review of v0.2.0: nothing under runtime-moves checks gameEnded after win-game except pass-turn.ts:564, so later sequence steps or drained bag items still mutate state (Hades unaffected, last step). resolve.ts:320-334 reads definitions of hidden inkwell cards, ignoring informationPolicy. Distinct-name count uses raw definition.name, not getCardNameVariants (CR 5.2.6.1), duplicated in condition-evaluator.ts and resolve-policy-inventory.ts. Public reveal log carries no card ids (move-log-factory.ts:289-391).
- **Expected:** Once win-game ends the game, no further sequence step or bag item mutates state in that move; the Hades bot policy uses only information the bot may see (or is documented as an oracle under informationPolicy); distinct names use the engine name helper.
- **Repro steps:** Test: a sequence win-game then gain-lore leaves lore unchanged after the win; bot test: a hidden inkwell card is not read when informationPolicy forbids it.

## 🩺 Root Cause
- **Culprit:** runtime-moves resolution has no gameEnded check after win-game (only pass-turn.ts:564, win-game-effect.ts:30); resolve.ts:320-334 reads hidden inkwell definitions; condition-evaluator.ts:275-287 and resolve-policy-inventory.ts:37-45 use raw definition.name.
- **Why:** FEAT-30 put win-game last in Hades so the gap never showed.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 repro gone; Sonnet verifier CONFIRMED
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 new tests fail with the fix reverted, pass with it (shown on fivem)
- **Fails if:** Hades card tests, concede/lore win paths, or bot behaviour for non-Hades choices change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fix reverted: 4 fail (later gain-lore after win, Titan name variants x2, fair bot cannot look at face-down inkwell CR 7.5.4) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: cad847027 (stack 48b65c845): resolveActionEffect returns when gameEnded; fair bot reads only face-up inkwell; countCardsWithDifferentNames (exact, verifier 3000 random cases vs brute force 0 mismatches) used by condition-evaluator + resolve-policy-inventory; 178 pass (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: stack 55745eac3 (683335320 + e2ec101e7, 48b65c845, 55745eac3): check-types 3 pkgs 0; engine 1577 pass 1 fail, cards 11029 pass 7 fail, 0 new; fuzz 60/60 GATE PASS; Sonnet verifier CONFIRMED all three (suites rerun 1577/1, 10923/0 vs base) (2026-12-19)
