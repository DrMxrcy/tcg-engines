---
id: 73
title: Lorcana: the bot can move a character between two locations thousands of times in one turn (fuzz seed 897)
type: bug
version: 0.1.3
status: done
created: 2026-12-09
---

# 🐛 Plan 73: Lorcana: the bot can move a character between two locations thousands of times in one turn (fuzz seed 897)
> Type: bug · Target: v0.1.3

## 🔍 Symptom & Reproduction
- **Observed:** Fuzz bots hit the 2,500-action limit moving one character back and forth between two copies of a free location. On ink/app 6e21c5f41: seeds 2524 (Carl Fredricksen - Loving Husband, Sugar Rush Speedway - Starting Line x2) and 2808 (Daisy Duck - Donald's Date), first-fuzz seeds 897 and 1035 (two Carl's House - Flying High); seeds 379, 480, 541 already end in a winner. The other 7 action-limit seeds are Desperate Plan (BUG-76).
- **Expected:** the bot passes or does something else once only copy-to-copy moves remain; engine legality unchanged (CR 4.7.1-4.7.3 allow any number of moves).
- **Repro steps:** fuzz seeds above on the stack; lorcana-engine/src/automation/automated-actions.test.ts (two copies of a free location: no copy-to-copy candidate; the bot passes the turn).

## 🩺 Root Cause
- **Culprit:** lorcana-engine/src/automation/planner.ts enumerateMoveCharacterToLocationCandidates.
- **Why:** it offered every character x location pair, and the planner takes its best candidate and passes only when none is left, so a free move was always available; the server's deadlock tracker only watches blocked turns.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-17 fuzz 1200 on ink/app+fix: action-limit seeds 2524 and 2808 now end in a winner; diag 897 and 1035 winner (137 actions); 379/480/541 unchanged winners
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-17 automated-actions.test.ts on 6de59de1: 'expect(destinationsFor(moverId)).toEqual([otherDockId])' got '+ "t000003"' and 'Expected: 2 Received: 1' (turn never passes); 2/2 pass on fix 2a837d183
- **Fails if:** a move to a different location, or by a character not at a location, stops being offered, or engine move legality changes

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: automated-actions.test.ts on 6de59de1: 'expect(destinationsFor(moverId)).toEqual([otherDockId])' got '+ "t000003"' and 'Expected: 2 Received: 1' (turn never passes); 2/2 pass on fix 2a837d183 (2026-12-17)
- [x] Step 2: Apply the fix
  > evidence: fix/lorcana-bot-free-move-loop 2a837d183: planner.ts +26, test +81; src/automation 175/0; move-character-to-location.test.ts 3/0; tsc engine/cards 0 (2026-12-17)
- [x] Step 3: Verify suite is green
  > evidence: fivem: fix branch engine 1373/2 cards 10537/36 vs upstream 1371/2, 10537/36: 0 new failures; stack cc57a8d40 (= ebc122d49 tree) engine 1519/1 cards 10969/7: 0 new; tsc 0 x3 (2026-12-17)

## 🎯 Target Scope & Boundaries
- **Core objective:** Final fuzz: 5 of 1,200 games (seeds 379, 480, 541, 897, 1035) hit the 2,500-action limit because the bot moved one character back and forth between two copies of the same location. The moves are legal and free (Jolly Roger - Hook's Ship lets Pirates move free, Carl's House - Flying High has move cost 0, Ring of Stones - Place of Legends twice with Ursula - Deal Maker and Boun - Precocious Entrepreneur), with 0 ink left. Not the Raksha discount bug. The planner has no no-progress guard: it keeps choosing a move that changes nothing useful. Decide whether the fix belongs in the planner (skip a move back to a location the character just left this turn) or the deadlock detector.
- **Out of scope:** other cards or rules than named here unless the same root cause covers them (list those in a ruling); the app; anything sent upstream without the owner's OK.
- **Found by:** the 2026-12-09 engine audit (CHORE-37), evidence in `.roadmap/notes/audit-2026-12-09/README.md`.

## 🏗️ Architectural Blueprint
- **Files:** `automation/planner.ts`, `automation/deadlock.ts`, move-to-location (engine paths under `submodules/lorcana/packages/lorcana/lorcana-engine/src/`, cards under `lorcana-cards/src/cards/`)
- **Repro (fails on 78dab91a0, controls pass):** `.roadmap/notes/audit-2026-12-09/repro/harness/zz-audit-diag.test.ts (FUZZ_SEEDS=897)`
- **Downstream impact:** the app's games and bots on the next pin; the audit regression suite flips this item's repro to passing.

## ✅ Acceptance
- **Passes when:** seeds 379, 480, 541, 897 and 1035 finish without the action limit
- **Passes when:** a repeated-move guard (if needed) does not stop legal different moves
- **Passes when:** the repro test fails before the fix and passes after, on `fix/lorcana-bot-free-move-loop` cut from upstream main
- **Passes when:** focused tests and `check-types` are green, and the full card and engine suites on hp show no new failure against the stack baseline (cards 7 environment-only, engine 1)
- **Fails if:** any other card changes behaviour without being listed in a ruling, or a public export the app imports changes shape

## 🚶 Step-by-Step Checklist
- [x] Step 1: Re-run the repro on the current stack and confirm it still fails for the stated reason -> target: hp run, ruling
  > evidence: fivem ink/app 6e21c5f41 fuzz harness tail: seed 2524 'moveCharacterToLocation Carl Fredricksen - Loving Husband | Sugar Rush Speedway - Starting Line' x16, 2808 Daisy Duck same; diag 897/1035 Carl's House copies loop; 379/480/541 winner; other 7 action-limit seeds pending Desperate Plan (BUG-76) (2026-12-17)
- [x] Step 2: Find the root cause and census every card sharing it -> target: ruling on this item
  > evidence: root cause planner.ts enumerateMoveCharacterToLocationCandidates (~2884) offers every pair, planner never passes while a free move exists; census + decision in ruling 2026-12-17 (2026-12-17)
- [x] Step 3: Fix on `fix/lorcana-bot-free-move-loop`; move the repro into the card's or engine's own test file -> target: engine/card files
  > evidence: fix/lorcana-bot-free-move-loop 2a837d183: planner.ts +26, test +81; src/automation 175/0; move-character-to-location.test.ts 3/0; tsc engine/cards 0 (2026-12-17)
- [x] Step 4: Full card + engine suites and check-types on hp; record before/after counts -> target: suite run
  > evidence: fivem: fix 1373/2, 10537/36 (0 new vs upstream); stack +fix engine 1519/1 cards 10969/7 (0 new); tsc 0; repro 240/218/19, 0 regression; fuzz 1200 GATE PASS: action-limit 9 -> 7 (2524, 2808 gone), concessions 13 unchanged (2026-12-17)
- [x] Step 5: Cherry-pick (-x) onto the app stack and add to the next app handoff note -> target: `.roadmap/notes/`
  > evidence: ink/app 6e21c5f41 -> ebc122d49 (cherry-pick -x of 2a837d183, tree identical to the gated cc57a8d40) pushed with fix/lorcana-bot-free-move-loop; handoff .roadmap/notes/2026-12-17-v0.1.3-pin-candidate.md (2026-12-17)

## ⚖️ Rulings

- **Ruling (2026-12-17, agent):** Planner guard (not engine, not deadlock detector): a character already at a location is not offered a move to another copy of the same location card (match on name+version, so promo reprints count). Engine legality unchanged (CR 4.7.1-4.7.3: moves legal, no per-turn limit; 4.7.2 same-location check already in the validator). Rejected: 'skip a move back this turn' (needs new state), move-cost guard (would block Starting Line -> Finish Line), server memory detector (not in the snapshot). Behaviour change accepted: the bot no longer moves copy-to-copy even when a once-per-turn 'moves to a location' trigger would fire (location: Vine Entrance, Ring of Stones, Port Authority, Merlin's Shop and Smithy, Central Station; character: Taffyta Muttonfudge, Cubby, Heihei, Peter Pan - Lost Boy Leader, Goofy - Set for Adventure, Arthur, Kit Cloudkicker); small value, deliberate. Census of free/cheap moves: Carl's House - Flying High, Sugar Rush Speedway - Starting Line (cost 0); Jolly Roger - Hook's Ship (+p1-027), Ring of Stones, Pizza Planet - Spaceport, The Sorcerer's Tower, Sherwood Forest (free for some); Map of Treasure Planet, Raksha, RLS Legacy (cheaper). Known gap (not seen in 1,400+ fuzz games): two different free locations can still loop; parked as an idea. Verifier (sonnet) PARTIAL: guard correct, fail-before confirmed by reverting planner.ts, gap confirmed by probe.
