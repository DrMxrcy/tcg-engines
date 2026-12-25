# Triage: adversarial review of 890e74980 (2026-12-24)

The review covered ink/app 890e74980. It was checked by reading the code at 35bdfceb1; no test was run. A plan marked "not reproduced yet" starts with a reproduction test, and a finding that does not reproduce is closed with that test.

## No fix planned
- Finding 1 (manual moves through the server dispatch): not a regression. Plan 195 tried serverOnly and reverted it because the app's forced boards use dispatch. Its ruling stands: in-process calls are trusted and the app allow-lists client moves.
- Findings 2 and 3, and the replay and save part of 19: fixed in v0.8.4 by plans 259 to 263 and 284 to 287. The review's exact cases are replayed in v0.8.5.
- Finding 8: plan 281 in v0.8.4.

## Filed
- #288 (v0.8.5), finding 4: Lorcana: a "you may" look at the deck accepts an answer sent before the cards are shown (Priscilla - Efficient Clerk, Cinderella - Unintentional Icon)
- #289 (v0.8.5), finding 5: Lorcana: "quest with all" lets a second character quest without paying its ink (RC - Remote-Controlled Car)
- #290 (v0.8.5), finding 6: Lorcana: an opponent who has to choose can resolve a trigger before its controller picks the order
- #291 (v0.8.5), finding 7: Lorcana: a finished game can be undone after a concede or a winning quest
- #292 (v0.8.5), finding 22: Lorcana: a shuffle can be undone
- #293 (v0.8.5), finding 22: Lorcana: keeping the whole hand as the last mulligan can be undone after turn 1 has started
- #294 (v0.8.5), finding 17: Lorcana: a required target can be left out when another part of the effect is filled
- #295 (v0.8.5), finding 17: Lorcana: the check on which card an effect may play can be skipped
- #296 (v0.8.5), finding 17: Lorcana: an activated ability accepts a choose-one mode that does not exist
- #297 (v0.8.5), finding 17: Lorcana: targets are accepted unchecked when a prompt has no legal card
- #298 (v0.8.5), finding 10: Lorcana: a looked-at or revealed card can still be located after it moves or the deck is shuffled
- #299 (v0.8.5), finding 18: Lorcana: a "next turn" effect ends the same effect that is active this turn
- #300 (v0.8.5), finding 18: Lorcana: in a 3 or 4 player game the Supercharge choice goes to the wrong opponent
- #301 (v0.8.5), finding 18: Lorcana: Sisu - Uniting Dragon finishes before her repeat is answered
- #302 (v0.8.5), finding 21: Lorcana: a strength bonus stays after its "while this has N strength" condition stops being true
- #303 (v0.8.5), finding 21: Lorcana: a Bodyguard this attacker cannot challenge still protects the others
- #304 (v0.8.5), finding 21: Lorcana: John Smith - Undaunted Protector blocks choosing him together with another character
- #305 (v0.8.5), finding 21: Lorcana: Merlin's Wand discounts every card when no name was chosen
- #306 (v0.8.5), finding 21: Lorcana: Maleficent & Diablo - Evil Incarnate is not offered her ink Shift with fewer than five characters in the discard
- #307 (v0.8.5), finding 21: Lorcana: "for each" repeats keep the first target when the target is written another way
- #308 (v0.8.5), finding 21: Lorcana: a discard mode is offered when no card fits its filter
- #309 (v0.8.5), finding 21: Lorcana: cards put under Mickey Mouse - Bob Cratchit from the discard may not count as leaving it (Kristoff - Icy Explorer)
- #310 (v0.8.5), finding 21: Lorcana: one card may pay two exert costs of the same ability
- #311 (v0.8.5), finding 20: Lorcana: the bot reads its real deck before a look at the top cards
- #312 (v0.8.5), finding 20: Lorcana: the bot never shifts onto an exerted or drying character, or onto an item
- #313 (v0.8.5), finding 20: Lorcana: the deck-aware bot can play a card before a quest that wins the game
- #314 (v0.8.5), finding 9: Lorcana: skipping a stalling player clears the game log and restarts event numbers
- #315 (v0.8.5), finding 22: Lorcana: a clock that runs backwards gives a player extra time
- #316 (v0.8.5), finding 13: Lorcana: a deck entry or player named like a built-in ("toString") is read as a card or crashes
- #317 (v0.8.5), finding 12: Lorcana: a private value inside another private value reaches a player who may not see it
- #318 (v0.8.5), finding 19: Lorcana: the state prepared for logging still holds every hand and deck
- #319 (v0.8.5), finding 2, 3, 8, 19 and 25: Lorcana: replay the review cases on the v0.8.4 fixes and replace the tests that check nothing
- #320 (v0.8.6), finding 11: Shared: a crafted replay file can use up all memory on import
- #321 (v0.8.6), finding 14: Shared: deck text with a very long line or millions of blank lines is slow to read
- #322 (v0.8.6), finding 15: Shared: a replay step with a bad list position breaks playback
- #323 (v0.8.6), finding 16: Shared: after one failed refresh the game connection can drop for good
- #324 (v0.8.6), finding 24: Shared: one storage error hides the saved replays until the page is reloaded
- #325 (v0.8.6), finding 23 and 26: Lorcana: measure the speed and small-gap findings of the review and file only the proven ones

## Findings 23 and 26, checked by plan 325
Measured on fivem at ink/app 3682057ca, or read in the code where it says so.

Proven and filed:
- Deck text with unknown card names: 39 ms for 1 name, 498 ms for 15, 1.8 s for 60, 12.1 s for 400, 30.5 s for 1,000. #358.
- Cost choices of the bot: 8 offers with 8 cards in hand, none with 9 or more. #359.
- Manual moves take NaN, Infinity and 1.5 for damage, lore and ink drops. #360.
- With 3 or 4 players the bot takes a player who left as its opponent. #361.
- The bot is never offered "banish this character" for Megara - Captivating Cynic. #362.
- normalizeNetworkView loses the active reveals (1 in the compact state, 0 after). #363. No caller today.
- normalizationBaselineCache keeps about 9 KB for every match (17 MB for 2,000). #364. No caller today.
- security.ts: the move name list is not enforced, "__proto__" sets a prototype, the rate limiter never forgets a player. #365. No caller today.

Proven, but too small to change:
- alter-hand.ts builds all 128 combinations of a 7 card hand: 0.009 ms each time.
- Replay seek: 7.9 ms for 24 steps of a 49 KB state and 36.6 ms at 198 KB, starting from a checkpoint. Without checkpoints 500 steps need 174 ms and 756 ms; recordings have one every 25 steps. In the Lorcana engine's own replay a jump is an array lookup.
- Planning on a board of 12 against 12 characters: 176 moves, 343 ms the first time and about 180 ms after.
- Target combinations are listed before they are cut: at most 255 with the default pool of 8 (ruling of plan 247). Only a caller that raises the limit pays more.
- The two shared packages named @tcg/shared differ in 210 lines of types.ts. That is upstream's layout; plans 321 and 340 fixed the differences that did harm.

Refuted, or no effect found:
- The search effect does shuffle when no card fits (fixed before this check).
- A negative amount in resolveBag removes nothing: 4 damage stays 4. An amount outside the printed range is capped on purpose when the effect resolves.
- "No" to an optional second step does not skip the mandatory first one: the choice of its target stays open and no damage is dealt.
- Shift ignores a raised cost: only Gantu - Experienced Enforcer raises costs, for actions and items, and none of those has Shift.
- The sort key without the named card and the costs only breaks ties, and the order of the list decides then, the same way each time (read in the code).
- A player target next to slotted targets is left out of the check: no card and no caller sends both (read in the code).
- A very deep input does not overflow calculateDepth: the size limit refuses it first.
- The server sends the full state over its transport: that transport stays inside the process, where the state is known anyway. The network goes through getViewerState (read in the code).

## Order
- v0.8.5 is in build order: legal play and hidden information first, then card rules, the bot, the clock and bad input. The items for findings 4, 5, 6, 7, 10, 17 and 22 (undo) should be in the next app pin.
- The "choose-one mode that does not exist" item comes after plan 267.
- v0.8.6 was planned as shared code the app does not import, plus the deck text limits. It also got the Lorcana fixes 341 to 357, so the app needs it.
