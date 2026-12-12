---
id: 88
title: Lorcana: headless sim speedups for the app's CPU sim corpus (#1323) and swap gauntlet (#1326): headless option, reusable match template, per-game telemetry summary
type: feature
version: 0.1.1
status: done
created: 2026-12-12
---

# Plan 88: Lorcana: headless sim speedups for the app's CPU sim corpus (#1323) and swap gauntlet (#1326): headless option, reusable match template, per-game telemetry summary
> Type: feature · Target: v0.1.1

## 🎯 Target Scope & Boundaries
- **Source:** app request (2026-12-12) for v1.1.5 Deck ML CPU sim corpus (app #1323, `scripts/ml/sim-corpus.ts`) and chat-v2 swap gauntlet (app #1326): nightly batches of 20-40 headless bot-vs-bot games per archetype pair plus 50-rollout goldfish sims on CPU. Owner asked for it to ship with v0.1.1.
- **Core objective:** three opt-in, behaviour-neutral additions to `@tcg/lorcana-engine`:
  1. **Headless mode:** an option (engine init and/or rollout) that skips every per-move piece of non-rules work: the post-move board summary (app #1277, already gated behind debug logging since FEAT-82 7c66366eb; verify nothing else projects the board per move), patch capture, UI projection caches and any other per-move derived views. Same game, fewer cycles.
  2. **Reusable match template:** pre-parse the card catalog and a deck pair once (static resources, definition index, card-derived data) and start many seeded games from it inside one worker thread, resetting match state without re-hydrating card definitions.
  3. **Per-game telemetry summary:** a compact struct from the headless runner: `winner`, `totalTurns`, `turn4Lore` per player, `inkStallTurns` per player, and per card definition `seen / played / inked / deadInHand` counts, so the app does not walk full move logs.
- **Out of scope:** any rules change; default behaviour of existing APIs (`takeAutomatedActionForCurrentActor`, `fastRollout` without the new options); the app's worker wiring; bot strategy quality (BUG-72/73/76/77 stay separate).
- **Base:** the app stack `ink/app-stack-2026-12-11` at `a95906d9b` (it carries FEAT-82 `fastRollout`, which upstream does not have). Branch `feat/lorcana-headless-sim`, then cherry-picked onto the stack. Fork-only, like FEAT-82.

## 🏗️ Architectural Blueprint
- **Files (expected):** `lorcana-engine/src/lorcana-server.ts`, `lorcana-engine-base.ts` (headless flag; skip per-move derived work), `engine-initialization.ts` (template from pre-built static resources), new `automation/headless-match.ts` (template + game runner + telemetry), `automation/fast-rollout.ts` (telemetry hook), exports in `src/index.ts`, tests beside them.
- **Telemetry semantics (to settle in step 1 and record as a ruling):** `seen` = copies that entered the player's hand (opening hand and draws) at least once; `played` = copies moved from hand to play/discard by a play move (characters, items, locations, actions, songs); `inked` = copies put into the inkwell from hand; `deadInHand` = copies in hand at game end that were never played or inked. `turn4Lore` = lore at the end of each player's own 4th turn (undefined when not reached). `inkStallTurns` = own turns where the player held at least one inkable card but did not ink. Counts per definition id, per player.
- **Hidden information:** `fastRollout`'s result keeps its no-card-identities contract; the telemetry is a separate opt-in for self-play sims where the caller owns both decks, documented as such.
- **Downstream impact:** public exports the app imports (high-risk: public contract). Verifier on every step.

## ✅ Acceptance
- **Passes when:** a seeded game run headless ends in the same final state (fingerprint), winner and turn count as the same seed run without the headless option, over many seeds with real cards (test)
  > accepted: 2026-12-12 automation/headless.test.ts 25 pass (mock, 10 seeds x random/first) + lorcana-cards headless-sim.test.ts 10 pass (real cards, 5 seeds x random/strategy): identical fingerprint, winner, turn, stateID (hp 2026-12-12)
- **Passes when:** N games started from one match template equal N games each built from scratch with the same seeds (state fingerprint per game), and the template does not rebuild card definitions per game (test + bench)
  > accepted: 2026-12-12 headless-match.test.ts: template games == fresh games per seed (fingerprint), interleaved independent, static resources built once (cards.has spy); cards headless-template.test.ts pass; bench create 1.8 ms either way, setup 10.8 vs 10.2 ms (hp 2026-12-12)
- **Passes when:** the telemetry summary matches a slow reference computed from the move log / zone walk for seeded games (test), and `fastRollout` without telemetry still carries no card identities
  > accepted: 2026-12-12 game-telemetry.test.ts + cards headless-telemetry.test.ts: telemetry == independent zone-walk reference (mock+real, shift banished at once, free play, ink stalls>0); fast-rollout.test.ts "no card identities" still passes (hp 2026-12-12)
- **Passes when:** a bench on hp (docker `--cpus 1`, real decks) reports per-game time before/after for bot-vs-bot to game end and 50 goldfish rollouts
  > accepted: 2026-12-12 hp --cpus 1 real decks p50/game: 50 goldfish to T10 406.6 (per-game normal) / 419.7 (template+headless) / 416.5 ms (+telemetry); 20 full games 2587 / 2558 / 2132 ms; headless vs normal same branch -1.3% full, -2.7% goldfish (2026-12-12)
- **Passes when:** full engine + card suites and check-types on hp show no new failure against the stack baseline (engine 1448/1, cards 10881/7, tsc 0), and the CHORE-38 repro and fuzz gates pass on the new stack head
  > accepted: 2026-12-12 stack fd9638fe8: engine 1500/1 (#241), cards 10897/7, tsc 0/0, no new failures vs 1448/1, 10881/7; repro 196 pass 41 known 0 regression; fuzz 1200 GATE PASS and every per-seed report line identical to the a95906d9b run (fuzz-stk11.out diff: only the since-reclassified snapshot-version lines) (2026-12-12)
- **Fails if:** any rules outcome or default behaviour of an existing API changes, or the fuzz gate shows a game that plays out differently from `a95906d9b`

## 🚶 Step-by-Step Checklist
- [x] Step 1: Measure on hp at a95906d9b where per-game and per-move time goes (game setup: catalog, static resources, engine init, pre-game; per move: execute, derived rebuilds, projections, patches, debug summary) and settle the telemetry semantics -> target: ruling with numbers
  > evidence: hp --cpus 1 real cards: setup ~7ms/game (chooseFirstPlayer 4.7), bot game random 1.76s/strategy 3.3s, goldfish 50x to T10 ~20s; headless prototype A/B n=30 -14% goldfish / -8.6% full game, outcomes identical; profile: processCommand 50-70%, getTurnNumber judge projection 6.8% (2026-12-12) (2026-12-12)
- [x] Step 2: Headless option with a seeded equality test against the normal path -> target: lorcana-engine-base.ts, lorcana-server.ts
  > evidence: feat/lorcana-headless-sim 40927c2ab + 2d1a17b83: hp headless.test.ts+fast-rollout 33 pass 0 fail; cards headless-sim.test.ts 10 pass (real cards, headless==normal fingerprint/winner/turn/stateID); engine full 1473/1 (#241 baseline +25 new); tsc 0; verifier CONFIRMED (default path unchanged, nothing rules-relevant skipped; nits fixed: undoable false, seeds 10->5). Bench p50 -1.3% full game / -2.7% goldfish vs non-headless on same branch (2026-12-12) (2026-12-12)
- [x] Step 3: Reusable match template with per-seed equality tests against fresh games -> target: automation/headless-match.ts, engine-initialization.ts
  > evidence: feat/lorcana-headless-sim 2490b989e + 0291830cd: createLorcanaMatchTemplate; static-resource reuse explicit opt-in (reuseStaticResources), default/harness path rebuilds as before (test); hp headless-match tests pass (template==fresh fingerprints, interleaved games independent, resources built once); verifier PARTIAL -> fixes applied (opt-in, timeouts); engine full 1500/1 (#241), tsc 0 both (2026-12-12) (2026-12-12)
- [x] Step 4: Per-game telemetry summary from the headless runner with a reference test -> target: automation/headless-match.ts, fast-rollout.ts
  > evidence: feat/lorcana-headless-sim ff5d3fc42 + fd9638fe8: createGameTelemetryCollector + template.runGame telemetry; onGameEvents hook (bag drains included, throwing listener isolated); hp engine 60 pass (telemetry==zone-walk reference, game unchanged, shift banished at once counted played, free play from hand counted), cards 6 pass 20.7s (real cards incl. inkStallTurns>0); verifier PARTIAL -> fixed per-category invariant, shift gap; fastRollout no-identity test still passes (2026-12-12) (2026-12-12)
- [x] Step 5: Full suites, check-types, CHORE-38 repro + fuzz gates and the bench on hp -> target: suite run
  > evidence: stack fd9638fe8 on hp: engine 1500 pass / 1 fail (#241), cards 10897 / 7 (generate-legacy-card-map env-only), tsc 0/0, no new failures vs stack baseline 1448/1, 10881/7; repro gate 240: 196 pass, 41 known-fail, 0 regression (same as a95906d9b); fuzz 1200 GATE PASS, 47 concessions + same 9 action-limit seeds as a95906d9b; bench --cpus 1: goldfish p50 ~407-420 ms either way, full game 2587 -> 2558 ms (template+headless) / 2132 ms with telemetry run (noise-level) (2026-12-12) (2026-12-12)
- [x] Step 6: Push the branch, land it on ink/app-stack-2026-12-11, write the app handoff with the full SHA -> target: .roadmap/notes/
  > evidence: pushed origin feat/lorcana-headless-sim and ink/app-stack-2026-12-11 at fd9638fe821792103edb1994b5c3ec68e1b36d56; handoff .roadmap/notes/2026-12-12-feat-88-app-1323-1326-return-handoff.md (copy /Users/jp/Desktop/Dev/handoff-2026-12-10-v110/TCG-ENGINES-1323-1326-RETURN.md) (2026-12-12) (2026-12-12)

## ⚖️ Rulings
- **Ruling (2026-12-12, owner):** Owner asked on 2026-12-12 for this app request to ship with v0.1.1. Base on the app stack ink/app-stack-2026-12-11 a95906d9b (fastRollout exists only there), fork-only like FEAT-82; no upstream PR.
- **Ruling (2026-12-12, owner):** Step 1 design (from hp measurements, --cpus 1, real cards): (1) headless = opt-in `headless: true` on LorcanaEngineInit that skips packet animations, recordMoveTransition (no undo/turn-start checkpoints) and state broadcast; getTurnNumber/getWinner read ctx.status directly instead of building a judge projection (same values, done for all callers). Measured ceiling -8..-14%; rules work (processCommand 50-70%) dominates. (2) Template: createLorcanaMatchTemplate holds the catalog, cardsMaps and immutable static resources and wires staticResources injection through LorcanaEngineInit/ServerEngine/MatchRuntime; per-game engine saving is small (~0.3-1.2 ms of ~7 ms setup), main value is the app skipping its own hydration. (3) Telemetry via an opt-in game-event sink on MatchRuntime.publishGameEvents (cardsDrawn/CARDS_DRAWN, cardPlayed, cardInked, turnPassed, GAME_ENDED) plus state reads at turn change; semantics as in the plan blueprint, inkStallTurns = own turns that ended with no ink while an inkable card was in hand. Out of scope here: memoizing buildStaticEffectRegistry per (stateID, staticEffectsVersion) (largest win, ~15-20%, but shared rules cache: separate item).
