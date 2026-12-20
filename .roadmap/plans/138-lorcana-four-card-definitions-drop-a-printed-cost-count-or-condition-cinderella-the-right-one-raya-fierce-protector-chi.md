---
id: 138
title: Lorcana: four card definitions drop a printed cost, count or condition (Cinderella - The Right One, Raya - Fierce Protector, Chi-Fu - Imperial Advisor, Brom Bones - Burly Bully)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
---

# 🐛 Plan 138: Lorcana: four card definitions drop a printed cost, count or condition (Cinderella - The Right One, Raya - Fierce Protector, Chi-Fu - Imperial Advisor, Brom Bones - Burly Bully)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found by CHORE-75 card-test batch B on ink/app ea0f368fc; failing tests in .roadmap/notes/chore-75-findings-b/. (1) Cinderella - The Right One 007/015: "put an item card named The Glass Slipper from your discard on the bottom of your deck to gain 3 lore" is optional gain-lore 3 with no cost: no Slipper still gains 3; targeting the Slipper is rejected. (2) Raya - Fierce Protector 004/121: "1 lore for each other damaged character you have" is a flat gain 1 (2 damaged: expected 2 got 1; none: expected 0 got 1). (3) Chi-Fu - Imperial Advisor 004/177: "While this character has no damage, +2 {L}" has no condition (damaged: lore 3, expected 1). (4) Brom Bones - Burly Bully 010/127: challenge trigger lacks the "2 {S} or less" defender filter (3 {S} defender still makes each opponent lose 1).
- **Expected:** Cinderella - The Right One needs a Glass Slipper from discard to gain 3 lore; Raya - Fierce Protector gains 1 per other damaged character; Chi-Fu - Imperial Advisor gets +2 lore only while undamaged; Brom Bones - Burly Bully triggers only against 2 {S} or less.
- **Repro steps:** Failing tests in .roadmap/notes/chore-75-findings-b/.

## 🩺 Root Cause
- **Culprit:** lorcana-cards/src/cards/007/characters/015, 004/characters/121, 004/characters/177, 010/characters/127.
- **Why:** definitions dropped a printed cost, count or condition.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Cinderella put-on-bottom Glass Slipper then 3 lore per card; Raya lore per other damaged character; Chi-Fu +2 lore only while undamaged; Brom Bones only vs defender with 2 {S} or less; 11/11 pass
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 Cinderella 2 fail (Expected 0, Received 3), Raya 3 fail, Chi-Fu 2 fail, Brom Bones 1 fail on the old definitions; pass after on fivem
- **Fails if:** other printings of these characters change.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Cinderella 2 fail (Expected 0, Received 3), Raya 3 fail, Chi-Fu 2 fail, Brom Bones 1 fail on the old definitions; ink/app 157292aed (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: Cinderella put-on-bottom Glass Slipper then 3 lore per card; Raya lore per other damaged character; Chi-Fu +2 lore only while undamaged; Brom Bones only vs defender with 2 {S} or less; 11/11 pass; ink/app 157292aed (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 603293d04 (135+138+140+143 together): engine 1676 pass / 1 fail (baseline); cards 11563 pass / 7 fail (generate-legacy-card-map x7, baseline); lorcana-cards check-types 0 errors. Parallel executor lane in its own worktree; parent spot review of the diff (self-review, no independent verifier) (2026-12-20)
