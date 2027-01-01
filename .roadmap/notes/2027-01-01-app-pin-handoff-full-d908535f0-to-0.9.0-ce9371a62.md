# Full pin handoff for the app: d908535f0 (v0.8.9) -> ce9371a62 (engine v0.9.0)

Date: 2027-01-01. From the engine roadmap to illumineer.ink. No app file was changed.

**This note is enough on its own** for the move from the app's pin today. It replaces every handoff note after v0.8.9, the full note for v0.8.12 (`c51dac4fb`) included. Where they differ, this one is right.

| | |
|---|---|
| New pin | `ce9371a6225a08a45c44ebdf541c0e3a04cb9416` |
| Old pin | `d908535f0ff1bfbd00e02b3061c0c4973e1ee3b7` |
| Repository, branch | `DrMxrcy/tcg-engines` (unchanged), `ink/app` |
| Dependencies | no `package.json`, lockfile, patch or `tsconfig` change; `shared` and `agnostic-simulator` are the same |
| New cards | none; 27 card files changed, promos and enchanted printings included (21 cards, listed at the end) |

- **The app's plan #1772 names another commit.** It says to pin exactly `c51dac4fb` (v0.8.12), by the owner's ruling. Pinning v0.9.0 needs a new ruling there. Going straight to v0.9.0 ends the running games once instead of twice and repeats no ledger work. The cost is that the bots get harder in the same step (section 3).
- The new pin is **not a descendant** of the old one: upstream reset its public history on 2026-12-31 and our work was rebased. The app fetches by commit with depth 1, so this needs no change.
- App paths below were read on the app's `main` on 2027-01-01. **Nothing of the app was run on this pin**, unless a line says so.

## 1. Must be done with the pin

Follow "Moving the pin" in the app's `RULES.md`. Games in play end with no result, and a finished game of the old pin shows its result without a board. Ask the owner before the deploy.

1. **Ledgers and baseline:** `.roadmap/engine-ability-ledger.json`, `.roadmap/engine-suite-baseline.json`, and the whole ability manifest in `evals/ability-manifest/`, whose tests refuse a ledger of another pin. The move to v0.8.9 rewrote 69 outcome files. The engine has zero known failures, and the number of tests goes up.
2. **`src/lib/engine/cards/overlay/corrections.ts`:** the three corrections stay (Touch the Sky, Hyperia City Express, Magic Carpet - Flying Rug). Check them on the new pin and update their `pin` fields.
3. **`scripts/ml/__tests__/pair-trial-verdict-1691.test.ts:36` will fail.** It allows no open use on another engine pin, and `ml/trials/1691-verdict.json` has two: "engine-online timing" and "a smoke test for built decks". Close both, or run a new trial. Bot play changed a lot in v0.9.0, so the old trial does not speak for this pin.
4. **`src/lib/game/__tests__/bot-strategy-option-pin.test.ts`** holds a digest of the opening moves for 12 combinations. Expect to record them again.
5. **Deck check:** The Glass Slipper needs exactly 2 copies or none, in Coconut too, and Vaiana - Adventurer of Land and Sea counts as Moana - Adventurer of Land and Sea. The app's own check (`decks/rules.ts`, `copyLimitBreaches`) only knows a maximum and counts Vaiana and Moana apart. Stored decks with 1 Glass Slipper become invalid once the app follows the rule.

## 2. Two choices the app does not offer yet (its plan #1773)

Neither locks a game, and neither is worse than on the pin today.

1. **Enter exerted, for a revealed character.** Kristoff's Lute or Dash Parr - Super Fast reveals a character with Bodyguard, or Merida - Wisp Conjurer.
   - The engine opens one more `target-selection`. Paid with ink, its only candidate is the revealed card itself, still in the deck zone. With Shift the candidates are the characters to shift onto.
   - The planner lists an answer that finishes the play with the character **ready**, so the player sees one more prompt and is never asked about exerted.
   - To offer it: when `playCardEntryModeCandidateIds` is not empty, list the answer a second time with `enterPlayExerted: true` in the `resolveEffect` params, for example `{ targets: [cardId], enterPlayExerted: true }`. `decisionCandidateToMove` in `decision-state.ts` does not pass that field on today. It can also go with the choice of how to pay, and then the extra prompt does not open.
   - With Shift, `playCardEntryModeCandidateIds` can name a card that is not in `cardCandidateIds`.
2. **Play nothing, for Retro Evolution Device and Bibbidi Bobbidi Boo.** The prompt has `canDeclineSelection: true`, but the planner lists only the plays, and `isOpenMay` in `decision-answers.ts` sees no "may" there. To offer it: when `canDeclineSelection` is true, add `{ targets: [] }` or `{ resolveOptional: false }`. The engine has tests for both answers.

## 3. The bots (new in v0.9.0)

### What changes without any work in the app

- **All three styles play better.** Each against itself on v0.8.12, 1,680 games on the 14 tournament lists, from both seats:

| Style | Win rate (standard error) |
|---|---|
| board-control-lore-race | 0.710 (0.013) |
| aggressive-board-control-lore-race | 0.768 (0.015) |
| best-deck-aware-lore-race | 0.644 (0.010) |

- They ink before playing when that pays for a dearer card, count a Shift at its real ink, take a challenge that costs nothing before questing, aim harm at the opponent and help at their own side, and quest with Support before a strength-based removal.
- **Easy, Medium and Hard all change**, because all three are built on these styles. Easy keeps its own limits (no challenges, two actions, 30% mistakes), but what it picks from is better ordered, and it now gets the engine's Shift and song lines, which #1691 kept for Medium and Hard. Run `npm run test:sim` and play each level before the deploy. `bot-difficulty-strength.sim.test.ts` expects more actions per turn at each level.
- **Do not compare** bot win rates, simulations or combo results across this move. Simulation history has no pin column.

### App code that overlaps now

- **`bot-cost-lines.ts`:** the engine orders Shifts and sung songs itself, so on Medium and Hard this happens twice. Nobody tested the two together. **Keep `inkKeepsSongLines`:** the engine does not hold a song and its only singer back from the inkwell. (An earlier note said the whole file can go. That was wrong.)
- **`asFair`:** the table styles plan from public information by themselves now. Two app tests still expect `fair` on the object, and `deck-aware-lore-race` uses full information, so keep the override on `DECISION_RANKING_STRATEGY`.

### New, and used only if the app asks for it

**Play below full strength:** `createHumanLikeStrategy(strategy, { strength, seed, habits })`
- Strength 1 is the strategy move for move, 0 is a beginner. Use a new seed for each game. It never misses a winning quest and always answers a prompt.
- Suggested: Hard 1, Medium 0.8, Easy 0.4. Each step won 0.68 to 0.74 against the one below it.
- A wrong choice costs 0.76 points at strength 0.7, where 3 points are one lore. The app's medium rule wins about as often and loses 2.06.
- `habits` (`inkLate`, `missShift`, `questFirst`, each a chance from 0 to 1 per turn) add typical beginner mistakes.
- It can replace `withMistakes` and `withTurnPolicy` in `bot-turn-handler.ts`. The app's Easy is weaker than strength 0 (0.038 against 0.079 versus the full bot), so strength alone does not reach it.

**Turn lookahead for an Expert level:** `createTurnLookaheadPlayer({ strategy, seed })`, one per game and seat, and `choose(server)` for each decision

| Against the bot it is built on | Games | Win rate (standard error) | Turn, 95th percentile | Slowest turn |
|---|---|---|---|---|
| board-control, tournament lists | 210 | 0.610 (0.022) | 9.5 s | 13.3 s |
| best-deck-aware, tournament lists | 210 | 0.648 (0.023) | 9.8 s | 14.2 s |
| board-control, generated decks | 800 | 0.595 (0.011) | 7.5 s | 12.9 s |

- **It blocks while it thinks, so it needs a worker thread.** The app's practice bots plan inside the game server today; worker threads exist only for simulations. It also needs a new level in `BOT_DIFFICULTIES`, the payload schemas and the database.
- A median turn takes 1.3 to 1.6 seconds. The limits are 400 steps and 12 seconds per turn; the playout that is running is finished, so a turn can go over. Repeatable games need `maxMsPerTurn: Infinity`.
- It does not know the opponent's deck. It guesses unseen cards from what that opponent has shown and from its own deck.
- With 3 or 4 players it looks at the next player's turn only.
- These games were played on `af0d73ad2`, two small bot fixes before this pin.

## 4. What else behaves differently

**v0.9.0**
- **Beast - Selfless Protector:** when he dies to damage he took for a character in a challenge, the other character gets no "banishes another character in a challenge" bonus.

**v0.8.12**
- A character shifted by an effect, such as Mickey Mouse - Trumpeter, enters exerted when its player chooses it.
- Challenge with Beast in play: the preview shows no damage and no shield for the character he protects, and does not say that Beast takes the damage. The log has a `damagePut` line for Beast.
- Beast no longer takes damage aimed at a location.

**v0.8.11**
- Resist applies before damage shields. Damage that Resist lowers to 0 still counts as dealt. Hades - Ruthless Tyrant no longer draws when the damage is prevented or replaced.
- "[A] to [B]" cards (Teeth and Ambitions, Scar - Heartless Hunter, Hades - Fast Talker, Mother Gothel - Knows What's Best, Sugar Rush Speedway - Starting Line and others): the second part does not happen when the damage is prevented or replaced.
- John Smith - Undaunted Protector is the source of moved damage when he can be. Mystical Rose, Amethyst Coil and Violet Parr - Learning New Powers let you pick an undamaged character as the source. Check `may-decline-cards.test.ts` and `helpers/may-prompts.ts` in the ability manifest for Violet Parr.
- Kristoff's Lute and Dash Parr: the revealed card can be paid with ink, Shift, singing or its printed alternate cost (up to five options), and is discarded when it is not played.
- Do You Want to Build A Snowman?: NO! is always an answer.
- Merida - Wisp Conjurer and the three Lords: only the player's own choice to enter exerted earns the reward.
- A keyword gained for a time ends for good while the card has it anyway.
- A replaced banish still pays the cost of Retro Evolution Device.
- Baymax - Amped Up replaces one ink drop of a gain.
- Looking at more cards than the deck holds no longer locks the game.
- The bot lists its moves much faster on a crowded board.

**v0.8.10**
- The bot has an answer where it had none: Mystical Tree, Alma Madrigal, Tuk Tuk, Transport Pod, and discards of more than 8 cards. `minimalAnswers` in `decision-answers.ts` steps in less often, so its order (least harmful first) no longer applies to those prompts, also when a player's time runs out.
- A guess at the cards on a deck is no longer refused when `dispatch` gets `{ sentByPlayer: true }`: the card is played without it. Without that option nothing changes.

## 5. Check in the app

- **Kristoff's Lute and Dash Parr** in a browser, with every way to pay.
- **Maleficent & Diablo:** the question for the alternate cost mixes cards from play and discard. It was not checked on any screen. `wide-choice-caps.ts` widens only choices of up to 2 cards, so a player may see only some of the combinations.
- **Typecheck, `test:run`, `test:sim`, both Docker builds.** A new engine test helper (`hidden-cards.test-helpers.ts`) imports `bun:test` and falls inside the type build; an older file already does that.

## 6. After the deploy

- **Data tied to the pin:** the card combos carry over only from the same pin, so they are played again. The Deck ML corpus and `scripts/ml/pair-trial.ts` refuse a plan of another pin.
- **Tell the engine roadmap** when the new pin is live and nothing builds `d908535f0` any more, a rollback included. Only then are `app-pin/d908535f0` and the last branches with old history deleted from the fork (plan 415). They still hold player reports in public.
- **Way back:** set `.tcg-engines-pin` to the old pin. Games started on the new one end.

## 7. Interfaces

- **New exports:** `createHumanLikeStrategy`, `createTurnLookaheadPlayer`, `chooseTurnLookaheadMove` and their types.
- **New, optional:** `choseExerted` on the card-played event; `playMethod` values `sing` and `alternate`; the fields `byChoice`, `paysCost`, `sequential` and `anyAnswer` in card definitions; `minimum` in the deck check.
- **Removed:** simulator fixtures, test routes and engine docs with player reports. The app uses none of them, and no removed or renamed engine export was found in its imports.
- **Nothing to remove** among the card workarounds: the known-wrong list is already empty.

## 8. Results (fivem, on ce9371a62)

| Suite | d908535f0 (v0.8.9) | c51dac4fb (v0.8.12) | ce9371a62 (v0.9.0) |
|---|---|---|---|
| Engine | 2123 pass, 0 fail | 2132 pass, 0 fail | 2259 pass, 0 fail |
| Cards | 12354 pass, 0 fail | 12516 pass, 0 fail | 12558 pass, 0 fail |
| Simulator (386 files, one process each) | 1623 pass, 0 fail | 1619 pass, 0 fail | 1619 pass, 0 fail |
| Server adapter | 60 pass | 60 pass | 60 pass |
| Interaction | 61 pass on v0.8.10 | 61 pass | 61 pass |
| Types package | 78 pass | 79 pass | 79 pass |

- The app counts the card suite in its own way, so compare its numbers only with its own.
- Type checks of the types, engine and cards packages have 0 errors.
- Random games with real cards: 240 on this commit, no faults.
- Bot games: 240 with 2 players, 96 with 3 and 96 with 4. Every game had a winner.
- **Release review** by an independent reviewer (a different model): no blocker. It found two faults in the bots, which are fixed in the last two commits. It read those again: the one in the human-like play is confirmed, and the one about free challenges left rarer cases, filed as 421. The two commits changed no result in 1,680 games per style against the commit before them.
- **Not run:** the app's own suites, and any browser test.

## 9. Known, not fixed

- The aggressive style still challenges a character that banishes its challenger, such as Cheshire Cat - Not All There, when its own ranking puts the challenge first. It did so before v0.9.0. The board-control style can do the same when it is not ahead.
- The bot quests with a character before it uses a stronger "exert" ability that the same character was given for the turn.
- 420: two tests of a browser test helper in the simulator package fail. They failed before v0.9.0 too, the package's own test run leaves them out, and the app does not use them.
- 421: the bot still calls some challenges free that are not, for example against Tiana - Restaurant Owner, Belle - Hidden Archer, or two exerted Merida - Gifted Archer. It loses a little strength; no rule is broken and no game gets stuck.

## 10. Rulings to confirm

Made by the agent. The owner can overrule them.

- **418, Beast:** our reading of CR 4.6.2. There is no official answer for this case.
- **406, lookahead:** its bar was a win rate of at least 0.58, more than 2 standard errors above an even match. On generated decks the first 210 games gave 0.562, and the run was extended to 800 games, which gave 0.595. Read as "more than 2 standard errors above 0.58", only one of the three results passes.

## Card files that changed since the old pin

- Amethyst Coil
- Dash Parr - Super Fast
- Do You Want to Build A Snowman?
- Hades - Fast Talker
- Hades - Ruthless Tyrant
- How Far I'll Go
- Kristoff's Lute
- Lord Dingwall - Bullheaded
- Lord MacGuffin - Clever Swordsman
- Lord Macintosh - Wiry and High-Strung
- Madame Medusa - Deceiving Partner
- Madame Medusa - Diamond Lover
- Merida - Wisp Conjurer
- Mother Gothel - Knows What's Best
- Mystical Rose
- Retro Evolution Device
- Scar - Heartless Hunter
- Sugar Rush Speedway - Starting Line
- Teeth and Ambitions
- Violet Parr - Learning New Powers
- What Else Can I Do?

Other cards, such as Bibbidi Bobbidi Boo and John Smith - Undaunted Protector, change through the engine.
