# Changelog (internal)

_Full work log — every item, including internal/dev work. The curated public changelog is CHANGELOG.md._

## v0.2.0 — (in progress)

### ✨ New
- (pending) From the CHORE-26 / FEAT-25 promo audit (dlpromos.ink 2026-12-04). Not reprints: need rules text from an official source before any card script.

## v0.1.1 — (in progress)

### 🐛 Fixed
- (pending) Hidden Trap and MegaBot let you pick one of their two effects again.
- (pending) Héctor Rivera lets you take a song from the cards he looks at.
- (pending) Items whose effect depends on a condition can be used as the printed rules allow.
- (pending) Characters that ask you to discard a card when played accept your choice.
- (pending) Woody and Lyle Rourke let you return or play the card you pick.
- (pending) Deck rules printed on cards are checked when a deck is built.

### ⚡ Improved
- (pending) Every card ability is checked so hidden rules mistakes are found and fixed.

## v0.1.0 — (in progress)

### ✨ New
- Lorcana: match rule options for Pack Rush: hand size, lore goal, empty deck, starting ink (upstream PR #237)
- Promo printings with no engine file of their own: 22 across P1, P2, C2 and P4, plus 4 Challenge promos numbered differently

### 🐛 Fixed
- Fixed on fork commit ad53549455a4b08a7024ab435f331a8ce61d852b (fix/lorcana-ambush-damage); upstream issue not yet posted
- Lorcana: automated scry planner reads the bottom of the deck (upstream #235)
- Lorcana card tests, group A: 17 stale look/scry/top-of-deck tests fail at 6de59de1
- Lorcana card tests, group B: 5 fixtures with lethal damage are banished when the card is played
- Lorcana: once-per-turn triggers are queued and resolve with no effect (group C, 4 card tests)
- Lorcana card tests, group D: 3 tests assert an old event-log shape
- Lorcana engine suite: 2 tests new at 6de59de1 fail
- Lorcana: Leaning Tower of Cheese-a gives Ward at four or more copies, ruling says exactly four (set14-101)
- Lorcana: Gigi - Best in Snow lost her printed Alert keyword (set11-189)
- Lorcana: optional pay-cost inside a trigger cannot be paid with an ink drop (Arthur - Novice Blacksmith set14-185 and kin)
- Lorcana: Anna - Diplomatic Queen pays 2 ink per mode, so the discard mode is free against an empty hand (set5-85)
- Lorcana: Iago, Rapunzel and Gazelle gain-keyword/restriction durations are wrong (set1-80, set8-101, set6-88)
- Lorcana: Dodge! asks Ward and Evasive as two choices and damage moves offer the wrong side (upstream issue #238, fork PR #1)
- Lorcana: Jafar - Lamp Thief puts the wrong card on the bottom (upstream PR #236)
- Lorcana: multi-card filtered scries may still stall the automated planner after the #235 fix (Abby Park, Fred, Belle, Mama Imelda, Roxanne)
- Promo: Pocahontas - Guiding the Tribe (PD1-003) plays a character with cost 1 or less, printed text says cost 1
- Promo: D23 Oswald - The Lucky Rabbit (d23-006) carries older, different rules wording than its base card (and Bruno Madrigal d23-004)
- Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)

### ⚡ Improved
- Review upstream public syncs 2026-W42 (#233) and W43 (#234) for Lorcana changes before the next rebase
- Post the Ambush! upstream issue (blocked on owner OK)
- (pending) Track upstream intake of #236, #237 and #238 so the app can return its pin to an upstream commit
- Audit EPCOT and other park/event promos against the engine, and record Coconut as out of scope
- Hand the app the 16 D23 promo to engine file mapping to settle the 13 fabricated D23 rows
- Promo definitions: assert each promo equals its base card and remove 18 cosmetic drifts (163 of 182 promo files have no test)
