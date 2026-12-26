---
id: 100
title: Lorcana: draw, mill, gain-lore and lose-lore each-player switches still act in seat order instead of active player first (CR 6.7.5)
type: bug
version: 0.2.0
status: done
created: 2026-12-18
foundIn: 95
bugsFound: 102, 112
---

# 🐛 Plan 100: Lorcana: draw, mill, gain-lore and lose-lore each-player switches still act in seat order instead of active player first (CR 6.7.5)
> Type: bug · Target: v0.1.2

## 🔍 Symptom & Reproduction
- **Observed:** Verifier on BUG-95: draw-effect.ts:41-48, mill-effect.ts:38-45, gain-lore-effect.ts:43-50 (and lose-lore, gain-ink-drop string enum) read state.playerIds directly, so triggers from those effects queue in seat order; composed-effect-resolver.ts:2472 gain-lore replacement event uses selectedPlayerIds[0]. Also: shuffle-into-deck and return-random-from-inkwell with EACH_PLAYER now consume RNG active-first after BUG-95 (replays of old logs may diverge).
- **Expected:** CR 6.7.5 — when an each-player effect makes several players act, the active player acts first, then the others in turn order; the triggers those acts cause queue in that order.
- **Repro steps:** player two active plays an EACH_PLAYER draw / mill / gain-lore / lose-lore / gain-ink-drop effect with a "whenever you X" watcher on each side; the bag queues [player_one, player_two] instead of [player_two, player_one] (`lorcana-engine/src/testing/each-player-active-first.test.ts`).

## 🩺 Root Cause
- **Culprit:** the EACH_PLAYER / ALL_PLAYERS / OPPONENTS / EACH_OPPONENT switches in `draw-effect.ts`, `mill-effect.ts`, `gain-lore-effect.ts`, `lose-lore-effect.ts`, `gain-ink-drop-effect.ts` returned `state.playerIds` (seat order); the gain-lore replacement in `composed-effect-resolver.ts` used `selectedPlayerIds[0]` for every gaining player.
- **Why:** BUG-95 added the active-first ordering only to the each-player/each-opponent target selectors; these effect files carry their own switch. Fix: shared `resolvePlayersActiveFirst(ctx)` in `target-resolver.ts`, used by all five switches; gain-lore replacement runs once per gaining player, after the blocked check.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-19 each-player-active-first.test.ts 7/7: draw, mill, gain-lore, lose-lore, gain-ink-drop each-player and EACH_OPPONENT/OPPONENTS (3 players) queue active player first
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-19 verifier reverted src to 90812f33b: all 5 each-player tests fail with [player_one, player_two]; EACH_OPPONENT/OPPONENTS fail against old gain-lore-effect.ts
- **Fails if:** single-OPPONENT order, final lore / deck / hand totals, or the engine/card suites or fuzz regress against the stack baseline.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: each-player-active-first.test.ts: 5 failing tests before the fix ([player_one, player_two]) (2026-12-19)
- [x] Step 2: Apply the fix
  > evidence: ff9c014ac + a867ac730: resolvePlayersActiveFirst in 5 effect switches; per-player gain-lore replacement after blocked check; 7/7 focused (2026-12-19)
- [x] Step 3: Verify suite is green
  > evidence: fix/lorcana-each-player-effects-active-first a867ac730 (2 commits on BUG-95 90812f33b): engine 2 fail = upstream, cards 36 = upstream, 0 new; tsc clean; fmt+lint clean. Stack ink/app 59c2a6285: engine 1553/1, cards 11022/7, 0 new vs 5ce1b4726; tsc 3/3; repro 0 regression; fuzz 2000x1200 1200/1200 winners GATE PASS. Verifier (sonnet) CONFIRMED; MED finding (replacement before blocked check) fixed in a867ac730. (2026-12-19)
- [x] Step 4: Fix: Lorcana: checkLoreWinCondition picks the first player in G.lore seat order when several players reach the lore goal at once, instead of the CR 1.8.4 turn-order rule -> target: TBD
  > evidence: already fixed on ink/app by 198897590 per the official Donald Duck - Flustered Sorcerer ruling (active player first); ruling recorded; no change on the BUG-100 branch; game-state-check tests green in stack suite 1553/1 (2026-12-19)

## 🐞 Found during build

- Step 4: Lorcana: checkLoreWinCondition picks the first player in G.lore seat order when several players reach the lore goal at once, instead of the CR 1.8.4 turn-order rule (2026-12-19) — observed: Found during BUG-100: checkLoreWinCondition iterates G.lore keys (seat order). If one effect takes both players to 20+ lore, the winner is whoever is seated first, regardless of which player is active. CR 1.8.1/1.8.4 apply game-state results in turn order. Needs a CR check of the simultaneous-win rule before any fix.

## ⚖️ Rulings

- **Ruling (2026-12-19, engine-coder):** Simultaneous lore wins: CR 1.8.4 — 'If multiple conditions are met by multiple players during a game state check, a single game state check occurs and each player's results occur in turn order.' CR 2.1.3 — turn order begins with the starting player. So when several players reach the lore goal in one check, the first in turn order from the STARTING player wins (not the active player; CR 6.7.5 is about effect resolution only). The lorcana-rules skill index line claiming 'active player wins' (02-gameplay.md, citing 2.4.1) is wrong. checkLoreWinCondition iterates G.lore in seat order, which is correct only when seat 1 started.
- **Ruling (2026-12-19, engine-coder):** CORRECTION to the previous ruling: an official ruling (Archazia's Island release notes, Donald Duck - Flustered Sorcerer) says simultaneous lore wins go to 'whichever is first in turn order starting from the active player'. That ruling governs; the starting-player reading of CR 1.8.4/2.1.3 is withdrawn. ink/app already implements it (198897590, uses G.matchRules, stack-only). Step 4 needs no change on the BUG-100 branch; the experimental starting-player commit 37388a3dd was discarded.
- **Ruling (2026-12-19, engine-coder):** CORRECTION to the 2026-12-19 correction: the Donald Duck - Flustered Sorcerer answer comes from LorcanaJudges.com 'Unofficial' Archazia's Island set notes (UNOFFICIAL_Archazia_s_Island_Set_Notes_251019_161243.md:159), not an official ruling. Official CR 2.2.0 1.8.4 says only 'in turn order' and 2.1.3 starts turn order at the starting player. The active-player reading on ink/app (198897590) stays as an UNCONFIRMED community reading; owner must confirm (or an official ruling must be found) before any upstream PR cites it. Also: the multi-player rule is CR 6.7.6 in CR 2.2.0 (6.7.5 in 2.0.1); behaviour unchanged.
- **Ruling (2026-12-25, agent):** Citation update: "active player first" is CR 6.7.6 and 6.7.6.1 in version 2.3.0, not 6.7.5. The answer is unchanged. Who wins a lore tie stays without an official answer; see .roadmap/notes/rulings.md.
