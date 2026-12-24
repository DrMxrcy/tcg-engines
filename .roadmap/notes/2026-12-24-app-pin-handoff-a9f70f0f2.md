# Pin handoff for the app: 5b6497aa5 -> a9f70f0f2 (engine v0.8.2)

Date: 2026-12-24. From the engine roadmap to illumineer.ink. No app file was changed.

| | |
|---|---|
| New pin | `a9f70f0f246d686a8c98fc20522680d12c78ed8e` |
| Branch | `ink/app` on DrMxrcy/tcg-engines, a fast-forward of 5b6497aa5 |

Everything in [the v0.8.1 handoff](2026-12-22-app-pin-handoff-5b6497aa5.md) applies too.

## Fixed

- **BUG-221:** moves read current static bonuses (Isabela Madrigal - Golden Child quests for 1, not 4).
- **BUG-222:** a move that shows a hidden card can't be undone.
- **BUG-223:** effects can't play a card their player is forbidden to play. Free plays offer only legal cards.
- **BUG-224:** "same name" and "named X" match two-name cards and ignore case.
- **BUG-225:** inking a card from the discard counts as a card leaving the discard.
- **BUG-226:** Shift discard, deck-bottom and exert-items costs need distinct cards, never the card being played. Includes Hand-in-the-Box - Sid's Toy.
- **BUG-227:** a Shift with a discard cost is offered only when the cost can be paid.
- **BUG-228:** a random deck-bottom order follows the match seed.

## What changes in the app

- `canUndo` is false in more cases: after a random pick, and after a card the player could not see is moved to where they can see it. Undo barrier reasons gained `random` and `leave-hidden-zone`.
- When a "you may play ... for free" trigger has only forbidden cards, no prompt opens; it is logged as a decline, as for any free play with no legal card.
- New refusal codes: `SHIFT_DISCARD_DUPLICATE`, `SHIFT_DISCARD_SELF`, `DECK_BOTTOM_SHIFT_TARGET_SELF`, `INVALID_EXERT_TARGETS_DUPLICATE`, `PUT_ON_DECK_BOTTOM_TARGET_SELF`.
- `RegistryProvider.warmFor` was removed.

## Results (fivem, on this commit)

- Suites: engine 1879 pass, 1 fail; cards 12044 pass, 7 fail; server adapter 52 pass. The 8 failures are the known baseline: `normal match admission rejects additional seats` and 7 x `generate-legacy-card-map`. They are outdated tests, fixed in v0.8.3 (BUG-254). Types, lint and format clean.
- Bot games: 210 of 210 two-player games play out exactly as on 96f4c1640, the tip before the release review. 75 games with 3 players and 75 with 4 all ended with a winner, with no issues.
- Two independent reviewers read the whole range. They found BUG-223 incomplete and one missed call site of BUG-226, both fixed in be3ef4d2b and a9f70f0f2. Those two fixes had self-review, tests and the bot games, not a second independent review.

## Known, not fixed (v0.8.3)

- BUG-255: some other ways out of the discard fire no "leaves your discard" trigger.
- BUG-256: the replacement index can be stale when two engines share a match ID.
- BUG-257: Merlin's Wand with a two-name card.
- BUG-253: a filtered player view carries the match seed. The app already strips it.
