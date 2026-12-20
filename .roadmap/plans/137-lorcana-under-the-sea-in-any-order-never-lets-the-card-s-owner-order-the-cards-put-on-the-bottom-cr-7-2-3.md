---
id: 137
title: Lorcana: Under the Sea "in any order" never lets the card's owner order the cards put on the bottom (CR 7.2.3)
type: bug
version: 0.4.0
status: done
created: 2026-12-19
foundIn: 126
bugsFound: 176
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
  > accepted: 2026-12-20 the owner orders the cards; deck bottom matches the chosen order
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-20 before 2 fail, after 41 pass across Under the Sea + other bottom-of-deck cards
- **Fails if:** other bottom-of-deck effects change order.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new a-first/b-first order tests: before Expected length 1 Received 0; ink/app e78a97b75 (2026-12-20)
  > evidence: new a-first/b-first order tests: before Expected length 1 Received 0; ink/app e78a97b75 (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: composed-effect-resolver: "all" targets prompt when orderBy is owner (CR 7.2.3); Under the Sea 004/009 orderBy owner; verifier (sonnet) CONFIRMED (2026-12-20)
  > evidence: composed-effect-resolver: "all" targets prompt when orderBy is owner (CR 7.2.3); Under the Sea 004/009 orderBy owner; parallel executor lane (own worktree + fivem checkout); verifier (sonnet) CONFIRMED (reverting the hunk fails 4 tests; bot resolves P2 prompt) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors. App note: Under the Sea now gives the opponent an ordering prompt. Follow-up BUG-176 (caster can pre-supply the order) filed from the security review. (2026-12-20)
  > evidence: fivem at ink/app 05a599c4b (batch: 169,170,137,161,165,174): engine 1678 pass / 1 fail (baseline); cards 11570 pass / 7 fail (generate-legacy-card-map, baseline); check-types types/engine/cards 0 errors. App note: Under the Sea now gives the opponent an ordering prompt; outcome logs on the resolving move. (2026-12-20)
