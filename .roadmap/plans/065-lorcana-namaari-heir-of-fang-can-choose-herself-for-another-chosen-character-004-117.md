---
id: 65
title: Lorcana: Namaari - Heir of Fang can choose herself for "another chosen character" (004-117)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 65: Lorcana: Namaari - Heir of Fang can choose herself for "another chosen character" (004-117)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Namaari - Heir of Fang can choose herself for "deal the same amount of damage to another chosen character".
- **Expected:** "Another chosen character" excludes Namaari (CR 6.1.6); the challenged character stays a legal choice.
- **Repro steps:** Audit repro K14 and X10-1; 004/characters/117-namaari-heir-of-fang.test.ts, 010/characters/088-shere-khan-fearsome-tiger.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 004/characters/117-namaari-heir-of-fang.ts (and 010/characters/088-shere-khan-fearsome-tiger.ts).
- **Why:** Namaari used excludeChallenger, a typed key the engine never reads; Shere Khan had no exclusion.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-65 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-65: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (943f58467)
- **Fails if:** the challenged character stops being a legal choice, or a card other than Namaari and Shere Khan changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review3: repro K14 "Received: [t000004 (Namaari), ...]" and X10-1 fail on 6de59de1; new tests 7 pass / 2 fail (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-namaari-heir-another-chosen 4110ae9fd: 9 pass / 0 fail; K14 + X10-1 pass; tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review 6de59de1+4110ae9fd: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** The target uses excludeChallenger, a key the engine never reads. Use the supported exclude-self filter. Also check the other unread keys found: Beast - Selfless Protector redirectTo, Fantastical and Magical counter.thisTurn.
- **Also covers:** Shere Khan - Fearsome Tiger (010/088) ON THE HUNT "put 1 damage counter on another chosen character" lets Shere Khan choose himself (target has no exclude-self; repro `.roadmap/notes/audit-2026-12-09/repro/extra/x10-card-lint.test.ts` X10-1). A 2026-12-10 lint of "another chosen" text found no other model without an exclusion (Twin Fire uses requireDifferentTargets; Mickey Mouse - Bob Cratchit is already banished when it chooses).
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 004/117 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k11k14.test.ts (K14)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Namaari is not among the candidates
- **Passes when:** unread-key check of Beast and Fantastical and Magical recorded
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-namaari-heir-another-chosen` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review3: repro K14 "Received: [t000004 (Namaari), ...]" and X10-1 fail on 6de59de1; new tests 7 pass / 2 fail (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: unread excludeChallenger key; census Namaari + Shere Khan (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-namaari-heir-another-chosen`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-namaari-heir-another-chosen 4110ae9fd: 9 pass / 0 fail; K14 + X10-1 pass; tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review 6de59de1+4110ae9fd: engine 1371 pass / 2 fail, cards 10539 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 943f58467; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed: Namaari 004-117 "you may deal the same amount of damage to another chosen character"; Shere Khan - Fearsome Tiger 010-088 "you may put 1 damage counter on another chosen character". CR 6.1.6: "another" excludes the source. Cause: Namaari used excludeChallenger (typed, never read by the engine); Shere Khan had no exclusion. Fix: card data only, excludeSelf (already supported). The unused excludeChallenger key stays in the types so exports keep their shape. Census: no other card uses excludeChallenger; Beast - Selfless Protector and Fantastical and Magical checked and left (engine behaviour already matches their text). Shere Khan's existing "allows declining" test was adjusted (Diablo added) because with Shere Khan alone on the board the optional now has no legal target and correctly does not ask.
