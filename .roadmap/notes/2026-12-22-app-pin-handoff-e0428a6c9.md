# Pin handoff for the app: 161274836 -> e0428a6c9 (engine v0.7.0)

Date: 2026-12-22. From the engine roadmap to illumineer.ink. No app file was changed.
The app can finish its move to `16127483680e3cd9b13f756f64e8360d55c51b5f` (v0.6.0) first: that commit stays on origin and `ink/app` is never rewritten. Both reported faults are still in it; this pin fixes them.

| | |
|---|---|
| New pin | `e0428a6c9f0db8839db8edd7e4d7280bb5e0a906` |
| Branch | `ink/app` on DrMxrcy/tcg-engines, a fast-forward of 161274836 |

## Your two reports

1. **Syndrome - Out for Revenge: fixed (BUG-209).** The bot is offered only Robots in hand costing 8 or less, valid Shift bases, and one decline. With no such Robot, the question is not asked at all.
   - The same cause affected other "play for free" cards (Vine Pod, The Return of Hercules, Chernabog, Woody, and others).
   - Fergus - Outpost Builder, Kronk - Head of Security, Prince Naveen - Ukulele Player, Jim Hawkins - Space Traveler, Aladdin - Research Assistant and Pocahontas - Guiding the Tribe accepted a card they cannot play and used up the trigger. Such a pick is now refused, and the player can still choose again or decline.
2. **Flynn Rider, Tiana, Source of the Vine: fixed (BUG-210).** When a move runs on the server, the player who decides is asked at once. The controller is still asked when there are several triggers to order, or when they are the current player.
   - In a bot turn (acting-player scope) the other seat's trigger still waits for that seat, as before.

## What changes in the app

- **Drain live games before the deploy.** Two moves disappear from recorded games: the controller's click on the BUG-210 cards, and questions that had no possible answer. A move tail recorded on an older pin may not replay.
- **Declines have no targets.** A declined "you may" is now one bot candidate without `targets`; there used to be one per target. Code that counts or caps candidates sees fewer.
- **The default bot inks differently (FEAT-211).** `board-control-lore-race` keeps the last copy of a Shift base or Shift card while its partner is ready and another card can be inked. The deck-aware bots are unchanged.
  - 3,200 paired matches with Shift decks, both seats: the new bot won 53.2% (standard error 0.3) against its old self, and broke a ready pair 140 times instead of 4,177.
  - 800 matches without Shift decks: 50.0%.
  - The deck-aware bot won 49.2% (standard error 0.3) with the same change, so it stays off there.
- **Simulation labels:** measure them again on this pin. Keep `ML_SIM_LABELS_IN_GATE` off until then.

## Your bot and simulation handoff (handoff-2, P0 list)

- **Seeds:** already aligned. Both decks kept the same order in 400 of 400 paired games.
- **Telemetry:** seen, played, inked and dead-in-hand counts already exist in your current pin.
- **Leaks:** the player view has hidden other players' cards since v0.5.0.
- **Search bot, WASM, self-play:** not planned. The search bot won 44-48% against the simple bot at 20-78 seconds per game.

## If you skip 161274836

These v0.6.0 points then apply too: the new `collection` zone and `collectionCardIds`, and the Coconut card list, which is separate from the 14 sets.

## Results (fivem)

- Engine suite 1874 pass, 1 fail; card suite 11945 pass, 7 fail; server adapter 52 pass. The 8 failures are the known baseline (match admission; `generate-legacy-card-map`). Types clean.
- 200 two-player bot games against v0.6.0: 1 plays out differently. Four games contain a different choice, and in all four the old answer named a card that could not be played or a decline with a needless target.
- 4 players: 200 Coconut and 200 Pod games; 3 players: 100 Coconut games. Every game ended with a winner, no errors.

Known, not fixed: BUG-212 (v0.8.0). A `resolveBag` move can carry its own event data and replace the stored data. The app is not exposed, because it builds every resolve move from the server's own option list. Keep it that way.
