# Lorcana audit regression suite (roadmap CHORE-38)

Every repro test from the 2026-12-09 engine audit plus the seeded bot-game fuzz, packaged so any pin candidate can be checked in one command.

- **Repro tests** (`repro/<domain>/`): each asserts the correct rule. Tests for open bugs fail; `known-failures.json` maps each such test to its roadmap item.
- **Fuzz** (`harness/fuzz.test.ts`): seeded random bot games over all 14 sets. After every action it checks invariants: no lethal damage left in play, no card stuck in limbo, 60 cards per player, no negative lore. Every 5th seed also gets snapshot save/load and replay checks; every 20th seed gets a determinism re-run.
- **Baseline**: app pin `78dab91a0`.
  - Repro: 240 tests, 144 pass, 93 known failures across 42 items, 3 ignored drafts.
  - Fuzz: `baseline/fuzz-78dab91a0.jsonl`, 1,800 games, seeds 2000-3799, reduced to end, winner, turns, final-state fingerprint and issue kinds.

This directory lives only on branch `ink/audit-suite`. It is never in a fix branch, the stack or a pin, so pin SHAs and the card and engine suites stay clean. `run.sh` copies the files into the target checkout, runs them, and removes them again.

## Run (hp)

Have the pin candidate checked out in a checkout with node_modules installed (`~/ink-engine-audit`) and this branch in another directory (`~/ink-audit-suite`):

```bash
# repro gate, about 15 s
bash ~/ink-audit-suite/audit-suite/run.sh repro ~/ink-engine-audit
# fuzz gate: seeds 2000-3199 (1,200 games) on 4 shards of 1 CPU each, about 1 h
bash ~/ink-audit-suite/audit-suite/run.sh fuzz ~/ink-engine-audit 2000 1200 4
```

- Multi-seat fuzz (CHORE-148): `FUZZ_SEATS=3 bash run.sh fuzz <checkout> 2000 300 24` (or 4). Seats 3 and 4 get their own random decks, drawn after the first two, so `FUZZ_SEATS=2` (the default) plays exactly the 2-player games. Action and turn limits scale with seats (1,250 actions and 40 turns per seat). There is no baseline: `report.ts seats` passes only when every game ends with a winner, with no action limit, no stall (repeated state or a bot concession) and no hard issue. One line per game (winner, turns, actions, action-limit, stall, removed players, issue kinds) goes to `summary.txt`.
- Coconut games (plan 159): `FUZZ_PRESET=coconut FUZZ_SEATS=4 bash run.sh fuzz <checkout> 2000 200 24`. Seeded random starting player, 25 lore, and a Coconut per seat (all 31 in turn, by seed and seat). Same gate as the other multi-seat games. Needs a checkout with the Coconut cards.
- Env: `CPUS` (repro, default 2), `IMAGE` (node:24-bookworm), `TOOLS` (bun dir inside the container, default `/w/.tools/bin`), `RUN_ID`.
- Output goes to `<checkout>/.runs/audit-suite/<sha>-<time>/`: `repro.xml` and `repro.log` for the repro gate; `games-*.jsonl` and `shard-*.log` for the fuzz gate; `report.txt` for both.

Do not run two gates on the same checkout at the same time: they share the copied test paths.

## Reading the report

**Repro:** each test is reported as one of:
- `PASS`: an expected pass passed.
- `KNOWN-FAIL <item>`: the open bug is still there.
- `FIXED <item>`: a known failure now passes. When that item lands, delete its keys from `known-failures.json`.
- `REGRESSION`: any other failure. Exit code 1.

The report also prints a per-item table of known failures against now-passing tests.

**Fuzz:** the report prints end counts, issue counts, and how many games played out the same as the baseline (same end, winner, turns and action count; the state fingerprint is not compared because it embeds the match id). Then:
- `REGRESSION seed N`: a new hard issue in a game that did not have it at the baseline. Hard kinds are crash, card-count, limbo-stuck, lethal-not-banished, negative-lore, nondeterministic, snapshot-crash and snapshot-divergence. Exit code 1.
- `changed seed N` (a different end) or `diverged seed N` (same end, different course): expected once a rules fix changes play. Review them; they are not failures.
- Concessions and action-limit games are known bot bugs (BUG-72, BUG-73, BUG-76, BUG-77). They are listed by seed but do not fail the gate.
- `snapshot-version-only`: a snapshot divergence whose only differing path is `G.staticEffectsVersion` (a cache counter). Known issue CHORE-75, at the same rate on every pin since `78dab91a0`; it is counted but does not fail the gate. A divergence on any other path stays the hard kind `snapshot-divergence`.

## Updating

- **A fix lands:** delete its `FIXED` keys from `known-failures.json`.
- **New repro:** add the file under `repro/<domain>/`. If it fails today, add its key and item to `known-failures.json`; `bun report.ts known <repro.xml> item-map.json` prints the mapping for all current failures.
- **New fuzz baseline** (after a pin moves): `bun report.ts reduce <out>/games-*.jsonl > baseline/fuzz-<sha>.jsonl`, then point `run.sh` at it.

## Files

- `run.sh`, `report.ts`: runner and report.
- `known-failures.json`: known failures and ignored drafts.
- `item-map.json`: file and describe-code to item map.
- `harness/exercised.json`: fixed deck-bias list, so decks match the baseline.
- `harness/diagnostics/`: one-off audit diagnostics. Not part of the gate; they read files from `.runs/`.
