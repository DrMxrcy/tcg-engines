# Pin handoff for the app: 24716f4c5 -> e78bcd69e (engine v0.8.5, not released yet)

**Superseded by [the handoff for 3682057ca](2026-12-24-app-pin-handoff-3682057ca.md). Do not pin this commit.**

Date: 2026-12-24. From the engine roadmap to illumineer.ink. No app file was changed.

| | |
|---|---|
| New pin | `e78bcd69e050fdb22d5ae63f792fae248405a46f` |
| Branch | `ink/app` on DrMxrcy/tcg-engines, a fast-forward of 24716f4c5 (39 commits) |

Wait for the v0.8.5 review and release before you pin it. Everything in [the handoff for 24716f4c5](2026-12-24-app-pin-handoff-24716f4c5.md) applies too.

## Fixed

- **Answers sent with a move (288, 294 to 297, 310):** illegal cards, modes, costs and early placements are refused with the move.
- **Order of triggers (289, 290, 301):** the resolving player picks the order first, quest with all checks each character in turn, and a repeated effect keeps the rest of its ability waiting.
- **Undo (291 to 293):** no undo after the end of a game, a shuffle or a mulligan decision.
- **Hidden information (298, 317, 318, 330):** a card that was seen can't be located after it moves or is shuffled, private log values stay private in every layer, and blind ink is not named to its owner.
- **Cards and rules (299, 300, 302 to 309):** effects for two different turns, ink drops with several opponents, strength conditions, Bodyguard, John Smith, Merlin's Wand, Evil Incarnate, "for each", discard modes and Bob Cratchit.
- **Bots (311 to 313, 339):** no look at the real deck before an optional look, every Shift considered, a winning quest first, and deck searches accepted.
- **Clocks (314, 315):** a clock that goes back gives no time, and a skip keeps the logs and event numbers.
- **Other (316, 337, 340):** names like "toString" are unknown cards, player replays show faceup deck tops, and the client reports a refused move.

## What changes in the app

- **Looks inside "you may", a sequence or a choice (288):** send the yes or the mode first, then the `destinations` when the cards are shown. One step for both is refused.
- **Deck searches (339):** a single match is offered too, with `minSelections: 0`. Until now it was taken. An empty answer means nothing was found. The yes and the card can still go together. Affects Alma Madrigal, Antonio Madrigal, Christopher Robin, Don't Be Nervous, The Glass Slipper, The Islands I Pulled from the Sea, Yzma and the like.
- **Blind ink (330):** the owner's board has a slot id for ink they never saw, until the game ends. Check code that looks up the owner's ink by its real id, such as animations.
- **Hidden sources (330):** the source of an effect is `hidden:card` when that card is back in a hidden zone. Do not use it as a key.
- **Trigger order (290):** a player who has to choose can't answer while the controller still has several triggers to order.
- **Choose one (296):** a mode sent ahead for a later choice that turns out to be illegal gives a new prompt.
- **Costs (295):** unknown keys in `costs` are refused.
- **Replays (337):** `filterReplayForPlayer(data, options)` and the player variant of the export options need `staticResources`. The app does not use them today.
- **Removed (318):** `forLogging` in the engine's `security.ts`.
- Stored games that relied on one of the refused answers, or on an automatic single find, can replay differently.

## Results (fivem, on this commit)

- Suites: engine 2027 pass, cards 12287, server adapter 58, interaction 61, types 78, 0 fail. Before (24716f4c5): engine 1920, cards 12250, adapter 54, interaction 61, 0 fail. Types, lint and format clean.
- Simulator tests, one process per file: 1620 pass, 0 fail (13 tests and one module failed before). They ran one commit earlier; the only later change is one added engine test.
- Bot games, on that same earlier commit: 100 with 2 players and the registry check, 40 with 4 (Coconut) and 40 with 3 (Pod), on each of the two versions. All have a winner, no issues, no refused bot move, and the average length is the same. Games do not play out move for move as before, because the bots changed.
- Review: self-review for every item, and one independent review of 17 high-risk plans by a different model. It found two real gaps, both fixed with a test (296 and 315). A third claim was not reproduced and has a test. The other two are filed for v0.8.6. An automated security check found one more hidden source id, fixed in 330.
- Speed was not measured for this version.

## Rulings to confirm

These were made by the agent from the rules, and the owner can overrule them: 330 (blind ink hidden from its owner), 336 (cards are drawn when the damage is prevented) and 338 (Graveyard of Christmas Future can be banished with nothing under it). No official answer was found for the card in 338.

## Known, not fixed (v0.8.6)

- The six bugs filed from this version: Shift and temporary effects, Sisu's reveal, Ursula's replayed song, a dropped strength bonus, the simulator's turn marker, and two suspected gaps in the bot. None is reproduced yet.
