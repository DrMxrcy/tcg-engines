# D23 promos: engine mapping for the app's 13 "fabricated" D23 rows (CHORE-27)

Date: 2026-12-04. Sources: dlpromos.ink (D23 set, 17 printings), Mushu Report wiki (event of each promo); snapshots in `promo-sources/`.

## The engine's 16 D23 files match the real D23 set
dlpromos D23 #1-16 equal the engine's `d23-001`..`d23-016` by number, name and version (Héctor Rivera carries the accent in the engine). dlpromos also lists **D23 #0 Oswald - Unpredictable Rabbit**, which the engine does not have (a new card, not a reprint; out of scope, see FEAT-25 note).

## What the app's two "sets" really were
The app's rows (`scripts/remove-fabricated-d23-promos.ts`, BUG-316) have invented names, but their set split and counts line up exactly with two real D23 Expo collector's sets (Mushu Report):

| App set (rows) | Real product | Real cards | Engine |
|---|---|---|---|
| D23-2022 (7) | D23 Expo 2022 Collector's Set: P1 #1-7 | Mickey Mouse - Brave Little Tailor, Stitch - Rock Star, Elsa - Snow Queen, Cruella De Vil - Miserable as Usual, Maleficent - Monstrous Dragon, Robin Hood - Unrivaled Archer, Captain Hook - Forceful Duelist | no p1-001..007 files (FEAT-25); rules resolve through the base cards |
| D23-2024 (6) | D23 Expo 2024 Collector's Set: D23 #1-6 | Mickey Mouse - Brave Little Tailor, Cinderella - Stouthearted, Ursula - Deceiver, Bruno Madrigal - Undetected Uncle, Vanellope von Schweetz - Sugar Rush Princess, Oswald - The Lucky Rabbit | d23-001..006 |

The mapping is by product and count, not by card: the app rows' names ("Maleficent - Monarch of Mean", "Rapunzel - Nature's Arc", ...) are not real, so no row maps to a specific card. Recommendation for the app: keep deleting the 13 rows (BUG-316) and, if the Expo sets are wanted, import the real P1 #1-7 and D23 #1-6 printings.

## Full engine table
| Engine file | Card | dlpromos |
|---|---|---|
| 001/characters/d23-001 | Mickey Mouse - Brave Little Tailor | D23 1 |
| 002/characters/d23-002 | Cinderella - Stouthearted | D23 2 |
| 003/characters/d23-003 | Ursula - Deceiver | D23 3 |
| 004/characters/d23-004 | Bruno Madrigal - Undetected Uncle | D23 4 |
| 005/characters/d23-005 | Vanellope von Schweetz - Sugar Rush Princess | D23 5 |
| 006/characters/d23-006 | Oswald - The Lucky Rabbit | D23 6 |
| 004/characters/d23-007 | Mickey Mouse - Playful Sorcerer | D23 7 |
| 008/characters/d23-008 | Iago - Out of Reach | D23 8 |
| 012/characters/d23-009 | Woody - Leader of the Toys | D23 9 |
| 011/characters/d23-010 | Angel - Siren Singer | D23 10 |
| 011/characters/d23-011 | Pocahontas - Following the Wind | D23 11 |
| 013/characters/d23-012 | Mushu - Stealthy Dragon | D23 12 |
| 014/characters/d23-013 | Héctor Rivera - Gone to Pieces | D23 13 |
| 010/characters/d23-014 | Judy Hopps - Uncovering Clues | D23 14 |
| 012/characters/d23-015 | Mr. Incredible - Taking Out the Trash | D23 15 |
| 007/characters/d23-016 | Mad Hatter - Unruly Eccentric | D23 16 |
