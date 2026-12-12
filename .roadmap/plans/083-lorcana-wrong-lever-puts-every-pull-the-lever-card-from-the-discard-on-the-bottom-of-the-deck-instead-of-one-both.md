---
id: 83
title: Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
type: bug
version: 0.1.2
status: done
created: 2026-12-11
---

# 🐛 Plan 83: Lorcana: Wrong Lever! puts every Pull the Lever! card from the discard on the bottom of the deck instead of one (both printings)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Mode 2 uses put-on-bottom count "all": with two Pull the Lever! in the discard both go to the deck. Printed: "Put a Pull the Lever! card from your discard pile on the bottom of your deck to put chosen character on the bottom of their owner's deck." Probe: chore-37-probes/slice-2/c.test.ts (Wrong Lever! > probe: printed 'a Pull the Lever! card'): expected deck 4, received 5.
- **Expected:** Exactly one Pull the Lever! moves to the bottom of the deck; with none in the discard the character does not move.
- **Repro steps:** CHORE-37 probe slice-2/c.test.ts; 008/actions/116-wrong-lever.test.ts, 216-wrong-lever-enchanted.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 008/actions/116-wrong-lever.ts, 216-wrong-lever-enchanted.ts, and lorcana-engine targeting/runtime/target-resolver.ts selectTargets.
- **Why:** The card data asked for count "all", and selectTargets ignored any finite count when the selector was "all".

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-83 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-83: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (a650442ae)
- **Fails if:** mode 2 stops being playable with an empty discard, the character moves when no Pull the Lever! was put on the bottom, or any other selector-all effect changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review4: probe "Expected length: 4 / Received length: 5" and new tests "Expected length: 2 / Received length: 3" on 6de59de1; engine unit test fails on the old resolver (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-wrong-lever-one-card ece8ab444: 14 pass / 0 fail; engine targeting + action-effects 278 pass / 0 fail; tsc 0/0; vp fmt clean; verifier (sonnet) PARTIAL: engine change correct, census holds (2026-12-12)
- [x] Step 3: Verify suite is green
  > evidence: cherry-picked as a650442ae; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed Wrong Lever! 008-116/216 mode 2. CR 6.1.5.1 ("[A] to [B]"): [A] must happen for [B]. Cause: card data count "all" and selectTargets (target-resolver.ts) ignored a finite count for selector "all"/"each". Fix: card data count { upTo: 1 } (keeps an empty discard legal; the if-you-do check then skips the character move) plus selectTargets caps an automatic all/each selection at a finite count (count "all" or none still means every card). Rejected: selector "chosen" (forces a pick with one copy, breaks the empty-discard upstream test) and count 1. Census (verifier re-checked 510 selector all/each literals): only the two Wrong Lever! printings have a finite count without a reference; reference-based ones return before the cap; engine-built all-selectors use count "all" or none. Verifier (sonnet) PARTIAL: engine change correct, no other card changes; empty-discard case is covered only by the existing 116 test.
