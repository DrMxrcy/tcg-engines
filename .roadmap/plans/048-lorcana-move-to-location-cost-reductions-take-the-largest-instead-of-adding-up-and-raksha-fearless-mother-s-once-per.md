---
id: 48
title: Lorcana: move-to-location cost reductions take the largest instead of adding up, and Raksha - Fearless Mother's once-per-turn discount applies to every move
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 48: Lorcana: move-to-location cost reductions take the largest instead of adding up, and Raksha - Fearless Mother's once-per-turn discount applies to every move
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Move-to-location cost reductions take the largest instead of adding up (Map of Treasure Planet + RLS Legacy), and Raksha - Fearless Mother's once-per-turn discount applies to every move.
- **Expected:** CR 1.5.4 / 4.3.2.3: all payment modifiers apply to the total cost; CR 6.1.13.2: a "once during your turn" ability happens a single time per turn.
- **Repro steps:** Audit `repro/moves/m5.test.ts`; `003/items/201-map-of-treasure-planet.test.ts`, `010/characters/107-raksha-fearless-mother.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/moves/core/move-character-to-location.ts` getStaticMoveCostReduction (~203) used Math.max; Raksha had no use tracking.
- **Why:** Reductions were collapsed to one value; the effect type could not express once per turn.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-48 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-48: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (a55f49160)
- **Fails if:** a free move (Jolly Roger, Sorcerer's Tower, Ring of Stones, Pizza Planet, Sherwood Forest) costs ink, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: card tests on 6de59de1: 7 pass 2 fail (Map INSUFFICIENT_INK; Raksha Expected 5 Received 4) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-move-cost-reductions-stack 319774a5c: 25 location/card files 54 pass; engine move 69 pass; 129 move card files 553 pass 1 pre-existing fail; types/engine/cards tsc 0; verifier CONFIRMED (sonnet; two Rakshas, Map+Raksha probes) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 1.5.4 payment modifiers stack. move-character-to-location uses Math.max; Raksha has no usage counter. (The fuzz location loops turned out to be legal free moves, tracked in the bot loop item, not this bug.)
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/core/move-character-to-location.ts:203-206`; cards 003/201 Map of Treasure Planet, 003/136 RLS Legacy, 010/107 Raksha (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m5.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** Map (-1) + RLS Legacy (-2) on a cost-3 move costs 0
- **Passes when:** Raksha: second move in the same turn pays full cost
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-move-cost-reductions-stack` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m5 KNOWN-FAIL BUG-48 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: Math.max in getStaticMoveCostReduction + no once-per-turn ledger; census of 10 move-cost-reduction cards (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-move-cost-reductions-stack`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-move-cost-reductions-stack 319774a5c: 25 location/card files 54 pass; engine move 69 pass; 129 move card files 553 pass 1 pre-existing fail; types/engine/cards tsc 0; verifier CONFIRMED (sonnet; two Rakshas, Map+Raksha probes) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10540 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as a55f49160 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: move-character-to-location kept only the largest move-cost reduction (CR 1.5.4/4.3.2.3: all modifiers apply) and Raksha - Fearless Mother's ON PATROL had no once-per-turn tracking (CR 6.1.13.2). Fix: getMoveCostPayment sums reductions (free -> 0, floor 0); additive optional oncePerTurn on lorcana-types MoveCostReductionEffect; Raksha's use is recorded in the card's activatedAbilityUses ledger in execute only, and not spent on a move that is already free. Behaviour changes listed: Map of Treasure Planet and RLS Legacy (and any pair of reductions) now add up; Raksha once per turn; free-move cards unchanged. App does not read activatedAbilityUses.
