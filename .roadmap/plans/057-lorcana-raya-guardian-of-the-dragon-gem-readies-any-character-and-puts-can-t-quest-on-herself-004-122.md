---
id: 57
title: Lorcana: Raya - Guardian of the Dragon Gem readies any character and puts "can't quest" on herself (004-122)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 57: Lorcana: Raya - Guardian of the Dragon Gem readies any character and puts "can't quest" on herself (004-122)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Raya - Guardian of the Dragon Gem's WE HAVE TO COME TOGETHER readies any character (opposing, or not at a location) and puts "can't quest" on Raya herself.
- **Expected:** Printed: "ready chosen character of yours at a location. They can't quest for the rest of this turn." (CR 1.4.3.1, 1.4.3.2)
- **Repro steps:** Audit `repro/cards/k2k4.test.ts` (K2); `004/characters/122-raya-guardian-of-the-dragon-gem.test.ts` (4 tests).

## 🩺 Root Cause
- **Culprit:** Card data `004/characters/122-raya-guardian-of-the-dragon-gem.ts` ability 1n3-1.
- **Why:** Target was owner "any" with no at-location filter; the restriction targeted SELF.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-57 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-57: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (6e2cd7040)
- **Fails if:** an opposing character or one not at a location can be chosen, or Raya cannot quest

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Raya tests on 6de59de1: 0 pass 4 fail (opposing/non-location ids offered; restriction on Raya) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-raya-guardian-ready-at-location 06f228834: Raya + I've Got a Dream 5 pass; tsc cards 0; vp fmt --check 0; review: parent self-review of the data diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** Printed: ready chosen character of yours at a location; they can't quest. Model: owner any, no location filter, cant-quest on SELF.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 004/122 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k2k4.test.ts (K2)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** only your characters at a location are offered
- **Passes when:** the readied character, not Raya, can't quest
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-raya-guardian-ready-at-location` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro K2 on 78dab91a0 and 7c66366eb: KNOWN-FAIL BUG-57 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: card data only; same shape as I've Got a Dream 003-129 (already correct) (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-raya-guardian-ready-at-location`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-raya-guardian-ready-at-location 06f228834: Raya + I've Got a Dream 5 pass; tsc cards 0; vp fmt --check 0; review: parent self-review of the data diff (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 6e2cd7040 (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Printed 004-122: "When you play this character, ready chosen character of yours at a location. They can't quest for the rest of this turn." CR 1.4.3.1/1.4.3.2 ("they" = the chosen character). Fix (data): ready target owner "you" + at-location filter; cant-quest on previous-target. Only other card with this text, I've Got a Dream 003-129, was already correct. Possible separate issue noted, not touched: Louis - Endearing Alligator 008-095 has a SELF-target "can't quest" near reminder text.
