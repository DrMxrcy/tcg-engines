---
id: 66
title: Lorcana: Isabela Madrigal - In the Moment and Raya - Guidance Seeker lose their "until the start of your next turn" duration (007-025, 007-186)
type: bug
version: 0.1.2
status: planned
created: 2026-12-09
---

# 🐛 Plan 66: Lorcana: Isabela Madrigal - In the Moment and Raya - Guidance Seeker lose their "until the start of your next turn" duration (007-025, 007-186)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Isabela Madrigal - In the Moment and Raya - Guidance Seeker effects end at the end of your turn instead of lasting until the start of your next turn.
- **Expected:** Printed "until the start of your next turn": the effect holds through the opponent's turn.
- **Repro steps:** Audit repro K8; 007/characters/025-isabela-madrigal-in-the-moment.test.ts, 007/characters/186-raya-guidance-seeker.test.ts.

## 🩺 Root Cause
- **Culprit:** Card data 007/025, 007/186 (and 006/088 Gazelle - Angel with Horns).
- **Why:** The restriction / gain-keyword effects had no duration, and rules/effect-registry.ts falls back to this turn.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** the effect lasts past the start of your next turn, or a card other than those named in the ruling changes

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** Both models omit duration, which defaults to this turn, so Isabela can be challenged on the opponent's turn and Raya's Resist +1 is gone. Sweep for other abilities whose printed text has a duration the model lacks.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** cards 007/025, 007/186; `rules/effect-registry.ts:82-96` (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/cards/k7k8.test.ts (K8)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** both last through the opponent's turn and end at the controller's next turn
- **Passes when:** duration sweep recorded
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-missing-until-next-turn-durations` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-missing-until-next-turn-durations`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
- [ ] Step 9: Fix: Lorcana: Magical Hunny Staff - GIFT OF THE HIVE classification gain has no duration (013-071) -> target: TBD

## ⚖️ Rulings

- **Ruling (2026-12-11, agent):** CHORE-37 probe (2026-12-11, stack a95906d9b) confirms both cards on the current stack: Raya - Guidance Seeker A GREATER PURPOSE gain-keyword Resist +1 has no duration (gone on the opponent turn), Isabela Madrigal - In the Moment cant-be-challenged has no duration (lapses at end of turn). Probes: chore-37-probes/slice-6/p6-ink-move-misc.test.ts and p5-combat-sing.test.ts.

## 🐞 Found during build

- Step 9: Lorcana: Magical Hunny Staff - GIFT OF THE HIVE classification gain has no duration (013-071) (2026-12-12) — observed: Found in the BUG-66 census: the property-modification adding a classification "until the start of your next turn" has no duration; engine support for duration on that path is unverified.
