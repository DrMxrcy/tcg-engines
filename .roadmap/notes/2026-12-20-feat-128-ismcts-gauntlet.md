# FEAT-128 ISMCTS gauntlet (2026-12-20)

Engine: ink/app 1bdeac5bc (`chooseIsmctsMove`, root-level ISMCTS with determinization). Run on fivem (WSL, 32 cores), 3 processes in parallel, 31 minutes wall.

## Setup
- Paired seeds: for each matchup and seed, the same decks and the same rules seed are played three ways: greedy vs greedy, ISMCTS as player one vs greedy, greedy vs ISMCTS as player two. Player one always goes first (a seat/first-player confound the paired design does not remove; both seats are covered for ISMCTS).
- Greedy = the normal bot: the first candidate under `ordering: "strategy"`. ISMCTS = `chooseIsmctsMove(server, { iterations, seed })` with 6-turn seeded random playouts.
- Budgets: 2 and 8 iterations per decision. 3 matchups x 8 seeds x (1 greedy + 2 seats x 2 budgets) = 120 games, all decided (none hit max steps).
- Decks: player one is an **approximation** of the app's amber-emerald "Dogs" (Lady/Tramp, MetaCluster b0612306): every implemented amber/emerald dog character, Lady and Tramp first, 4 copies, filled with the cheapest inkable amber/emerald characters. The cluster's real list was not available (the app's local dev DB has no MetaCluster rows; the data is on the prod copy). Top of the list: ["Lady - Relaxed and Rested","Lady - Elegant Spaniel","Lady - Decisive Dog","Tramp - Enterprising Dog","Tramp - Observant Guardian","Lady - Family Dog","Lady - Miss Park Avenue","Tramp - Dapper Rascal","Tramp - Street-Smart Dog","Pluto - Friendly Pooch","Perdita - On the Lookout","Pluto - Vigilant Traveler","Trusty - Loyal Bloodhound","Percy - Pupsicle","Rolly - Hungry Pup"]. Opponents are seeded random 60-card decks in amber-sapphire, emerald-steel and amethyst-steel (4 copies of random implemented cards), so they are weak, unfocused decks.
- Harness: `notes/feat-128/gauntlet-harness.test.ts.txt` (run from lorcana-cards/src/cards with G_SEEDS, G_ITERS, G_PAIR).

## Results (ISMCTS win rate vs greedy, both seats, 95% Wilson interval)
- ISMCTS it=2: 21/48 wins = 44% [95% Wilson 31%-58%], undecided 0, wall ms median 19683 mean 20119 max 38522
- Dogs as ISMCTS vs greedy opp: 20/24 83% [64%-93%]; Dogs greedy vs ISMCTS opp: 23/24 96%
- dogs-vs-amber-sapphire: ISMCTS 7/16
- dogs-vs-emerald-steel: ISMCTS 7/16
- dogs-vs-amethyst-steel: ISMCTS 7/16
- ISMCTS it=8: 23/48 wins = 48% [95% Wilson 34%-62%], undecided 0, wall ms median 77636 mean 81152 max 150365
- Dogs as ISMCTS vs greedy opp: 23/24 96% [80%-99%]; Dogs greedy vs ISMCTS opp: 24/24 100%
- dogs-vs-amber-sapphire: ISMCTS 8/16
- dogs-vs-emerald-steel: ISMCTS 8/16
- dogs-vs-amethyst-steel: ISMCTS 7/16
- greedy-greedy: Dogs (P1) 22/24 92% [74%-98%], median ms 1141
- dogs-vs-amber-sapphire: Dogs 8/8
- dogs-vs-emerald-steel: Dogs 8/8
- dogs-vs-amethyst-steel: Dogs 6/8

## Reading
- ISMCTS is **not** measurably stronger than greedy at 2 or 8 iterations: 44% and 48%, both intervals include 50%. The win rate is driven by the decks: the Dogs approximation beats the random opponents under either policy.
- Cost: a game with one ISMCTS seat takes a median ~20 s at 2 iterations and ~78 s at 8 (greedy vs greedy ~1.1 s). Each iteration builds a server copy and plays 6 turns, so cost is linear in iterations; hints (one decision) are affordable, whole-gauntlet use is not at these budgets.
- Dogs win rate: 92% greedy vs greedy; 83% (it 2) / 96% (it 8) with ISMCTS playing Dogs; 96% / 100% when greedy plays Dogs against an ISMCTS opponent. With weak opponents this does not test the app's claim that greedy undervalues Dogs; a fair test needs the real cluster list and real meta opponents.
- Likely reasons the search does not help yet: flat root UCB1 with very few iterations per candidate (often fewer iterations than candidates), random playouts that misplay the deck far more than greedy does, and a 6-turn horizon scored by lore difference.

## Asks / follow-ups
- App: send the real Dogs list (cluster b0612306 centroid or a representative deck) and 2-3 meta opponent lists; rerun with the same harness.
- Engine idea (not done, needs a plan): greedy playouts instead of random, and progressive widening or candidate pruning, before raising budgets.
