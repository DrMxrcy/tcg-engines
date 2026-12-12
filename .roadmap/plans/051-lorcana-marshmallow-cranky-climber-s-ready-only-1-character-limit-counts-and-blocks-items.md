---
id: 51
title: Lorcana: Marshmallow - Cranky Climber's "ready only 1 character" limit counts and blocks items
type: bug
version: 0.1.1
status: done
created: 2026-12-09
---

# 🐛 Plan 51: Lorcana: Marshmallow - Cranky Climber's "ready only 1 character" limit counts and blocks items
> Type: bug · Target: v0.1.1

## 🔍 Symptom & Reproduction
- **Observed:** Marshmallow - Cranky Climber's "can't ready more than 1 of their characters" counts and blocks exerted items, and prompts a choice when only one character is exerted beside an item.
- **Expected:** Printed text limits characters only; items and locations ready normally.
- **Repro steps:** Audit `repro/moves/m4.test.ts`; `011/characters/053-marshmallow-cranky-climber.test.ts`.

## 🩺 Root Cause
- **Culprit:** `runtime-moves/moves/turn/pass-turn.ts` readyCardsForPlayer (~258-280).
- **Why:** Candidates, the limit and the counter treated every exerted card in play as a character.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-51 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-51: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (11036e28a)
- **Fails if:** two exerted characters under the limit both ready, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Marshmallow tests on 6de59de1: 6 pass 2 fail (Expected length 2 Received 3; Expected length 0 Received 1) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-marshmallow-ready-limit-characters-only 8dd4129fe: Marshmallow 8 pass; engine turn moves 21 pass; tsc 0/0; review: parent self-review of the 15-line diff (spec + quality), no independent verifier (low risk, one card) (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: == engine: 1371pass / 2fail (base 1371pass / 2fail); == cards: 10539pass / 36fail (base 10537pass / 36fail): 0 new failures (2026-12-11)
- **Core objective:** pass-turn ready-limit runs over every card in play; items consume the single slot and can stop the character readying, and a spurious choice prompt appears.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `runtime-moves/moves/turn/pass-turn.ts:260-334`; card 011/053 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/moves/m4.test.ts`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** all items ready; exactly one character readies; no prompt when only one character is exerted
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-marshmallow-ready-limit-characters-only` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro on 78dab91a0 and 7c66366eb: m4 KNOWN-FAIL BUG-51 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: readyCardsForPlayer counted items; Marshmallow is the only ready-only-one-character card (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-marshmallow-ready-limit-characters-only`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-marshmallow-ready-limit-characters-only 8dd4129fe: Marshmallow 8 pass; engine turn moves 21 pass; tsc 0/0; review: parent self-review of the 15-line diff (spec + quality), no independent verifier (low risk, one card) (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: == engine: 1371pass / 2fail (base 1371pass / 2fail); == cards: 10539pass / 36fail (base 10537pass / 36fail): 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 11036e28a (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Root cause: pass-turn readyCardsForPlayer treated every exerted card in play as a character for Marshmallow - Cranky Climber's ready limit. Fix: isCharacter check on candidates, the limit and the counter. Marshmallow is the only card with ready-only-one-character; no other card changes behaviour.
