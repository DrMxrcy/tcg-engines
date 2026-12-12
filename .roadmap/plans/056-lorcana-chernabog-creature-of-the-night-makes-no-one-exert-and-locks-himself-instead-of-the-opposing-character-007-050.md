---
id: 56
title: Lorcana: Chernabog - Creature of the Night makes no one exert and locks himself instead of the opposing character (007-050)
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 56: Lorcana: Chernabog - Creature of the Night makes no one exert and locks himself instead of the opposing character (007-050)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Chernabog - Creature of the Night's MIDNIGHT REVEL exerts nothing and puts "can't ready" on Chernabog himself.
- **Expected:** Printed: "each opponent chooses and exerts one of their ready characters. They can't ready at the start of their next turn." (CR 3.2.1.1, 3.2.1.3, 6.1.3)
- **Repro steps:** Audit `repro/cards/k1k3.test.ts` (K1); `007/characters/050-chernabog-creature-of-the-night.test.ts` (4 tests).

## 🩺 Root Cause
- **Culprit:** Card data `007/characters/050-chernabog-creature-of-the-night.ts` abilities[0].effect.
- **Why:** Modelled as a single SELF cant-ready restriction with no exert.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-56 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-56: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (772c287dc)
- **Fails if:** Chernabog gets the restriction, or the opponent's chosen character readies at the start of their next turn

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: Chernabog tests on 6de59de1: 0 pass 4 fail (RESOLVE_PENDING_EFFECT_UNAVAILABLE; cant-ready on Chernabog) (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-chernabog-creature-of-the-night 2ec15c160: Chernabog + 4 same-shape cards 17 pass; tsc cards 0; vp fmt --check 0; on stack: 0 fail; review: parent self-review of the data diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** Printed: each opponent chooses and exerts one of their ready characters; they can't ready at the start of their next turn. Model: only cant-ready on SELF.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** card 007/050 (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k1k3.test.ts (K1)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** opponent chooses and exerts a ready character, which skips its next ready step
- **Passes when:** Chernabog gets no restriction
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-chernabog-creature-of-the-night` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro K1 on 78dab91a0 and 7c66366eb: KNOWN-FAIL BUG-56 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: card data only; shapes reused from Anna 005-056 / Gwythaint 010-037 (opponent-chosen exert) and Elsa 001-042 (their-next-turn cant-ready) (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-chernabog-creature-of-the-night`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-chernabog-creature-of-the-night 2ec15c160: Chernabog + 4 same-shape cards 17 pass; tsc cards 0; vp fmt --check 0; on stack: 0 fail; review: parent self-review of the data diff (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10541 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as 772c287dc (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** Printed 007-050: "each opponent chooses and exerts one of their ready characters. They can't ready at the start of their next turn." CR 3.2.1.1, 3.2.1.3, 6.1.3. Fix (data): sequence of opponent-chosen exert (ready opposing character) then cant-ready their-next-turn on selected-all. Known limitation: chosenBy "opponent" resolves only the first opponent, so in 3+ player games only one opponent exerts (same as Anna 005-056 and Gwythaint 010-037 today); a for-each-opponent wrapper would touch the shared resolver and is left for a separate item.
