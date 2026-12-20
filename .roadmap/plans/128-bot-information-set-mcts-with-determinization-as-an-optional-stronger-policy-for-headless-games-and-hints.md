---
id: 128
title: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints
type: feature
version: 0.4.0
status: active
created: 2026-12-19
---

# Plan 128: Bot: information-set MCTS with determinization as an optional stronger policy for headless games and hints
> Type: feature · Target: v0.4.0
> Spec: [notes](../notes/2026-12-19-bot-information-set-mcts-with-determinization-as-an-optional-stronger-policy-for-headless-games-and-hints.md)

## 🎯 Target Scope & Boundaries
- **Core objective:** an opt-in information-set MCTS policy with determinization for headless games and move hints. At each decision it samples hidden information (opponent hand, deck order) consistent with the acting seat's view, searches the legal moves with rollouts (`fast-rollout.ts`), and picks the move with the most visits. Strength is set by an iteration budget. App handoff 2 ask 1: the greedy policy misplays deck plans (inks away location payoffs, skips must-quest), so goldfish and gauntlet runs undervalue whole archetypes.
- **Out of scope:** changing the default policy or its choices; network or model calls; copying anything from third-party engines (several have no licence; ideas only, never cited in upstream PRs, public changelogs or app copy); the must-quest planner fix itself (#114).

## 🏗️ Architectural Blueprint
- **Files to create:** `submodules/lorcana/packages/lorcana/lorcana-engine/src/automation/ismcts-policy.ts` and its test file.
- **Files to modify:** the headless policy option and `fast-rollout.ts` (a policy kind only if needed), `src/index.ts` (additive exports).
- **Schema/interface changes:** additive only: a new policy option such as `{ kind: "ismcts", iterations, seed }`. The default stays greedy.
- **Downstream impact:** the app can opt in for headless gauntlets and hints after a pin move under its RULES.md. High-risk area (planner and bot): a verifier pass on every step.

## ✅ Acceptance
- **Passes when:** with no policy option, seeded games are byte-identical to before (same moves, same telemetry) on a fixed seed set.
- **Passes when:** the same seed and the same iteration budget give the same move sequence twice; no `Math.random` or clock reads.
- **Passes when:** determinization never reads hidden cards: a test swaps the opponent's hidden cards between two runs with the same seen state and the same seed, and the first decision is the same.
- **Passes when:** a paired-seed gauntlet (same seeds, same decks, ISMCTS vs greedy, both seats) reports the win rate with a confidence interval and the per-game wall time at two iteration budgets; results are recorded in a note.
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
- **Passes when:** the gauntlet includes the amber-emerald "Dogs" (Lady/Tramp) list the app names as undervalued by greedy (app research checks 2026-12-19, item 3), and the note reports its win rate under both policies.
- **Fails if:** the default policy changes behaviour, any public name is renamed or removed, or the policy is not deterministic under a seed.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Tests: default policy unchanged, seeded determinism, no hidden-card reads -> target: ismcts-policy.test.ts
  > evidence: tests (a) default pinned rollouts/state/telemetry for random+first x 2 seeds, (b) same seed+budget twice incl. timed match, (c) hidden swap across hand/inkwell/deck both seats -> same sample + decision, (d) real server unchanged; fivem: ismcts-policy + fast-rollout + mulligan + headless-match 38 pass / 0 fail; check-types 0 errors; vp fmt/lint clean; executor (opus) implemented, verifier (sonnet) PARTIAL -> 5 fixes, mutation checks fail as expected; ink/app adc57a656 (2026-12-20)
- [x] Step 2: Determinization of the acting seat's view (sample hidden zones from the cards it does not know) -> target: ismcts-policy.ts
  > evidence: determinizeLorcanaStateForActor: unseen pool per owner from deck list minus actor-visible cards, sorted, seeded deal into hidden slots keeping sizes; projected metadata only; fivem: ismcts-policy + fast-rollout + mulligan + headless-match 38 pass / 0 fail; check-types 0 errors; vp fmt/lint clean; executor (opus) implemented, verifier (sonnet) PARTIAL -> 5 fixes, mutation checks fail as expected; ink/app adc57a656 (2026-12-20)
- [x] Step 3: Search loop with an iteration budget over the legal moves, using fast rollouts -> target: ismcts-policy.ts
  > evidence: chooseIsmctsMove: per-iteration fresh determinized copy (own matchID), UCB1 C=1.4 at root incl. pass, seeded runFastRollout playouts, reward win/loss or lore heuristic, most visits; iterations validated; fivem: ismcts-policy + fast-rollout + mulligan + headless-match 38 pass / 0 fail; check-types 0 errors; vp fmt/lint clean; executor (opus) implemented, verifier (sonnet) PARTIAL -> 5 fixes, mutation checks fail as expected; ink/app adc57a656 (2026-12-20)
- [x] Step 4: Wire it in as an opt-in headless policy option and export it -> target: headless options, src/index.ts
  > evidence: FastRolloutPolicy {kind:"ismcts"} handled in LorcanaServer.fastRollout; index.ts exports chooseIsmctsMove + Ismcts* types + FastRolloutIsmctsPolicy (additive); fivem: ismcts-policy + fast-rollout + mulligan + headless-match 38 pass / 0 fail; check-types 0 errors; vp fmt/lint clean; executor (opus) implemented, verifier (sonnet) PARTIAL -> 5 fixes, mutation checks fail as expected; ink/app adc57a656 (2026-12-20)
- [ ] Step 5: Paired-seed gauntlet against greedy at two budgets; record the results in a note -> target: .roadmap/notes/
- [ ] Step 6: Suites against the baseline; hand the SHA to the app -> target: test box

## 📚 Sources
- App handoff 2 (2026-12-19): /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff-2.md, ask 1.
