---
id: 72
title: Lorcana: the bot finds no option (not even declining) for some optional "move damage" triggers and concedes (Mama Odie - Voice of Wisdom, Heihei - Created by the Vine)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
---

# 🐛 Plan 72: Lorcana: the bot finds no option (not even declining) for some optional "move damage" triggers and concedes (Mama Odie - Voice of Wisdom, Heihei - Created by the Vine)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** Fuzz bots concede on optional two-target move-damage triggers (Heihei - Created by the Vine, Panic, Lumpy, Mama Odie, Juju, Belle, Flit, ...): 0 automated candidates, not even decline. Seed 10 on ink/app 0036b8df8 (fivem diag): two Heihei BOTANICAL REMEDY triggers, 5 own characters; planner diagnostic `overflow-skip ... cap 16 actual 17` then `cands 0`; a human decline (`resolveOptional: false`) validates.
- **Expected:** the bot always gets at least the decline candidate for an optional trigger and never concedes while a legal answer exists.
- **Repro steps:** diag harness seed 10 on the stack; `013/characters/054-heihei-created-by-the-vine.test.ts` (6 own characters / no foe; 3 per side).

## 🩺 Root Cause
- **Culprit:** `lorcana-engine/src/automation/planner.ts` `cartesianProduct`.
- **Why:** past its cap it returned `{ overflow: true, values: [] }`, so its callers (resolution variants, activateAbility cost selections) built no candidates even though their diagnostic says "keeping the first combinations". Optional effects double their target pairs (decline/accept), so any optional with two or more targets overflowed on a board of 6+ characters.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-17 fivem diag seed 10 on ink/app+fix: concede (cands 0) -> winner; snapshot replay cands 0 -> 16 incl. decline; fuzz 1200: concessions 46 -> 13, none new
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-17 013/characters/054-heihei-created-by-the-vine.test.ts: 2 tests fail on 6de59de1 ('Expected: "resolveBag" Received: undefined'), 3/3 pass on c4b1ee6b7 and on ink/app 6e21c5f41
- **Fails if:** a previously green card or engine test fails, or the decline candidate can be lost to the cap

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: fix/lorcana-bot-optional-move-damage-softlock c4b1ee6b7 on 6de59de1: Heihei test file 2 tests fail before ('Expected: "resolveBag" Received: undefined'; 'Expected: true Received: false'), 3/3 pass after; engine src/automation 173/0; tsc engine/cards 0 (2026-12-17)
- [x] Step 2: Apply the fix
  > evidence: fix: fix/lorcana-bot-optional-move-damage-softlock c4b1ee6b7 on 6de59de1: Heihei test file 2 tests fail before ('Expected: "resolveBag" Received: undefined'; 'Expected: true Received: false'), 3/3 pass after; engine src/automation 173/0; tsc engine/cards 0 (2026-12-17)
- [x] Step 3: Verify suite is green
  > evidence: fivem suites: upstream 6de59de1 engine 1371/2 cards 10537/36 -> fix 1371/2, 10540/36, 0 new failures; stack 0036b8df8 1517/1, 10966/7 -> +fix 6e21c5f41 1517/1, 10969/7, 0 new; tsc 0 x3; repro 240/218/19 0 regression; fuzz 1200 GATE PASS, concessions 46 -> 13 (0 new), same 9 action-limit seeds (2026-12-17)

## 🎯 Target Scope & Boundaries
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
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: fivem wt-stack 0036b8df8 diag (hp offline): seed 10 concede, snapshot replay 'overflow-skip ... cap 16 actual 17' -> cands 0; human decline validates; seed 124 concede (Juju, cause B); seeds 23/89/191 end in a winner (2026-12-17) (2026-12-17)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: root cause planner.ts cartesianProduct overflow returned empty values (both callers); census + cause B in ruling 2026-12-17; verifier (sonnet) PARTIAL: truncation correct, decline survives in a 1-40 target sweep, activateAbility change needs ruling (recorded) (2026-12-17)
- [x] Step 3: Fix on `fix/lorcana-bot-optional-move-damage-softlock`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-bot-optional-move-damage-softlock c4b1ee6b7 on 6de59de1: Heihei test file 2 tests fail before ('Expected: "resolveBag" Received: undefined'; 'Expected: true Received: false'), 3/3 pass after; engine src/automation 173/0; tsc engine/cards 0 (2026-12-17)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: fivem suites: upstream 6de59de1 engine 1371/2 cards 10537/36 -> fix 1371/2, 10540/36, 0 new failures; stack 0036b8df8 1517/1, 10966/7 -> +fix 6e21c5f41 1517/1, 10969/7, 0 new; tsc 0 x3; repro 240/218/19 0 regression; fuzz 1200 GATE PASS, concessions 46 -> 13 (0 new), same 9 action-limit seeds (2026-12-17)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app fast-forwarded 0036b8df8 -> 6e21c5f41 (cherry-pick -x of c4b1ee6b7) and pushed with fix/lorcana-bot-optional-move-damage-softlock; handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md; stack gates in step 7 (2026-12-17)

## ⚖️ Rulings

- **Ruling (2026-12-17, agent):** Cause A (fixed): automation/planner.ts cartesianProduct returned {overflow:true, values:[]} past its cap (16), so optional two-target effects (optional move-damage: Heihei - Created by the Vine, Panic, Lumpy, Mama Odie x2, Mama Odie - Solitary Sage, The Nokk, Cheshire Cat - Inexplicable, Violet Parr, Amethyst Coil, Mystical Tree, Mother Gothel - Vain Sorceress, Maleficent - Mistress of All Evil, Magica De Spell, Belle x2, Flit; any optional with 2+ targets on a big board) had 0 bot candidates, not even decline; now keeps the first cap combinations, decline survives (optional group last). Also changes activateAbility cost-selection products past 16: first 16 kept instead of none, so the bot may now activate abilities it silently skipped (accepted, matches the planner's own 'keeping the first combinations' message; illegal ones still rejected by validation). Cause B (not fixed here, new item): mandatory Juju - Mama Odie's Companion with no legal pair softlocks on the stack only (stricter validator from fork PR #1 branch, de7debdab); a human cannot resolve it either. Audit repro bot/b1 'damaged-own,no-foe' still fails at its setup line (stack never queues the trigger with no opposing character, bag 0 not 1) on base and fix alike: no softlock possible there; repro kept known-fail. Seeds 23, 89, 191 no longer reproduce with the diag deck builder (end in a winner); seed 10 reproduced and fixed.
