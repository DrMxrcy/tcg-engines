# App stack handoff 2 (2026-12-04): ink/app-stack-2026-12-04 at 78dab91a0

Supersedes the head in `2026-12-04-app-stack-handoff.md` (869d53356). Same branch, 6 more cherry-picks (`-x`), local only (not pushed; pushing to origin needs the owner's OK).

## Added since 869d53356
| Item | Branch | Commit | What |
|---|---|---|---|
| BUG-21 | fix/lorcana-d23-promo-text-matches-base | 4a6c7c2e4 | D23 Oswald and Bruno promos show their base card's text |
| REF-28 | refactor/lorcana-promo-equivalence-test | 8d03a7309 | test: every promo equals its base; 17 promo texts normalised |
| BUG-3 | fix/lorcana-stale-top-of-deck-tests | ceef59765 | 17 stale top-of-deck / scry tests |
| BUG-4 | fix/lorcana-lethal-damage-fixtures | e34c86f65 | 5 fixtures with lethal damage |
| BUG-6 | fix/lorcana-event-log-shape-tests | 6a0255db6 | 3 log-shape assertions |
| BUG-7 | fix/lorcana-controller-chosen-opponent-discard | bbd2dabec | engine: controller may choose an opponent's discard for chosenBy "you" |

## Suites on 78dab91a0 (hp, bun, node:24 docker)
- Cards: **10798 pass / 7 fail**. The 7 are all `generate-legacy-card-map` (environment only, also failing at 6de59de1). **All 29 named card failures of the #750 exception are gone.**
- Engine: **1391 pass / 1 fail**: "normal match admission rejects additional seats" (test ahead of upstream code; app seats 2; issue draft `upstream-issue-draft-match-admission-seats.md`). The second named engine failure is fixed.
- check-types: engine 0, cards 0. New failures against the baseline: none.

## For the app's "Moving the pin"
- The baseline the app records drops from 29 card + 2 engine to **0 named card + 1 engine** (plus the 7 environment-only legacy-map tests if the app counts them).
- Retirements listed in the first handoff note still apply (known-wrong set14-185, set11-189, set14-101; corrections set5-85, set1-80, set8-101, set6-88).
