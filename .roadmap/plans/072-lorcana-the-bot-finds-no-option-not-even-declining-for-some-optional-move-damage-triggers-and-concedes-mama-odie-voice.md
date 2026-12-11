---
id: 72
title: Lorcana: the bot finds no option (not even declining) for some optional "move damage" triggers and concedes (Mama Odie - Voice of Wisdom, Heihei - Created by the Vine)
type: bug
version: 0.1.3
status: planned
created: 2026-12-09
---

# 🐛 Plan 72: Lorcana: the bot finds no option (not even declining) for some optional "move damage" triggers and concedes (Mama Odie - Voice of Wisdom, Heihei - Created by the Vine)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:**
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [ ] Step 1: Write a reproduction test
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green## 🎯 Target Scope & Boundaries
- **Core objective:** Final fuzz (1,200 games): 41 games (3.4%) ended with the bot conceding because it found no candidate, not even a decline. 29 of them are an optional or mandatory "move damage" from a chosen character to a chosen opposing character: Panic - High-Strung Imp (5), Heihei - Created by the Vine (4), Lumpy - Hunny Druid (4), Mama Odie - Voice of Wisdom (2), Juju - Mama Odie's Companion (2), Belle - Untrained Mystic, Belle - Accomplished Mystic, Flit - Reflective Hummingbird, Alma Madrigal - Heart of the Family, Cheshire Cat - Inexplicable, Maleficent - Mistress of All Evil (1 each); second fuzz adds Mother Gothel - Vain Sorceress and more Juju, Heihei, Panic, Lumpy, Flit and Belle games (2086, 2102, 2125, 2650, 2652, 2677, 2699, 3216, 3223, 3230, 3244); seeds 10, 23, 89, 124, 191, 236, 246, 280, 298, 372, 464, 476, 513, 552, 573, 644, 784, 819, 840, 878, 944, 1151, 1155 and others. Replaying the saved snapshot gives 0 automated candidates while a human decline through resolveBag works. Minimal fixtures did not reproduce, so start from the snapshots (`.runs/diag5-*/snap-<seed>.json` on hp; regenerate with the diag harness). The other 12 concessions are a different shape, tracked in their own item.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `automation/planner.ts` (optional and move-damage candidate building), `lorcana-server.ts` takeAutomatedAction; harness `harness/zz-audit-snapreplay.test.ts` + diag (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/harness/zz-audit-snapreplay.test.ts (seeds 23, 10; snapshot captured by zz-audit-diag)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** both snapshots yield at least the decline candidate and the bot does not concede
- **Passes when:** a minimal fixture reproducing the cause is added
- **Passes when:** fuzz re-run over the 13 seeds: 0 concessions
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-bot-optional-move-damage-softlock` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [ ] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
- [ ] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
- [ ] Step 3: Fix on `fix/lorcana-bot-optional-move-damage-softlock`; move the repro into the card's or engine's own test file -> target: engine/card files
- [ ] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
- [ ] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
