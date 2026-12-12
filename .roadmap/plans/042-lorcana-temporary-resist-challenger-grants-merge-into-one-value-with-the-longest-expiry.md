---
id: 42
title: Lorcana: temporary Resist/Challenger grants merge into one value with the longest expiry
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 42: Lorcana: temporary Resist/Challenger grants merge into one value with the longest expiry
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Two temporary grants of the same valued keyword (Resist +2 this turn, Resist +1 until the start of your next turn) merge into one entry: summed value, longest expiry, last payload. Mushu - Majestic Dragon's during-challenge grant wipes a longer grant.
- **Expected:** CR 8.1.2 (valued keywords stack) and CR 6.4.2.1: each grant ceases on its own when its duration ends.
- **Repro steps:** Audit `repro/resolver/r6-temp-resist.test.ts`; `gain-keyword-effect.test.ts`, `temporary-effects.test.ts`, `shift-stack.test.ts`, `project-board.test.ts`, `137-mushu-majestic-dragon.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/effects/temporary-effects.ts` addTemporaryKeyword (~201-257) and pruneTemporaryEffectsByDuration (~772).
- **Why:** One record per keyword, so grants with different durations could not expire separately.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-42 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-42: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (9fdc28c21)
- **Fails if:** a single timed keyword grant changes behaviour, old saved meta stops reading, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: new tests on 6de59de1: engine 6 fail (temporary-effects 3, gain-keyword 2, project-board 1), Mushu 1 fail (Expected 1 Received null) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-temporary-valued-keyword-stacking 6a3e91d99: focused engine 248 pass 0 fail; Mushu 6 pass; 192 gain-keyword card files 607 pass; tsc 0/0; verifier PARTIAL (no defect; shift + legacy tests missing) -> tests added, pass (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: == engine: 1382pass / 2fail (base 1371pass / 2fail); == cards: 10538pass / 36fail (base 10537pass / 36fail): 0 new failures (2026-12-11)
- **Core objective:** CR 8.1.2: valued keywords stack, each with its own duration. addTemporaryKeyword sums the values and keeps the max expiry and the last payload, so "Resist +2 this turn" + "Resist +1 until the start of your next turn" reads Resist 3 on the opponent's turn; a during-challenge grant can prune a longer one.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/effects/temporary-effects.ts:231-247, 773` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/resolver/r6-temp-resist.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** two grants with different durations expire independently (Resist 1 on the opponent's turn in the repro)
- **Passes when:** Mushu - Majestic Dragon during-challenge grant does not remove a longer grant
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-temporary-valued-keyword-stacking` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: r6-temp-resist KNOWN-FAIL BUG-42 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: per-keyword aggregate in temporary-effects.ts; per-grant list, legacy maps kept as combined view; 192 timed gain-keyword card files pass (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-temporary-valued-keyword-stacking`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-temporary-valued-keyword-stacking 6a3e91d99: focused engine 248 pass 0 fail; Mushu 6 pass; 192 gain-keyword card files 607 pass; tsc 0/0; verifier PARTIAL (no defect; shift + legacy tests missing) -> tests added, pass (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: == engine: 1382pass / 2fail (base 1371pass / 2fail); == cards: 10538pass / 36fail (base 10537pass / 36fail): 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 9fdc28c21 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: temporary-effects.ts kept one record per keyword (summed value, longest expiry, last payload), against CR 8.1.2 and 6.4.2.1. Fix: per-grant storage in optional LorcanaCardMeta.temporaryKeywordGrants (additive type change); legacy maps still written as the combined view; old meta read the old way; projection value = active-grant sum. Listed behaviour changes: two grants of the same keyword with different durations; Mushu - Majestic Dragon's during-challenge grant no longer removes a longer grant; a shifted character now keeps each grant's payload (old code dropped payloads on shift). Not changed: while-in-play grant counted after its source left (pre-existing); projection still one entry per keyword.
