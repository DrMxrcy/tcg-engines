---
id: 91
title: Lorcana: the scry planner accepts any card for has-classification, has-keyword and is-song destination filters, so bots pick cards the move then refuses (Woody - Leader of the Toys, Meilin Lee, Never Too Far Apart, Abby Park)
type: bug
version: 0.1.3
status: done
created: 2026-12-12
---

# 🐛 Plan 91: Lorcana: the scry planner accepts any card for has-classification, has-keyword and is-song destination filters, so bots pick cards the move then refuses (Woody - Leader of the Toys, Meilin Lee, Never Too Far Apart, Abby Park)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** On upstream 6de59de1 the planner's own scry filter matcher (planner.ts matchesScryFilter) handled only card-type, classification, song and cost and returned true for has-classification, has-keyword, is-song and has-name, so bots planned non-matching cards into filtered scry destinations that the move then refuses (Woody - Leader of the Toys, Meilin Lee, Never Too Far Apart, Abby Park). The app stack already carried a fix (94ef51318, 2026-12-03).
- **Expected:** the planner only plans selections the scry validator accepts.
- **Repro steps:** a scry bag entry with a filtered hand destination and a non-matching top card; enumerateAutomatedActions plans the card into hand. Tests: lorcana-engine/src/automation/automated-actions.test.ts "scry planner honours destination filters (BUG-91)", 012/characters/021-woody-leader-of-the-toys.test.ts, 014/actions/028-never-too-far-apart.test.ts.

## 🩺 Root Cause
- **Culprit:** automation/planner.ts matchesScryFilter (default: true) duplicated scry-effect.ts evaluateSingleFilter incompletely.
- **Why:** two filter evaluators drifted; the fix makes the planner call the engine's exported cardDefinitionPassesScryDestination.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-18 2026-12-18: bot planning tests on fix branch and stack: no candidate puts a non-matching card into the filtered destination (engine 4/0, Woody/NTFA 18/0)
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-18 on 6de59de1 with planner.ts and scry-effect.ts reverted: 4 engine + 2 card tests fail; with fix all pass
- **Fails if:** the planner rejects a card the scry move accepts, or a previously green test fails

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: on 6de59de1: 4 engine tests (is-song, has-keyword, has-classification, has-name) fail, Woody and Never Too Far Apart bot-planning tests fail; after the fix all pass (engine 4/0, cards 18/0 incl. existing) (2026-12-18)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-scry-planner-destination-filters 45fec8bfd (pushed): planner calls exported cardDefinitionPassesScryDestination from scry-effect.ts; old matcher removed (5 files +142/-95); verifier CONFIRMED (2026-12-18)
- [x] Step 3: Verify suite is green
  > evidence: fix branch engine 1375/2 cards 10539/36 vs upstream 1371/2 10537/36: 0 new; tsc 0 x3. Stack 45b6cff45 (tests only; stack already fixed by 94ef51318): engine 1525/1 cards 10983/7, 0 new vs ac231d05f; repro 0 regression; ink/app pushed; handoff updated (2026-12-18)

## ⚖️ Rulings

- **Ruling (2026-12-18, engineer):** Root cause: planner.ts kept its own incomplete scry filter matcher (default true). Upstream-clean fix shares the engine evaluator (cardDefinitionPassesScryDestination). The app stack already had an equivalent fix since 2026-12-03 (94ef51318, also handles the name filter); on ink/app the cherry-pick adds tests only. Abby Park got no bot candidates on upstream for an unrelated reason that BUG-77 fixed on the stack, so its filter is covered by an engine test instead.
