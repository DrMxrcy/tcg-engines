---
id: 68
title: Lorcana: Moana - Of Motunui set-9 printing puts "can't quest" on Princesses it did not ready (009-020)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 68: Lorcana: Moana - Of Motunui set-9 printing puts "can't quest" on Princesses it did not ready (009-020)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Moana - Of Motunui (set 9) puts "can't quest" on every other Princess, including ones that were already ready.
- **Expected:** Printed: "Ready your other exerted Princess characters. If you do, they can't quest for the rest of this turn." Only the readied Princesses are restricted.
- **Repro steps:** Audit repro K12; 009/characters/020-moana-of-motunui.test.ts, 001/characters/014-moana-of-motunui.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 009/characters/020-moana-of-motunui.ts and 001/characters/014-moana-of-motunui.ts.
- **Why:** Both printings readied all other Princesses and restricted all of them, with no exerted filter.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-12 2026-12-12 audit repro on ink/app 52dec9483: BUG-68 repros pass (or no repro entry), 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-12 2026-12-12 BUG-68: regression test failed on upstream 6de59de1 and passes on the fix branch and on ink/app (4fee360ea)
- **Fails if:** an exerted Princess stays exerted, a readied Princess can quest, or another "they can't quest" card changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: executor on hp review4: repro K12 "cant-quest exerted/ready/moana true true false" fails on 6de59de1 (ready Princess restricted); new tests fail (2026-12-12)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-moana-set9-exerted-princesses a6cfd9256: Moana files 7 pass / 0 fail, K12 pass; tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp review2 6de59de1+a6cfd9256: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- **Core objective:** Set-9 text: "ready your other exerted Princess characters. If you do, they can't quest"; its model copies set 1. Rules reading needed (errata vs printing) before changing; record a ruling.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 009/020 (vs 001/014) (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k11k14.test.ts (K12)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** ruling on which text governs
- **Passes when:** engine matches the ruling, by test
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-moana-set9-exerted-princesses` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: executor on hp review4: repro K12 "cant-quest exerted/ready/moana true true false" fails on 6de59de1 (ready Princess restricted); new tests fail (2026-12-12)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-12: no exerted filter on ready/restriction; census of "they can't quest" cards (2026-12-12)
- [x] Step 3: Fix on `fix/lorcana-moana-set9-exerted-princesses`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-moana-set9-exerted-princesses a6cfd9256: Moana files 7 pass / 0 fail, K12 pass; tsc 0/0; vp fmt clean; review: parent self-review of the data diff (2026-12-12)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp review2 6de59de1+a6cfd9256: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc 0/0 (2026-12-12)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: cherry-picked as 4fee360ea; on ink/app 52dec9483 (pushed): stack suites engine 1504/1, cards 10966/7 vs fd9638fe8 1448/1, 10881/7: 0 new failures, tsc 0/0; audit repro 240 tests 218 pass 19 known-fail 0 regression; fuzz 1200 GATE PASS (concessions 47->46, same 9 action-limit seeds); handoff .roadmap/notes/2026-12-12-v0.1.2-pin-candidate-52dec9483.md (2026-12-12)

## ⚖️ Rulings

- **Ruling (2026-12-12, agent):** Printed (set 9, current text per the Fabled release notes, CR 1.1.5 so it also governs the set-1 printing): "Ready your other exerted Princess characters. If you do, they can't quest for the rest of this turn." Cause: both printings readied and restricted all other Princesses. Fix: card data only; the restriction runs first on the other exerted Princesses, then the ready readies the same set (a ready with selector "all" records no targets a later step could reference, so the order is swapped instead of an engine change). Census: Gosalyn, Goofy, Daisy Duck, Della Duck, Jukebox, Darkwing Tower, Mirabel and Mrs. Incredible reference a chosen ready target (not affected); Moana - Born Leader, Belle & Beast, I2I and Next Stop Olympus restrict everything they ready as printed (left alone). Behaviour change: the set-1 printing 001-014 also stops restricting already-ready Princesses, as the current text requires.
