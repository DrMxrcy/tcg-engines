# Pin handoff for the app: d7105382a -> 4af072e49 (engine v0.8.4)

**Superseded by [the handoff for 24716f4c5](2026-12-24-app-pin-handoff-24716f4c5.md). Do not pin this commit.**

Date: 2026-12-24. From the engine roadmap to illumineer.ink. No app file was changed.

| | |
|---|---|
| New pin | `4af072e49352715988c147c8a918f50b3bfb7b7c` |
| Branch | `ink/app` on DrMxrcy/tcg-engines, a fast-forward of d7105382a (31 commits) |

Everything in [the v0.8.3 handoff](2026-12-24-app-pin-handoff-d7105382a.md) applies too, except its "not fixed" list: all of it is done here.

## Fixed

- **Hidden information (259 to 263, 283 to 287, 329):** public logs, the board, the filtered view, saves and player replays no longer name cards a viewer may not see: cards facedown under a card, cards chosen from a hidden hand or inkwell, private looks, the own deck, and the cards of a player who left.
- **Cards (268 to 278, 327, 264):** 72 card files follow their printed text. The widest: "challenges another character" no longer triggers on a location (17 cards). Television Set shows its card only to you.
- **Choices (266, 267, 282, 326):** a "choose one" mode without a card to choose is refused while another mode has one, for played cards, prompts and activated abilities. Declining a chosen player's "you may" keeps the later steps. MegaBot can't be chosen as its own target.
- **Rules (279, 280):** "that character" effects do nothing to a card that already left play. An ability with a chosen cost is not offered while its card is exerted or drying.
- **Undo (281, 283, 286):** one undo takes back a move with its automatic triggers. No undo after a revealed card or after a player left.
- **Checks (264, 265):** the skipped tests run, and the log translation check runs with the tests.

## What changes in the app

- **Undo:** one server undo reverts the move and its automatic triggers. The comment in `undone-moves.ts` assumes two undos. Stored games with two undo rows for one move replay differently.
- **Ids:** facedown cards of others have slot ids on the board, `hidden:inkwell:<owner>:<i>` and `hidden:limbo:<owner>:<i>`, also in `cardsUnder`. The owner keeps the real ids of their own ink. The chooser of a prompt sees the offered facedown cards under their real id, on the board too.
- **App rules to check:** `hidden-info.ts:105-109` and `board-masks.ts:145` still treat a facedown card under your own card as yours to see. It is not (CR 8.4.2).
- **New log keys:** public `lorcana.effect.resolve.privateCardsChosen`, `lorcana.outcome.privateCardsPutOnBottom`, `lorcana.outcome.privateCardReturnedToHand`; private `lorcana.private.effect.resolve.cardsChosen.detail`. The count message replaces `targetSelection` when every chosen card is hidden.
- **Prompts:** Charles Muntz is answered with `destinations`. Ursula, Louis and Zipper can't be declined. A mode that can't be done has `legal: false`, and sending it gives `ILLEGAL_CHOICE_OPTION`.
- **Replay export** takes `{ role: "judge" } | { role: "player"; playerID; playerView }`.
- Thomas O'Malley's reveal is visible to everyone. Pongo's look ends with the turn at the latest.
- Stored games that used one of the changed cards can replay differently.

## Results (fivem, on this commit)

- Suites: engine 1920 pass, 0 fail; cards 12235 pass, 0 fail; server adapter 54 pass, 0 fail. Before (d7105382a): engine 1909, cards 12097, adapter 54, 0 fail. Types, lint and format clean.
- Bot games: 210 with 2 players, 42 with 3, 28 with 4 and 42 with Coconuts, all with a winner and no issues. 248 of the 252 two- and three-player games play out exactly as on v0.8.3. The other four change at 266acd8db (two), 4719c5888 and 147b47e98, all commits that change play on purpose. 56 games with the registry check ran on bdfd8a32b, no issues.
- Simulator tests: 1614 pass, 13 fail. Two failures are missing package links on the test box. The other 11 are older than this version (328).
- Review: two fresh independent reviewers read the range up to bdfd8a32b, one the hidden-information part and one the rest. They found six real gaps, now fixed in 326, 327 and 329, each with a test that fails before the fix, plus the two in 330. One claim (Aurora - Waking Beauty) was wrong. The fixes after bdfd8a32b had self-review, tests and the bot games, not a second independent review.
- Speed was not measured again for this version.

## Known, not fixed (v0.8.5 and v0.8.6)

- 330: the owner's board keeps the id of ink they never saw, and `activeEffects` is not redacted.
- 328: the 11 simulator failures.
- 288 to 325: findings of the multi-model review of 890e74980.
