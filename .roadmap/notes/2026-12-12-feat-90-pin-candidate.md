# Pin candidate for the app: ink/app 0036b8df8 (FEAT-90 static-effect cache for bot sims)

Date: 2026-12-12. Branch: `ink/app` on DrMxrcy/tcg-engines (pushed).
**SHA: `0036b8df8275a332fb88efad4909208a51a0e3c5`** (previous: `52dec948355bcf1248792b4921ab09900d7b7950`, an ancestor; fast-forward). Asked for by app #1323 (nightly sim corpus) and #1326 (chat gauntlet).

## What changed

- The engine no longer rebuilds the static-effect registry from scratch on every rules evaluation. Profiling showed the rebuild was about 72% of a full bot game and 64% of a goldfish rollout (~75 rebuilds per bot move).
- Two caches, both internal: one per committed game state (keyed on the state objects themselves, so undo, restore, replay and separate servers never share an entry), one inside a move (keyed on the draft plus a fingerprint of everything a move can change). No public API change; nothing to opt into.
- Debug switch: `LORCANA_STATIC_REGISTRY_VERIFY=1` in the environment rebuilds on every cache hit and throws if the cached registry differs. Off by default, no cost when off.

## Measured (hp, --cpus 1, n=30, same seeds, base vs new interleaved; box was busy, so absolute times are inflated)

| | base p50 | new p50 | p50 | mean | p90 |
|---|---|---|---|---|---|
| Full bot game | 3618 ms | 2973 ms | -17.8% | -34% | -62% |
| 50-rollout goldfish (to turn 6) | 22.8 s | 18.8 s | -17.8% | -17% | -10% |

Results are identical per seed (30/30 hashes on both workloads).

## Behaviour: unchanged

- Full suites vs 52dec9483: engine 1517 pass / 1 fail (base 1504 / 1; +13 cache tests), cards 10966 / 7: 0 new failures; tsc 0/0.
- Audit repro suite: 240 tests, 218 pass, 19 known-fail, 0 regression.
- 1,200-game seeded fuzz run with the verify switch ON: GATE PASS, 0 cache mismatches, and every game's report line identical to 52dec9483.
- Independent review (sonnet) found two stale-cache risks (a test helper writing a committed state in place; mid-move inputs missing from the draft key); both fixed and covered by tests before the gate runs.

## Commits on ink/app

- `0cdcdfb1e` perf(lorcana): cache the static-effect registry per committed state and per move
- `0036b8df8` review fixes (putCardUnder clones; draft key fingerprint)
