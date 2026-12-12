---
id: 59
title: Lorcana: wrong activated-ability costs on Maui - Whale, Obscurosphere, Cobra Bubbles - Former CIA and Elsa - Fierce Protector
type: bug
version: 0.1.2
status: done
created: 2026-12-09
---

# 🐛 Plan 59: Lorcana: wrong activated-ability costs on Maui - Whale, Obscurosphere, Cobra Bubbles - Former CIA and Elsa - Fierce Protector
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Activated abilities charge the wrong cost: Maui - Whale (both printings) and Obscurosphere 1 ink instead of 2, Cobra Bubbles - Former CIA exerts instead of 2 ink, Elsa - Fierce Protector also exerts.
- **Expected:** Printed costs: Maui 2 {I}; Obscurosphere 2 {I} + banish; Cobra Bubbles 2 {I}; Elsa 1 {I} + discard (CR 6.3.1, 6.3.1.1).
- **Repro steps:** Audit `repro/cards/k2k4.test.ts` (K4); each card's own test file (2 new tests per card).

## 🩺 Root Cause
- **Culprit:** Card data: `003/characters/114-maui-whale.ts`, `009/characters/106-maui-whale.ts`, `005/items/099-obscurosphere.ts`, `006/characters/188-cobra-bubbles-former-cia.ts`, `008/characters/060-elsa-fierce-protector.ts`.
- **Why:** The importer glued the ink number onto the ability name ("I GOT YOUR BACK 2") and built the cost from the bare {I}.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-11 audit-suite repro on stack a95906d9b: BUG-59 repro(s) reported FIXED, 0 regression; after pruning known failures 196 pass / 41 known-fail (open items only) / 0 regression
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-11 BUG-59: regression test failed on upstream 6de59de1 and passes on the fix branch (plan step 1 and fix-step evidence); also passes on the stack (a95906d9b)
- **Fails if:** any of these abilities can be activated one ink short, or Elsa / Cobra Bubbles exert

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: card tests on 6de59de1: Maui 003 9/2, Maui 009 5/2, Obscurosphere 1/2, Cobra Bubbles 2/2 (CARD_EXERTED), Elsa 1/2 pass/fail (2026-12-11)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-activated-ability-ink-costs e72c32e22: 5 card files 28 pass + 5 same-shape neighbours green; tsc cards 0; vp fmt --check 0; review: parent self-review of the cost diff (2026-12-11)
- [x] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- **Core objective:** Printed costs: Maui 2 {I} (model 1), Obscurosphere 2 {I} + banish (model 1), Cobra Bubbles 2 {I} (model exert), Elsa 1 {I} + discard (model also exerts). Looks like a cost-extraction bug where the digit glued to the ability name was lost; sweep for other cards with the same pattern. Maui's own test asserts the wrong cost.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 003/114 + 009/106 Maui, 005/099 Obscurosphere, 006/188 Cobra Bubbles, 008/060 Elsa (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k2k4.test.ts (K4)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** each ability pays exactly the printed cost, by test; not activatable with one ink short
- **Passes when:** sweep of all activated costs vs printed text recorded; other mismatches filed
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-activated-ability-ink-costs` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: audit-suite repro K4 on 78dab91a0 and 7c66366eb: KNOWN-FAIL BUG-59 (2026-12-11)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: ruling 2026-12-11: glued-digit import; sweep of every activated ability in 3445 card files: only these 4 cards (5 files) share the cause (2026-12-11)
- [x] Step 3: Fix on `fix/lorcana-activated-ability-ink-costs`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-activated-ability-ink-costs e72c32e22: 5 card files 28 pass + 5 same-shape neighbours green; tsc cards 0; vp fmt --check 0; review: parent self-review of the cost diff (2026-12-11)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: hp on 6de59de1+fix: engine 1371 pass / 2 fail, cards 10544 / 36 vs upstream 1371/2, 10537/36: 0 new failures (2026-12-11)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: on ink/app-stack-2026-12-11 as a95906d9b (pushed, head a95906d9b); stack suites engine 1448/1, cards 10881/7 = baseline; audit repro 196 pass 0 regression; fuzz GATE PASS; handoff .roadmap/notes/2026-12-11-pin-candidate-a95906d9b.md (2026-12-11)

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** CR 6.3.1, 6.3.1.1, 5.2.3. Root cause: importer glued the cost digit onto the ability name ("I GOT YOUR BACK 2", "EXTRACT OF EMERALD 2") and built the cost from the bare {I}. Fix (data, costs only): Maui 003/114 and 009/106 ink 2; Obscurosphere 005/099 ink 2 + banish; Cobra Bubbles 006/188 ink 2 (no exert); Elsa 008/060 ink 1 + discard (no exert). Behaviour change: Elsa and Cobra Bubbles can now activate while exerted or drying (no {E} printed). Sweep of all activated costs: 18 other "NAME N" abilities already correct. Not fixed, separate: Shere Khan 010/128 models "Deal 1 damage to this character" as an effect step, not a cost; White Rabbit's Pocket Watch 001/068, 009/066 ability text drops {E} (cost correct). Ability names keep the glued digit (tests and the app may look abilities up by name).
