---
id: 400
title: Bot match runner: paired games between two bots with a win rate, its error and an early stop
type: chore
version: 0.9.0
status: done
created: 2026-12-30
---

# Plan 400: Bot match runner: paired games between two bots with a win rate, its error and an early stop
> Type: chore · Target: v0.9.0

## 🎯 Target Scope & Boundaries
- **Core objective:** one command that plays two bots against each other on the same decks and seeds, from both seats, and prints the win rate, its standard error and the time per game. Every other bot item in v0.9.0 is accepted or refused with it. Starts from the probe used for the [research note](../notes/2026-12-30-bot-improvement-research-and-handoff.md).
- **In scope:** seat swap per seed; bots given by strategy id or strategy object; the 14 tournament lists of December 2026 (one per ink pair, `.roadmap/notes/bot-research/decks.json`) as the main set, generated curve decks as the second; several processes; one JSON line per pair so a broken run can continue; an early stop once the result is clear; counts per game of moves by family.
- **Out of scope:** changing any bot; browser use; tuning weights automatically.

## 🏗️ Architectural Blueprint
- **Files to create:** harness beside `audit-suite/harness/fuzz.test.ts` on `ink/audit-suite` (it must not reach fix branches or upstream PRs)
- **Files to modify:** the audit-suite README
- **Schema/interface changes:** none; uses `createLorcanaMatchTemplate` and `fastRollout` with a custom policy
- **Downstream impact:** none for the app

## ✅ Acceptance
- **Passes when:** a bot against itself scores exactly 0.500 with standard error 0
  > accepted: 2026-12-31 match.ts board-control v itself, 210 games: rate 0.5, se 0
- **Passes when:** it reproduces the ink-order result of the research note (0.66, within 3 standard errors) with the same variant and decks
  > accepted: 2026-12-31 real 0.6095 (0.0134), note 0.615; generated 0.6737 (0.0132), note 0.656 to 0.661
- **Passes when:** the early stop is checked by simulation: at most 5% false winners when both bots are equal
  > accepted: 2026-12-31 stats.test.ts: 20,000 simulated matches per setting, 5 pass 0 fail; worst setting within 5% plus 3 errors, after the limit was corrected for the number of matchups (first version gave 5.6%)
- **Fails if:** a game without a winner is dropped silently, or only one seat is played

## 🚶 Step-by-Step Checklist
- [x] Step 1: Move the probe into the audit suite with the self-play check -> target: audit-suite/harness
  > evidence: self-play 210 games: 0.5000, se 0, 0 undecided (2026-12-31)
- [x] Step 2: Deck set, processes, resume and early stop -> target: audit-suite/harness
  > evidence: stats.test.ts 5 pass 0 fail; killed after 12 s and resumed to 840 games; early stop after 210 games (2026-12-31)
- [x] Step 3: Reproduce the ink-order result and record the baseline table of all fair strategies -> target: this plan
  > evidence: ink rule 0.6095 (0.0134) on real decks; baseline table in the plan, 5,040 games, 0 undecided (2026-12-31)

## 📊 Results (2026-12-31, `ink/app` c51dac4fb, runner `ink/audit-suite` 65cd06d55)

Bots plan from public information. Win rate of the first bot, standard error in brackets, no game undecided.

| First bot | Second bot | Decks | Games | Win rate |
|---|---|---|---|---|
| board-control | board-control | real | 210 | 0.500 (0) |
| board-control + inkCurve | board-control | real | 840 | 0.610 (0.013) |
| board-control + inkCurve | board-control | generated | 800 | 0.674 (0.013) |
| aggressive | board-control | real | 1,680 | 0.425 (0.010) |
| best-deck-aware | board-control | real | 1,680 | 0.512 (0.013) |
| best-deck-aware | aggressive | real | 1,680 | 0.604 (0.016) |

A game takes about 3 s with 22 games running at once; a bot turn takes 12 ms (median), 90 ms (95th percentile).
