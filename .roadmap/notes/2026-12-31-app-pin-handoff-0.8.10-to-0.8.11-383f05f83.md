# Pin handoff for the app: aedd75d77 (v0.8.10) -> 383f05f83 (engine v0.8.11, released locally)

Date: 2026-12-31. From the engine roadmap to illumineer.ink. No app file was changed.

**Do not pin this commit yet.** It is not pushed. Upstream reset its public history on 2026-12-31, and `ink/app` will be rebased onto upstream `6470c6fc2` in separate work. The rebase gives every commit a new SHA. Pin the rebased tip, after its own test run.

This note only covers what is new since v0.8.10. For the move from v0.8.1, read `2026-12-25-app-pin-handoff-full-0.8.1-to-0.8.10-aedd75d77.md` first.

| | |
|---|---|
| Engine tip before the rebase | `383f05f83c4b70f41bdc0d398bb077eb0599e461` |
| Previous release | `aedd75d774b7d30ee3c57c6d4d92739b5e94a831` |
| Branch | `ink/app`, 20 commits |

## What behaves differently

- **Damage (387 to 389):** Resist applies before damage shields. Damage that Resist lowers to 0 still counts as dealt. Hades - Ruthless Tyrant no longer draws when the damage is prevented or replaced; this replaces ruling 336 in the older note.
- **Moved damage (390):** John Smith - Undaunted Protector is the source when he can be, also with no damage on him.
- **Kristoff's Lute and Dash Parr (391):** the revealed card can be paid with ink, Shift, singing or its own printed alternate cost. The question can have five options. The card is discarded when it is not played.
- **Do You Want to Build A Snowman? (392):** NO! is always an answer.
- **Vaiana - Adventurer of Land and Sea (393):** counts as Moana, by name and in a deck.
- **Merida - Wisp Conjurer and the three Lords (394):** only the player's own choice to enter exerted earns the reward.
- **Timed keywords (395):** a keyword gained for a time ends for good while the card has it anyway.
- **Retro Evolution Device and Bibbidi Bobbidi Boo (396, 398):** the player may play nothing. The prompt has `canDeclineSelection: true` without `originatesFromOptional`. Answer with `{ resolveOptional: false }` or `{ targets: [] }`. A replaced banish still pays the cost of the device.
- **The Glass Slipper (397):** a deck needs exactly 2 copies, in Coconut too.
- **Baymax - Amped Up (399):** replaces one ink drop of a gain.
- **Looks at more cards than the deck holds (407):** no longer lock the game.
- **Bot (386):** lists its moves much faster on a crowded board.

## Check in the app

- `decision-answers.ts` (`isOpenMay`) would not offer the new decline of Retro Evolution Device and Bibbidi Bobbidi Boo, because the step is not an optional effect. Found by reading, not by running the app.
- A question that mixes cards from play and discard (the alternate cost of Maleficent & Diablo) was not checked on any screen.
- The app's own suites were not run on this commit.

## Results (fivem, on 383f05f83)

| Suite | v0.8.10 | v0.8.11 |
|---|---|---|
| Engine | 2124 pass, 0 fail | 2132 pass, 0 fail |
| Cards | 12373 pass, 0 fail | 12494 pass, 0 fail |
| Simulator (386 files, one process each) | 1623 pass, 0 fail | 1623 pass, 0 fail |
| Server adapter | 60 pass | 60 pass |
| Interaction | 61 pass | 61 pass |
| Types package | 78 pass | 79 pass |

- Type checks of the types, engine and cards packages have 0 errors.
- Bot games: 100 with 2 players and 40 with 4 (Pod). All have a winner, with no issues and no refused bot move. Compared with v0.8.10, 98 of 100 and 40 of 40 have the same recorded result and the same final state (the engine's own state fingerprint differs in all of them); the other two (seeds 5032 and 5083) end differently and were not traced.
- Random games with real cards: 600 on this commit (from 100000), no faults. An earlier 600 (from 90000) on the commit before it gave one fault, 408 below, which v0.8.10 has too.
- Release review by a fresh reviewer (a different model): it found that declining with an empty list was refused (396). That is fixed, and the reviewer confirmed the fix by reading.

## Known, not fixed (filed for v0.8.12, all as old as v0.8.10)

- 408: a Merlin - Squirrel put into the deck is still named as the source of his trigger, to his own player. Reproduced.
- 409: a character shifted by an effect ignores the choice to enter exerted. By reading.
- 410: a character revealed by Kristoff's Lute or Dash Parr is played without the question to enter exerted. By reading.
- 411: the challenge preview shows damage on the defender that Beast takes. By reading.
