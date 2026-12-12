---
id: 47
title: Lorcana: "pay less for the next [card] you play" is not used up when that card is played for an alternate cost (~50 cards)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 47: Lorcana: "pay less for the next [card] you play" is not used up when that card is played for an alternate cost (~50 cards)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** "Pay less for the next [card] you play" (~50 cards) is not used up when that card is played for an alternate cost (sing, free, sacrifice, scry free play, Shift via effect), so the next card also gets it.
- **Expected:** CR 4.3.6: such modifiers always apply to the next card of that type played within the duration, even when an alternate cost is paid, and are used by it (Example A, Doc + Just in Time).
- **Repro steps:** Audit `repro/moves/m8.test.ts`; Lantern, Starlight Vial, Down in New Orleans, Pongo - Dear Old Dad, Metamorphosis, Carl Fredricksen - Loving Husband tests.

## 🩺 Root Cause
- **Culprit:** `play-card.ts` (~2650) consumed only for standard/shift; `play-card-effect.ts` free plays and Shift route, scry free play in `composed-effect-resolver.ts`.
- **Why:** Consumption was tied to the cost type and to hand/discard source zones.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-47 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-47: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (acb3e2414)
- **Fails if:** a standard play from hand changes its paid cost or a reduction is consumed twice, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new tests on 6de59de1: 7 fail (Lantern x2, Starlight Vial, Down in New Orleans, Pongo, Metamorphosis, Carl Shift: Expected false Received true / ink mismatch) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-next-play-reduction-consumed-by-alt-cost 46054cc53: 142 card files 668 pass (1 pre-existing fail); engine 97 files 550 pass (1 pre-existing); tsc 0/0; vp fmt --check 0; verifier CONFIRMED (sonnet; double-consume and self-created-reduction probes) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 4.3.6: the modifier applies to the next card of that type even with an alternate cost. Consumption runs only for standard and shift; free, sing and sacrifice/alt-cost plays leave it pending for a later card.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/core/play-card.ts:2650-2657`, `play-card-effect.ts:927-986` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m8.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** after an alt-cost (sacrifice, free, sing) play of a matching card, the next matching card pays full cost
- **Passes when:** census of the ~50 producing cards' duration wording recorded
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-next-play-reduction-consumed-by-alt-cost` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m8 KNOWN-FAIL BUG-47 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11 (CR 4.3.6): 50 producer cards all use the next-play-this-turn duration; four consumption paths fixed; Carl data limit removed (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-next-play-reduction-consumed-by-alt-cost`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-next-play-reduction-consumed-by-alt-cost 46054cc53: 142 card files 668 pass (1 pre-existing fail); engine 97 files 550 pass (1 pre-existing); tsc 0/0; vp fmt --check 0; verifier CONFIRMED (sonnet; double-consume and self-created-reduction probes) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as acb3e2414 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause (CR 4.3.6): "next [card] you play" reductions were consumed only for standard/shift plays from hand/discard. Fix: playCard consumes for every cost type; play-card-effect free plays (any zone) consume after the route split; scry free play consumes; shared zone-agnostic matcher getMatchingPendingCostReductions. Card data: Carl Fredricksen - Loving Husband drops playMethod "standard" (printed text names no play method). Census: 50 producer cards, all next-play-this-turn; Mrs. Incredible - Created by the Vine stays Shift-only. Known-open: paid plays from inkwell/deck still ignore reductions (cost lookup is hand/discard only).
