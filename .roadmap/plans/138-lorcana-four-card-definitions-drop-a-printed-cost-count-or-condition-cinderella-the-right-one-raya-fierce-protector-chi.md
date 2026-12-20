---
id: 138
title: Lorcana: four card definitions drop a printed cost, count or condition (Cinderella - The Right One, Raya - Fierce Protector, Chi-Fu - Imperial Advisor, Brom Bones - Burly Bully)
type: bug
version: 0.4.0
status: planned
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** other printings of these characters change.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
