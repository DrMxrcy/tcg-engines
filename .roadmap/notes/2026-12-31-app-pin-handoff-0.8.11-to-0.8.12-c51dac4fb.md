# Pin handoff for the app: e4e76d80b (v0.8.11) -> c51dac4fb (engine v0.8.12)

Date: 2026-12-31. From the engine roadmap to illumineer.ink. No app file was changed.

This note only covers what is new since v0.8.11. For the move from the app's pin today, `d908535f0`, read these first: `2026-12-25-app-pin-handoff-full-0.8.1-to-0.8.10-aedd75d77.md`, `2026-12-31-app-pin-handoff-0.8.10-to-0.8.11-383f05f83.md` and `2026-12-31-app-pin-handoff-rebased-0.8.11-e4e76d80b.md`.

- **Commit:** `c51dac4fbd9a81467edb57efaa3c0697a81d13d1`, branch `ink/app` on the fork `DrMxrcy/tcg-engines`, 8 commits after `e4e76d80b`.
- **After the move:** tell the engine roadmap. The branch `app-pin/d908535f0` keeps the old pin working until then (plan 415).

## Check in the app before the move

- **The question to enter exerted (410).** Kristoff's Lute or Dash Parr - Super Fast reveals a character with Bodyguard, or Merida - Wisp Conjurer, and the player pays its ink cost. The engine now asks one more question: a target selection whose only candidate is the revealed card, which is still in the deck zone, with that card in `playCardEntryModeCandidateIds`. The engine skips the question when `enterPlayExerted` comes with the choice of how to pay. A screen that does not know this question leaves the player waiting. It was not tried in a browser.
- **The same with Shift or another alternate cost.** `playCardEntryModeCandidateIds` can name a card that is not in `cardCandidateIds`. Ask once something is selected.
- **Replays.** A move list recorded on an older engine stops matching at that extra question. Whether the app replays moves this way was not checked.

## What behaves differently

- **Shift by an effect (409):** the character enters exerted when its player chooses it, or when an effect says so. Example: Mickey Mouse - Trumpeter. Merida - Wisp Conjurer sees the choice.
- **Challenge with Beast - Selfless Protector (411, 417):** the preview shows no damage on the character he protects, and no shield for it. The preview does not say that Beast takes the damage. The log has a `damagePut` line for Beast.
- **Beast and locations (416):** he no longer takes damage aimed at a location.
- **408** changed a test only: the player who answers a trigger may see its source.

## Results (fivem, on c51dac4fb)

| Suite | v0.8.11 (e4e76d80b) | v0.8.12 |
|---|---|---|
| Engine | 2132 pass, 0 fail | 2132 pass, 0 fail |
| Cards | 12494 pass, 0 fail | 12516 pass, 0 fail |
| Simulator (386 files, one process each) | 1618 pass, 0 fail | 1619 pass, 0 fail |
| Server adapter | 60 pass | 60 pass |
| Interaction | 61 pass | 61 pass |
| Types package | 79 pass | 79 pass |

- Type checks of the types, engine and cards packages have 0 errors.
- Bot games: 100 with 2 players and 40 with 4 (Pod) give the same end, winner, turns and actions as v0.8.11, with no issues.
- Audit repro tests: 232 pass, 8 fail, the same 8 as on v0.8.11.
- Random games with real cards: 300 on this commit and 900 on earlier commits of this version, no faults.
- Release review by a fresh reviewer (a different model), by reading: nothing that blocks. It found 416 and 417, which are fixed. Those two fixes had no second review.
- The app's own suites were not run on this commit.

## Known, not fixed

- 418 (v0.9.0): the opposing character may get credit for a banish in a challenge when Beast dies to moved damage. By reading, not checked against the rules. Older than v0.8.12.
