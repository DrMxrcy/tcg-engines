---
id: 62
title: Lorcana: Kenai - Protective Brother only readies the chosen character if damage was removed (007-030)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 62: Lorcana: Kenai - Protective Brother only readies the chosen character if damage was removed (007-030)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Kenai - Protective Brother readies the chosen character only if damage was removed from it.
- **Expected:** Printed: "you may ready another chosen character of yours and remove all damage from them" — the ready happens whether or not the character was damaged.
- **Repro steps:** Audit `repro/resolver` R2 (undamaged exerted ally stays exerted); 007/characters/030-kenai-protective-brother.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 007/characters/030-kenai-protective-brother.ts.
- **Why:** Modelled as remove-damage with thenReady, and remove-damage-effect.ts only readies when more than 0 damage was removed (right for Goofy - Groundbreaking Chef, wrong for Kenai).

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-62 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-62: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (68c57a968)
- **Fails if:** Goofy - Groundbreaking Chef readies a character it removed no damage from, or Kenai stops removing damage

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review4: new Kenai test 3 pass / 1 fail on 6de59de1 (undamaged ally stays exerted); repro R2 fails (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-kenai-ready-unconditional e8c2b3eee: Kenai 4 pass / 0 fail; repro R2 2 pass; Goofy 6/0; tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review 6de59de1+e8c2b3eee: engine 1371 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** Printed: ready another chosen character of yours and remove all damage. remove-damage thenReady requires heal > 0 (right for Goofy - Groundbreaking Chef, wrong for Kenai). Fix Kenai's model, not the shared flag.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 007/030; `remove-damage-effect.ts:82` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r2-kenai.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** an undamaged exerted character readies
- **Passes when:** Goofy - Groundbreaking Chef unchanged
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-kenai-ready-unconditional` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review4: new Kenai test 3 pass / 1 fail on 6de59de1 (undamaged ally stays exerted); repro R2 fails (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: thenReady conditional on damage removed; census Kenai + Goofy (left, correct) (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-kenai-ready-unconditional`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-kenai-ready-unconditional e8c2b3eee: Kenai 4 pass / 0 fail; repro R2 2 pass; Goofy 6/0; tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review 6de59de1+e8c2b3eee: engine 1371 pass / 2 fail, cards 10538 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 68c57a968; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed 007-030: "you may ready another chosen character of yours and remove all damage from them": two effects on one chosen character, the ready is unconditional. Cause: card data used remove-damage with thenReady, which readies only when damage was removed (remove-damage-effect.ts:82). Fix: card data only, sequence ready then remove-damage all on previous-target (the Try Everything 005-025 pattern). Census: thenReady is used only by Kenai and Goofy - Groundbreaking Chef 008-004/223, whose text ("Ready each character you removed damage from this way") needs the conditional, so Goofy and the engine flag are unchanged.
