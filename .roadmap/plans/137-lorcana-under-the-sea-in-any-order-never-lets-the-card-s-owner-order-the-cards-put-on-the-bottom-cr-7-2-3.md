---
id: 137
title: Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)
type: bug
version: 0.4.0
status: planned
created: 2026-12-19
foundIn: 126
---

# 🐛 Plan 137: Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** CHORE-126 probe C126-B: P1 plays Under the Sea; P2's two characters with 2 {S} or less go to the deck bottom with 0 pending ordering choices. composed-effect-resolver.ts:1285-1287 skips the ordering prompt for "all" targets; card data 009/actions/097-under-the-sea.ts:55 says orderBy "controller" (CR 7.2.3 example: the owner orders). Low impact.
- **Expected:** Under the Sea lets the owner of the cards choose their order on the bottom of the deck (CR 7.2.3 example).
- **Repro steps:** P1 plays Under the Sea; P2 has two characters with 2 {S} or less: they go to the bottom with no ordering prompt.

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/runtime-moves/resolution/action-effects/composed-effect-resolver.ts:1285-1287 skips ordering for "all" targets; lorcana-cards/src/cards/009/actions/097-under-the-sea.ts:55 orderBy "controller".
- **Why:** ordering prompt only for chosen targets; wrong chooser in data.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** other bottom-of-deck effects change order.

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
