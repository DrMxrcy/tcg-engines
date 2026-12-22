---
id: 206
title: Coconut Stitch - Rock Star: the +1 {L} always goes to the character just played, the player is never asked to choose
type: bug
version: 0.6.0
status: done
created: 2026-12-22
foundIn: 157
---

# 🐛 Plan 206: Coconut Stitch - Rock Star: the +1 {L} always goes to the character just played, the player is never asked to choose
> Type: bug · Target: v0.6.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.6.0 release review: with two eligible cards in hand, activate Stitch and pick Lilo; no second prompt, Lilo gets +1 {L}. The text says chosen character. The existing test has one card in hand, which is picked automatically.
- **Expected:** After the free play of a Lilo or Stitch, the player chooses any character for +1 {L}.
- **Repro steps:** Coconut Stitch, two characters with cost 2 or less in hand (one named Lilo), a character in play; use the Coconut, pick Lilo.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/cards/coconut/004-stitch-rock-star.ts
- **Why:** The string target CHOSEN_CHARACTER reuses the card chosen by the earlier play step.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-22 9de929659: target object instead of the string; coconut tests 118/118
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-22 004-stitch-rock-star.test.ts, two-card case: on the old code no second prompt (fail); passes after the fix
- **Fails if:** another Coconut or the one-card case changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 004-stitch-rock-star.test.ts, two-card case: on the old code no second prompt (fail) (2026-12-22)
- [x] Step 2: Apply the fix
  > evidence: 9de929659: target object instead of the string; coconut tests 118/118 (2026-12-22)
- [x] Step 3: Verify suite is green
  > evidence: fivem, ink/app 161274836: engine 1864 pass / 1 fail (match admission, baseline), cards 11939 pass / 7 fail (generate-legacy-card-map, baseline), adapter 52/52, check-types clean for types, engine, cards and no error in adapter sources; 2-player fuzz 200/200 identical to 28060f67d; bot games with a winner: Coconut 4 seats 200/200, 3 seats 100/100, Pod 4 seats 200/200 (2026-12-22)
