# Pin handoff for the app: c51dac4fb (v0.8.12) -> af0d73ad2 (engine v0.9.0, before its release review)

> **Replaced** on 2027-01-01 by `2027-01-01-app-pin-handoff-full-d908535f0-to-0.9.0-ce9371a62.md`. Do not pin from this note.

Date: 2027-01-01. From the engine roadmap to illumineer.ink. No app file was changed.

This note only covers what is new since v0.8.12. For the move from the app's pin, read the earlier handoff notes first; the newest is for v0.8.12 (`c51dac4fb`).

- **Commit:** `af0d73ad23d1a4f2c0332524fc92dff7c9f51985`, branch `ink/app` on the fork `DrMxrcy/tcg-engines`, 15 commits after `c51dac4fb`. **Not pushed yet**, and the release review and the simulator tests have not been run.
- **What this version is:** a stronger bot, a bot that plays below full strength like a person, and an opt-in lookahead for an Expert level. One rules fix (418).

## What behaves differently without any change in the app

- **All three bot styles play better.** Each one against itself on v0.8.12, 1,680 games on the 14 tournament lists, both seats:

| Style | Win rate (standard error) |
|---|---|
| board-control-lore-race | 0.710 (0.0125) |
| aggressive-board-control-lore-race | 0.768 (0.0149) |
| best-deck-aware-lore-race | 0.644 (0.0104) |

  They ink before playing when that pays for a dearer card (401), count a Shift at its real ink (403), take a challenge that costs nothing before questing (404), aim harm at the opponent and help at their own side (419), and quest with Support before a strength-based removal (251). A turn takes about 12 ms at the median and 68 to 77 ms at the 95th percentile.
- **Medium and Hard get harder for players**, because they are built on these styles. Check the difficulty levels before the pin moves.
- **Strategies plan from public information unless they ask for more** (402). The public ones did not change their play in 1,680 games.
- **Beast - Selfless Protector (418):** when he dies to damage he took for a character in a challenge, the other character gets no "banishes another character in a challenge" bonus. Our reading of CR 4.6.2; there is no official answer for this case.

## What the app can remove, after its own comparison

- `bot-cost-lines.ts` (order of Shifts and sung songs): the engine does this now.
- The `asFair` stamp on strategies.
- The rule that moves the best line to the back 10% or 30% of the time, the ban on challenges and the two-action limit, if it adopts the next section.

## New: play below full strength

`createHumanLikeStrategy(strategy, { strength, seed, habits })`. Strength 1 is the strategy move for move, 0 is a beginner. Use a new seed for each game. It never misses a winning quest at medium strength and above.

- Suggested: Hard 1, Medium 0.8, Easy 0.4. Each step won 0.68 to 0.74 against the one below it.
- A wrong choice costs 0.76 points at strength 0.7 (3 points are one lore). The app's medium rule wins about as often and loses 2.06.
- The app's Easy is weaker than strength 0 (0.038 against 0.079 versus the full bot). If Easy has to stay that weak, strength alone does not get there.
- `habits` (`inkLate`, `missShift`, `questFirst`, each a chance from 0 to 1 per turn) add typical beginner mistakes.

## New: turn lookahead for an Expert level

`createTurnLookaheadPlayer({ strategy, seed })`, one per game and seat; call `choose(server)` for each decision. Nothing uses it by default.

- **Run it outside the server thread.** It blocks while it thinks.
- **Limits:** 200 steps per decision, 400 per turn and 12 seconds per turn. The playout that is running is finished, so a turn can go a little over.
- **Repeatable games** need `maxMsPerTurn: Infinity`; the time limit depends on the machine.
- **It does not know the opponent's deck.** Cards the seat has not seen are guessed from what that opponent has shown and from the bot's own deck. `openDeckLists: true` uses the real list; it did not play better.
| Lookahead against the bot it is built on | Games | Win rate (standard error) | Turn at the 95th percentile | Slowest turn |
|---|---|---|---|---|
| board-control, tournament lists | 210 | 0.610 (0.0224) | 9.5 s | 13.3 s |
| best-deck-aware, tournament lists | 210 | 0.648 (0.0234) | 9.8 s | 14.2 s |
| board-control, generated decks | 800 | 0.595 (0.0110) | 7.5 s | 12.9 s |

A median turn takes 1.3 to 1.6 seconds. Times are from 4 to 16 games at once on a 32-core machine.

## Results (fivem, on af0d73ad2)

| Suite | v0.8.12 | now |
|---|---|---|
| Engine | 2132 pass, 0 fail | 2258 pass, 0 fail |
| Cards | 12516 pass, 0 fail | 12554 pass, 0 fail |

- Type checks of the types, engine and cards packages have 0 errors.
- Random games with real cards: 240, no faults.
- Bot games with an end: 240 with 2 players, 96 with 3 and 96 with 4. Every game had a winner.
- An independent reviewer (a different model) read all changes before the last three commits and found four faults in the bots. Those three commits fix them; they had no second independent review.
- **Not run:** the simulator, server adapter, interaction and types package tests (they belong to the release step), and the app's own suites.

## Known, not fixed

- The aggressive style still challenges a character that banishes its challenger, such as Cheshire Cat - Not All There, when its own ranking puts the challenge first. It did so before this version.
- The bot quests with a character before it uses a stronger "exert" ability that the same character was given for the turn.
