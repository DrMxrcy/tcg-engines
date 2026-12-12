---
id: 87
title: Lorcana: a card put into the inkwell from play by an effect is not counted as inked this turn (Chicha - Dedicated Mother and "second card inked" checks)
type: bug
version: 0.1.2
status: done
created: 2026-12-11
---

# 🐛 Plan 87: Lorcana: a card put into the inkwell from play by an effect is not counted as inked this turn (Chicha - Dedicated Mother and "second card inked" checks)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** put-into-inkwell-effect.ts isFromPlay branch emits the ink event but never calls recordCardPutIntoInkwellThisTurn, so cards-inked stays 1. Printed (Chicha P2 challenge, ONE ON THE WAY): "if it's the second card you've put into your inkwell this turn, you may draw a card". Probe: chore-37-probes/slice-6/p6-ink-move-misc.test.ts (second card put into the inkwell FROM PLAY by an effect): expected hand +1, received 0; from-discard control draws. Affects every effect that inks a card from play (Let It Go, Hide Away, ...).
- **Expected:** Every card put into your inkwell this turn counts (CR 7.5.2, 7.5.6); the once-per-turn ink action is not used up (CR 4.2.3.2).
- **Repro steps:** CHORE-37 probe (Chicha second card put into the inkwell from play); 005/characters/146-chicha-dedicated-mother.test.ts, 008/characters/167-ratigan-greedy-genius.test.ts, engine put-into-inkwell.test.ts.

## 🩺 Root Cause
- **Culprit:** lorcana-engine put-into-inkwell-effect.ts (from-play branch) and rules/condition-evaluator.ts cards-inked.
- **Why:** The from-play branch fired the ink event without recording the card in the turn list, and the cards-inked count was not split by player.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-87 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-87: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (68b83884f)
- **Fails if:** the ink action becomes unavailable after effect inking, a card is counted twice, or a card put into an opponent's inkwell counts for you

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review2: engine "Expected to contain t000005 Received []", Chicha zone counts and Ratigan "Expected play Received discard" fail on 6de59de1 (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-inked-from-play-counts 29cf025a1: engine 84 pass / 0 fail; cards 44 pass / 1 fail (Raya - Guidance Seeker probe case, fixed by BUG-66); tsc 0/0; vp fmt clean; verifier (sonnet) PARTIAL: correct; suites hp review2 6de59de1+29cf025a1: engine 1372/2, cards 10542/36 vs 1371/2, 10537/36: 0 new failures (2026-12-12)
- [x] Step 3: Verify suite is green
  > evidence: cherry-picked as 68b83884f; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed Chicha - Dedicated Mother 005-146: "During your turn, when you put a card into your inkwell, if it's the second card you've put into your inkwell this turn, you may draw a card." Ratigan - Greedy Genius 008-167: "if you didn't put any cards into your inkwell this turn". CR 4.2.3.2 (effect inking does not use the ink action), 7.5.2, 7.5.6. Cause: put-into-inkwell-effect.ts from-play branch never recorded the card in the turn list; cards-inked also counted cards put into any player's inkwell. Fix (engine, narrow): record the card on the from-play path when the move happened (recorder dedups, record precedes the ink event); cards-inked counts only cards owned by the controller (cards always go to their owner's inkwell). Readers of the count: only Chicha (005-146, P2) and Ratigan. Shifted stacks count only the top card (one ink event; no rule found either way). Verifier (sonnet) PARTIAL: correct by static review, no double counting, ordinal right for Chicha.
