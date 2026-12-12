---
id: 81
title: Lorcana: printed "you may" effects that run without asking (Anna - Trusting Sister, Mickey Mouse - Musketeer Captain, Bruno Madrigal - Out of the Shadows's granted return)
type: bug
version: 0.1.2
status: done
created: 2026-12-10
---

# 🐛 Plan 81: Lorcana: printed "you may" effects that run without asking (Anna - Trusting Sister, Mickey Mouse - Musketeer Captain, Bruno Madrigal - Out of the Shadows's granted return)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Anna - Trusting Sister, Mickey Mouse - Musketeer Captain and the return granted by Bruno Madrigal - Out of the Shadows run without asking, although each prints "you may".
- **Expected:** CR 6.1.4: the player is asked; accepting does the effect, declining does nothing.
- **Repro steps:** Audit `repro/extra/x10-card-lint.test.ts` X10-3, X10-4, X10-5; card tests of 008-157, CC1-005, 004-016, 004-038.

## 🩺 Root Cause
- **Culprit:** Card data 008/characters/157-anna-trusting-sister.ts, cc1-005 promo, 004/characters/016-mickey-mouse-musketeer-captain.ts, 004/characters/038-bruno-madrigal-out-of-the-shadows.ts.
- **Why:** Anna and Mickey had no optional wrapper; Bruno granted the string "return-to-hand-when-banished", which banish-lethal-challenge.ts applies as a mandatory move.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-81 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-81: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (b9a768136)
- **Fails if:** Forest Duel, Magical Aid, Fairy Godmother - Mystic Armorer or Mother Gothel - Knows What's Best (mandatory returns) start asking, or the effects stop working when accepted

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review3: repro X10 5 pass / 4 fail on 6de59de1 (X10-3/4/5 run without asking); card tests 4 pass / 12 fail (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-printed-may-effects-ask 946b0e72b: 16 pass / 0 fail; X10-3/X10-4 pass (X10-5 assertions encode the old behaviour, see ruling); tsc 0/0; vp fmt clean; verifier (sonnet) CONFIRMED (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review 6de59de1+946b0e72b: engine 1371 pass / 2 fail, cards 10546 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** CR 6.1.4: "may" makes an effect optional. Three models run it with no choice: Anna - Trusting Sister (008/005, 008/157) puts the top card of the deck into the inkwell automatically; Mickey Mouse - Musketeer Captain (004/016) draws automatically after Shift; the ability Bruno Madrigal - Out of the Shadows (004/038) grants ("you may return this card to your hand") is applied by banish-lethal-challenge.ts whenever the grant is present. A lint of all 3,374 cards found only these three triggered abilities with "you may" text and no optional in the model; repeat the lint after the fix.
- **Out of scope:** searches and look-at effects whose "may" is modelled as min 0 (correct).
- **Found by:** the 2026-12-10 card text-vs-model lint, evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 008/005, 008/157, 004/016, 004/038; engine `banish-lethal-challenge.ts` return-to-hand-when-banished path
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/extra/x10-card-lint.test.ts` (X10-3, X10-4, X10-5)
- **Downstream impact:** the app's prompts for these cards.

## ✅ Acceptance
- **Passes when:** each of the three offers a decline, and declining leaves deck, inkwell, hand and zones unchanged
- **Passes when:** accepting keeps today's result
- **Passes when:** the repro fails before and passes after, on `fix/lorcana-may-effects-optional` cut from upstream main; full suites and check-types on hp show no new failure against the stack baseline

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run x10 on the current stack -> target: hp run
  > evidence: executor on hp review3: repro X10 5 pass / 4 fail on 6de59de1 (X10-3/4/5 run without asking); card tests 4 pass / 12 fail (2026-12-12)
- [x] Step 2: Wrap the three effects in optional; make the Bruno grant ask -> target: card and engine files
  > evidence: ruling 2026-12-12: missing optional wrappers and a mandatory string grant; lint census of 79 abilities (2026-12-12)
- [x] Step 3: Re-run the "you may" lint over all cards -> target: ruling with the result
  > evidence: fix/lorcana-printed-may-effects-ask 946b0e72b: 16 pass / 0 fail; X10-3/X10-4 pass (X10-5 assertions encode the old behaviour, see ruling); tsc 0/0; vp fmt clean; verifier (sonnet) CONFIRMED (2026-12-12)
- [x] Step 4: Full suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review 6de59de1+946b0e72b: engine 1371 pass / 2 fail, cards 10546 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as b9a768136; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** CHORE-37 probe (2026-12-11, stack a95906d9b) confirms Mickey Mouse - Musketeer Captain MUSKETEERS UNITED draws without asking (no optional wrapper; printed "you may draw a card for each character with Bodyguard"): bag 0 and 3 cards drawn immediately after a Shift play. Amount is correct. Probe: chore-37-probes/slice-1/triggers-a.test.ts ([may] test).
- **Ruling (2026-12-12, agent):** CR 6.1.4: "may" makes an effect optional. Cause: Anna - Trusting Sister 008-157/CC1-005 put-into-inkwell and Mickey Mouse - Musketeer Captain 004-016 draw had no optional wrapper; Bruno Madrigal - Out of the Shadows 004-038 granted the string "return-to-hand-when-banished", which banish-lethal-challenge.ts:89 applies as a mandatory move (correct for Forest Duel, Magical Aid, Fairy Godmother - Mystic Armorer and Mother Gothel - Knows What's Best, whose text has no "may"). Fix: card data only; Anna and Mickey wrap just the "may" part in optional (conditions stay outside); Bruno grants a full triggered ability (id may-return-to-hand-when-banished, in-challenge, optional return, this-turn) shaped like Marshmallow - Persistent Guardian DURABLE and granted like Medallion Weights. Census: a lint of 79 "may" abilities without an optional shape found only these four printings with this cause; the rest are permissions, cost changes, activated abilities, reminder text or choices modelled another way. Note for the app: a character Bruno chose no longer carries the "return-to-hand-when-banished" grant key. Audit repro X10-5 asserts the old key and the old mandatory return; it needs updating on ink/audit-suite. Verifier (sonnet) CONFIRMED.
