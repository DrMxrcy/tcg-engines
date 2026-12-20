---
id: 143
title: Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 143: Lorcana: Spanish text of Scar - Heartless Hunter and Kanga - Nurturing Mother still has the old wording; five Alert cards keep missingTests: true
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** v0.3.0 cards review: BUG-134 updated en only; es i18n for 006/021 Kanga ("elige un personaje tuyo...", no "otro") and 006/127 Scar ("DIENTES DESNUDOS", old text) contradict the official text (de/fr/it already correct). BUG-133 left missingTests: true on set10-142, set11-142, set11-180, set12-143, set12-178 though tests now exist. Also: data/inputs/lorcast-input.json and src/data/canonical-cards.json still carry the old Scar/Kanga text, so a card regeneration could revert BUG-132/134.
- **Expected:** Scar - Heartless Hunter and Kanga - Nurturing Mother Spanish text match the official wording ("otro"); the five Alert cards drop missingTests; generator inputs no longer carry the old Scar/Kanga text (or the generator preserves hand fixes).
- **Repro steps:** Read es i18n for 006/021 and 006/127; missingTests on set10-142, set11-142, set11-180, set12-143, set12-178; grep lorcast-input.json for BARED TEETH.

## 🩺 Root Cause
- **Culprit:** i18n es files, the five card files, data/inputs/lorcast-input.json, src/data/canonical-cards.json.
- **Why:** BUG-133/134 changed en and abilities only.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Scar 127 + promo p2-014 Spanish title DIENTES Y AMBICIONES and text, Kanga "elige otro personaje tuyo", Alert missingTests removed, input data/canonical/CSV English updated. Spanish wording written from the English (no official Spanish source)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 8 fails before (DIENTES DESNUDOS title, Kanga without "otro", 5 Alert missingTests flags); pass after on fivem
- **Fails if:** card behaviour changes.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 8 fails before (DIENTES DESNUDOS title, Kanga without "otro", 5 Alert missingTests flags); ink/app 603293d04 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: Scar 127 + promo p2-014 Spanish title DIENTES Y AMBICIONES and text, Kanga "elige otro personaje tuyo", Alert missingTests removed, input data/canonical/CSV English updated. Spanish wording written from the English (no official Spanish source); ink/app 603293d04 (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 603293d04 (135+138+140+143 together): engine 1676 pass / 1 fail (baseline); cards 11563 pass / 7 fail (generate-legacy-card-map x7, baseline); lorcana-cards check-types 0 errors. Parallel executor lane in its own worktree; parent spot review of the diff (self-review, no independent verifier) (2026-12-20)
