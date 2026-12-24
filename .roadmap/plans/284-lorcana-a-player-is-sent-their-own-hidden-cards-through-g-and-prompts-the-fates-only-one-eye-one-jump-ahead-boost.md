---
id: 284
title: Lorcana: a player is sent their own hidden cards through G and prompts (The Fates - Only One Eye, One Jump Ahead, Boost)
type: bug
version: 0.8.4
status: planned
created: 2026-12-24
---

# 🐛 Plan 284: Lorcana: a player is sent their own hidden cards through G and prompts (The Fates - Only One Eye, One Jump Ahead, Boost)
> Type: bug · Target: v0.8.4

## 🔍 Symptom & Reproduction
- **Observed:** Found by the 2026-12-24 bug hunt (hidden information), reproduced on fivem at ink/app 890e74980; paths under lorcana-engine/src. HIGH for clients that read G. While you look at an opponent's top card, their own view holds its id in pendingEffects.selectionContext.revealedCardIds (CR 7.2.2). turnMetadata.cardsPutIntoInkwellThisTurn and cardsUnderThisTurn name facedown cards, so with undo you learn your top card (CR 7.5.4, 8.4.2). Check again on top of plans 260 and 261. The owner also sees their own inkwell: isCardVisibleToRole allows every owned zone except the deck since 261.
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
