---
id: 98
title: Lorcana: getAvailableMoves checks only the first four ready items for the exert-items alternative cost, so a legal play can be hidden
type: bug
version: 0.2.0
status: done
created: 2026-12-18
foundIn: 74
bugsFound: 108
---

# 🐛 Plan 98: Lorcana: getAvailableMoves checks only the first four ready items for the exert-items alternative cost, so a legal play can be hidden
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Version review of v0.1.3 (R5): lorcana-engine-base.ts ~5007-5016 validates readyItemIds.slice(0, 4) only; if those four fail validation but another four would pass, the play is not listed. Sacrifice and put-on-deck-bottom paths iterate every candidate.
- **Expected:** getAvailableMoves lists an exert-4-items play (Scrooge McDuck - Resourceful Miser) whenever any 4 ready items can pay, not only the first 4 in id order.
- **Repro steps:** latent with the real validator — the prefilter already applies the same four target checks as `play-card.ts`, so the first 4 always pass. Reproduced by wrapping `validateMove` so any set containing one item is refused (`lorcana-cards/src/cards/007/characters/154-scrooge-mcduck-resourceful-miser.test.ts`): old code did not list the play.

## 🩺 Root Cause
- **Culprit:** `lorcana-engine-base.ts` (BUG-74 `9e18744a7`) validated `readyItemIds.slice(0, 4)` only.
- **Why:** a single fixed combination was assumed representative. Fix: private `canPayExertItemsCost` tries 4-item combinations in id order, at most 64 validations, exiting at once on a target-independent rejection code; the common case stays one validation. Defensive today (no target-specific rejection exists); the 64-check cap is documented and pinned by a test.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 wrapped validator rejecting the first 4: play listed (Scrooge test); real-validator path unchanged: 1 check per Scrooge copy
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 verifier reverted lorcana-engine-base.ts to 9e18744a7: 'lists the play when first four…' Received false; 'stops after bounded checks' got 1 not 64; pass with the fix (13/13)
- **Fails if:** the common case costs more than one validation, a target-independent rejection keeps searching, or the engine/card suites or fuzz regress against the stack baseline.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Scrooge tests with wrapped validateMove fail on the old code (play not listed) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: bd46c73f3: canPayExertItemsCost, ≤64 checks, early exit on non-EXERT_TARGET_ codes; Scrooge file 13/0 (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: fix/lorcana-exert-items-cost-candidates bd46c73f3 (on BUG-74 9e18744a7): engine 2 fail = upstream, cards 35 unique = upstream, 0 new; fmt+lint clean. Stack ink/app 4a5ab28ed: engine 1559/1, cards 11027/7, 0 new vs d70be4dab; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners. Verifier (sonnet) PARTIAL: fix correct, but latent with the real validator (prefilter = validator target checks); accepted as defensive, documented in the plan. (2026-12-19)
