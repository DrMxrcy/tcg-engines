---
id: 31
title: Lorcana: "Choose one" activated abilities with a banish-this-item cost offer no mode (Hidden Trap set11-170, MegaBot set6-98)
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 31: Lorcana: "Choose one" activated abilities with a banish-this-item cost offer no mode (Hidden Trap set11-170, MegaBot set6-98)
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Activating Hidden Trap SNAP! forces mode 1 (-2 {S}): answering the prompt with mode 0 fails with FORCED_OR_BRANCH and the bot only enumerates choiceIndex 1.
- **Expected:** Both modes are offered when their targets exist (CR 6.1.5.2); mode 0 banishes the chosen item.
- **Repro steps:** Hidden Trap and another item in play, an opposing character in play; activate SNAP!; respond with mode 0. Test: `011/items/170-hidden-trap.test.ts`.

## 🩺 Root Cause
- **Culprit:** `isProjectedOrOptionLegal` in `lorcana-engine-base.ts` (~3919) and its copy in `automation/planner.ts` (~1090).
- **Why:** The banish branch accepted only self-targeted banish options, so "banish chosen item" was always illegal and CR 6.1.5.2 forced the other mode.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-31 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-31: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (76504801d)
- **Fails if:** any other "choose one" card changes which modes it offers, or a previously green card or engine test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 170-hidden-trap.test.ts on 6de59de1: 3 fail (FORCED_OR_BRANCH on mode 0; planner indices [1,1,1] and [1]) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-modal-after-self-banish 4a922fd77: Hidden Trap + MegaBot 12 pass 0 fail; 12 other or+banish cards 62 pass; engine automation 208 pass; verifier CONFIRMED (sonnet, independent) (2026-12-11)
  > evidence: ruling 2026-12-11: shared option-legality check in engine-base and planner; census of type:"or" banish options: Hidden Trap, MegaBot only (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc engine 0, cards 0 (2026-12-11)
  > evidence: fix/lorcana-modal-after-self-banish 4a922fd77: Hidden Trap + MegaBot 12 pass 0 fail; 12 other or+banish cards 62 pass; engine automation 208 pass; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- **Core objective:** Hidden Trap (set11-170) SNAP! and MegaBot (set6-98) DESTROY! are "⟳, Banish this item — Choose one: …". The app's audit activates them and then the engine offers no mode (`CHOOSE mode 0: no option the engine offered`). Prove whether a modal effect whose source paid a banish-self cost loses its modes (source gone from play when the choice is built), and fix it so both modes are offered and resolve.
- **Out of scope:** other modal cards unless the same root cause covers them (list them in a ruling; fix them only if the same code path, same test style); the app's audit.

## 🏗️ Architectural Blueprint
- **Files to read:** `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/011/items/170-hidden-trap.ts` and `.test.ts`; `submodules/lorcana/packages/lorcana/lorcana-cards/src/cards/006/items/098-megabot.ts` and `.test.ts`; `submodules/lorcana/packages/lorcana/lorcana-engine/src/runtime-moves/moves/abilities/activate-ability.ts`; the modal ("choose one") resolution in the effect resolver.
- **Files to modify:** most likely the resolver's mode-offer path (high-risk area: shared resolver; owner decides the approach).
- **Downstream impact:** every "⟳, banish this item — choose one" card; the app's pick/mode decision family.
- **Evidence:** `.roadmap/notes/2026-12-09-app-audit-refused-moves-and-bug-candidates.md`

## ✅ Acceptance
- **Passes when:** activating SNAP! with a legal item and a legal opposing character in play offers both modes; each mode resolves (item banished / -2 ¤ this turn) and Hidden Trap is in the discard
- **Passes when:** the same holds for MegaBot (banish chosen item / banish chosen damaged character)
- **Passes when:** a test that fails on `78dab91a0` (and on upstream `6de59de1`) passes after the fix, on branch `fix/lorcana-modal-after-self-banish` cut from upstream main
- **Passes when:** focused `bun test` and `check-types` (engine, cards) are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards: 7 environment-only `generate-legacy-card-map`; engine: 1, the seat-count test of #241)
- **Fails if:** the fix lands without a test that first reproduced the bug through the engine's real move path (not the app's audit)
- **Fails if:** any card outside this item changes behaviour, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Reproduce: engine test activating SNAP! and DESTROY! through the real move, asserting both modes are offered. If the test passes on the current engine (the engine is right and the app's check was wrong), stop: record a ruling "not an engine bug", write the harness finding into the evidence note for the app, and close the item as not-a-bug (as BUG-23 was). -> target: `170-hidden-trap.test.ts`, `098-megabot.test.ts`
  > evidence: 170-hidden-trap.test.ts on 6de59de1: 3 fail (FORCED_OR_BRANCH on mode 0; planner indices [1,1,1] and [1]) (2026-12-11)
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc engine 0, cards 0 (2026-12-11)
- [x] Step 2: Find the root cause and list every card file with the same cost + modal shape -> target: ruling on this item
  > evidence: ruling 2026-12-11: shared option-legality check in engine-base and planner; census of type:"or" banish options: Hidden Trap, MegaBot only (2026-12-11)
- [x] Step 3: Fix and make the step-1 tests pass -> target: resolver / activate-ability
  > evidence: fix/lorcana-modal-after-self-banish 4a922fd77: Hidden Trap + MegaBot 12 pass 0 fail; 12 other or+banish cards 62 pass; engine automation 208 pass; verifier CONFIRMED (sonnet, independent) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts against the baseline -> target: suite run on `fix/lorcana-modal-after-self-banish`
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures; tsc engine 0, cards 0 (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto a new app stack and write the app handoff note (SHA, suite counts, which audit rows should flip to verified) -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 76504801d (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-09, audit):** Audit 2026-12-09: MegaBot refuted; Hidden Trap confirmed (repro/bot/b2final.test.ts: planner.ts:1062 treats a chosen-target banish as illegal, forcing mode 1 for player and bot). Narrow this item to Hidden Trap.
- **Ruling (2026-12-11, agent):** Root cause: isProjectedOrOptionLegal (lorcana-engine-base.ts ~3919, planner.ts ~1090) judged every non-self "banish" option illegal, so CR 6.1.5.2 forced mode 1 for player and bot. Fix: "banish chosen ..." options use the "return chosen ..." candidate count. Only Hidden Trap and MegaBot have a banish-chosen option; MegaBot unchanged (both modes legal when targets exist). Megara - Captivating Cynic planner/engine selector:self mismatch noted, not in scope.
