---
id: 49
title: Lorcana: the Reckless "must challenge" pass-turn check ignores Reckless granted by statics and still applies after Reckless was lost
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 49: Lorcana: the Reckless "must challenge" pass-turn check ignores Reckless granted by statics and still applies after Reckless was lost
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** The Reckless "can't end your turn" check ignores Reckless granted by statics (Captain Hook - Ruthless Pirate, Tropical Rainforest - Jaguar Lair) and still applies after Reckless was lost this turn (Maui - Soaring Demigod after HeiHei quests).
- **Expected:** CR 8.7.3: you can't end your turn while a ready character with Reckless (however it has it) can challenge.
- **Repro steps:** Audit `repro/moves/m3.test.ts` (a, b, c); `107-captain-hook-ruthless-pirate.test.ts`, `102-tropical-rainforest-jaguar-lair.test.ts`, `113-maui-soaring-demigod.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/moves/turn/pass-turn.ts` getPassTurnFailure (~759) and `projection/card-derived.ts` (~241).
- **Why:** pass-turn read printed and temporary Reckless only; the derived keywords did not drop temporarily lost keywords.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-49 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-49: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (1cd961b7a)
- **Fails if:** printed Reckless stops blocking pass-turn, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: card tests on 6de59de1: 10 pass 3 fail (Hook, Jaguar Lair, Maui after HeiHei: Expected false Received true) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-reckless-pass-turn-check 4663a25d1: 3 card files 13 pass; 52 Reckless/lose-keyword card files 177 pass; engine 26 pass; tsc 0/0; vp fmt --check 0; verifier PARTIAL (formatter only) -> formatted (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** CR 8.7.3. pass-turn checks printed and temporary Reckless only; quest.ts already handles static grants and lost keywords. Captain Hook - Ruthless Pirate and Tropical Rainforest - Jaguar Lair grants are missed; Maui - Soaring Demigod after HeiHei quests still blocks the pass.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/turn/pass-turn.ts:767-792` vs `runtime-moves/moves/core/quest.ts:133-149` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m3.test.ts (a, b, c)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** statically granted Reckless blocks pass-turn when the character can challenge
- **Passes when:** Reckless lost this turn does not block pass-turn
- **Passes when:** test-engine hasKeyword reflects a lost keyword (noted stale in the repro)
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-reckless-pass-turn-check` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m3 a,b,c KNOWN-FAIL BUG-49 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: pass-turn keyword source + card-derived temporary loss; only Maui writes temporaryLostKeywords (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-reckless-pass-turn-check`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-reckless-pass-turn-check 4663a25d1: 3 card files 13 pass; 52 Reckless/lose-keyword card files 177 pass; engine 26 pass; tsc 0/0; vp fmt --check 0; verifier PARTIAL (formatter only) -> formatted (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 1cd961b7a (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: pass-turn read only printed and temporary Reckless, and the shared card projection (card-derived.ts) did not drop keywords lost this turn. Fix: pass-turn reads projectLorcanaCardDerived keywords (as challenge-rules does); the projection drops a temporarily lost keyword unless a temporary grant is active (quest.ts precedence). Behaviour changes listed: Captain Hook - Ruthless Pirate and Tropical Rainforest - Jaguar Lair grants now block passing; Maui - Soaring Demigod after HeiHei quests no longer blocks and shows without Reckless on the board. Left: keywordValues not filtered by temporary loss (no card today).
