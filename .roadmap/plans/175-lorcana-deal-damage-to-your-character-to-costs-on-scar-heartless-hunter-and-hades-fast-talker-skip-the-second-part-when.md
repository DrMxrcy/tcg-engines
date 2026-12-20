---
id: 175
title: Lorcana: "deal damage to your character to ..." costs on Scar - Heartless Hunter and Hades - Fast Talker skip the second part when Resist prevents the first damage
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 175: Lorcana: "deal damage to your character to ..." costs on Scar - Heartless Hunter and Hades - Fast Talker skip the second part when Resist prevents the first damage
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in BUG-171 lane: the cards use conditional if-you-do after the first deal-damage; deal-damage counts as done only when damage was dealt (deal-damage-effect.ts:275). A "to" cost is paid even when Resist reduces it (Azurite Sea set notes, Teeth and Ambitions FAQ 2; CR 6.1.5.1). Cards: 006/127, 006/p2-014, 007/052. Same fix shape as plan 171.
- **Expected:** Scar - Heartless Hunter (006/127, promo p2-014) and Hades - Fast Talker still do the second part when Resist reduces the "to" damage to 0 (CR 6.1.5.1: "[A] to [B]" makes A a cost; Teeth and Ambitions FAQ 2).
- **Repro steps:** Your chosen character has Resist; use Scar's or Hades' ability.

## 🩺 Root Cause
- **Culprit:** card data: if-you-do gate after the first deal-damage
- **Why:** deal-damage counts as done only when damage is dealt; a cost is paid regardless

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 Resist reduces the cost damage to 0 and the second part still happens (3 cards)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 13 pass 3 fail, after 16 pass
- **Fails if:** the ability fires with no character of yours to take the damage

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 3 Resist tests before: 13 pass 3 fail (Hades: Expected "discard" Received "play"); ink/app 5637e8ae9 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: card data: has-character-count guard (controller you, count >= 1; Hades excludeSelf) wrapping the sequence, no if-you-do; same shape as BUG-171; lane executor; parent self-review (card data only) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app b5a63f6d8 (batch: 175,168,164): engine 1678 pass / 1 fail (baseline); cards 11591 pass / 7 fail (generate-legacy-card-map, baseline); check-types engine/cards 0 errors (2026-12-20)
