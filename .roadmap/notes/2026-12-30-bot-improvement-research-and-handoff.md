# Bot improvement: research and handoff (2026-12-30)

Engine `ink/app` aedd75d77. No engine code changed. Everything below was measured with a probe on the test box; the probe is in `.roadmap/notes/bot-research/`.

## In short

1. **The bot inks at the wrong moment.** It plays cards, quests, then inks. Inking first when that pays for a dearer card wins about 66% against today's bot. Small change, largest gain. Plan 401.
2. **Looking ahead works, with one condition.** It must leave the normal move only for a clear gain. Then it wins 60 to 65% against the already fixed bot. Without that condition it loses. It is too slow today. Plan 406.
3. **Better difficulty levels need a value for each move.** Then mistakes can be small and believable. Plan 405.

## How it was measured

Two bots, same decks, same seed, both seats; a pair counts 0, 0.5 or 1. The bot against itself gave exactly 0.500. Decks: random two-ink decks with a normal cost curve, 4 copies of 15 cards, at most 3 cards that cannot be inked. Both bots planned from public information. No game was left undecided.

**Limits:** no real tournament decks; two-player games only; not run through the app's difficulty layer, which already moves some Shift and song plays. Expect the gain in the app to differ.

### Simple rules (800 games per row, against the same strategy without the rule)

| Rule | Strategy | Win rate | Standard error |
|---|---|---|---|
| Ink first when one more ink pays for a dearer card | board-control | 0.656 | 0.013 |
| Same, on fresh decks | board-control | 0.661 | 0.014 |
| Ink first when the best total spend goes up | board-control | 0.636 | 0.014 |
| Same | aggressive | 0.662 | 0.012 |
| Same | best-deck-aware (the app's tempo) | 0.574 | 0.013 |
| Take a challenge that costs nothing before questing | board-control | 0.527 | 0.010 |
| Stop inking with 6 or more ink and nothing dearer in hand | board-control | 0.507 | 0.004 |
| Never make a challenge that only loses the attacker | board-control | 0.501 | 0.001 |
| Never quest for 0 lore | board-control | 0.501 | 0.001 |
| Keep 1-lore characters home when they would be banished | board-control | 0.430 | 0.012 |
| Always ink first | board-control | 0.417 | 0.014 |

The first ink rule, the inking stop and the two "never" rules together gave 0.655; with free trades 0.669.

### The styles are not equally strong

Against board-control: aggressive 0.409 (0.011), best-deck-aware 0.477 (0.016). Picking a style in the app also picks a strength.

### Lookahead (200 games per row; first two rows against the bot named, the rest with the ink fix on both sides)

| Version | Win rate | Standard error | Median turn |
|---|---|---|---|
| One deal, to the end of the opponent's turn, today's bot | 0.405 | 0.030 | 1.7 s |
| Same, all simple rules on both sides | 0.460 | 0.031 | 1.9 s |
| Own turn only | 0.375 | 0.027 | 1.5 s |
| One deal, needs a gain of 3 | 0.600 | 0.021 | 4.9 s |
| Three deals, needs a gain of 1.5 | 0.630 | 0.026 | 11.2 s |
| One deal, one more turn, needs a gain of 3 | 0.645 | 0.025 | 7.2 s |

Times were taken with 24 to 28 games running at once, so they are worse than on an idle core. The slowest single turns took 140 to 358 s, so a work limit is required. The board score was a first guess and is not tuned.

## What others found

- Weakened engines make mistakes people do not make; players notice obvious deliberate errors ([Game Developer](https://www.gamedeveloper.com/programming/intelligent-mistakes-how-to-incorporate-stupidity-into-your-ai-code)).
- Chess engines trained on human games match human moves better than strong engines, mistakes included ([Maia](https://arxiv.org/abs/2006.01855)). We would need game logs for that.
- In games with many actions per turn, planning the whole turn did better than plain tree search in published tests ([Sakurai and Hasebe 2023](https://www.scitepress.org/Papers/2023/117839/117839.pdf), citing Justesen 2016). This fits our own search bot result (44 to 48%).
- `funkmetalbass/lorcana-deck_design` picks its mistakes among moves its search found plausible. Good idea for plan 405. Ideas only: none of the 8 projects in the ecosystem note states a licence, and this fork is public.

## Filed (v0.9.0, in build order)

| Item | What | Why there |
|---|---|---|
| 400 | Match runner | Every item below is judged with it |
| 401 | Ink before playing when it pays | Largest gain, small change |
| 402 | "Public" strategies see the full decklist by default | Fairness; the app has a workaround |
| 403 | Shift counted at full price | The app has a workaround |
| 404 | Free trades before questing | Small gain, may be closed |
| 405 | Human-like mistakes | Easy and Medium |
| 406 | Lookahead for Expert | Needs 401 and a time limit |
| 251 | Support before removal | Was there already |

Parked as ideas: songs and singers, learning from game logs, listed against accepted moves, browser build.

## For Project Ink (nothing was changed there)

- After the pin with 401: measure Easy, Medium and Hard again. All three get stronger, and Easy may become too strong for beginners.
- After 402 and 403: compare, then drop `asFair` and `bot-cost-lines.ts`.
- After 405: replace `withMistakes`, the challenge ban and the action limit of Easy and Medium.
- After 406: add Expert, run it outside the server thread, keep the 35 s turn limit.
- Styles differ in strength; say so in the lobby or balance them.
- Vary the pause by how hard the choice is, not a flat second. Not tested.
- Useful to the engine: 5 to 10 real tournament lists, and logged decisions from real games.

## Next step

`/roadmap-build 0.8.11 --auto` first (rules bugs), then `/roadmap-build 0.9.0`. Plan 401 can be pulled forward if a better bot matters more than the rules fixes.
