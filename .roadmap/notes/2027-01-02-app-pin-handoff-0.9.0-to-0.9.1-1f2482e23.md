# App pin handoff: v0.9.0 to v0.9.1

- **From:** `ce9371a6225a08a45c44ebdf541c0e3a04cb9416` (v0.9.0)
- **To:** `1f2482e23b0070edcf02f7cf0db4cf4d4960aaa2` (v0.9.1, tip of `ink/app`; fast-forward, 4 commits)
- **Urgency:** none. The app can finish its move to v0.9.0 and take this with the next pin move. The full handoff for v0.9.0 stays valid: `2027-01-01-app-pin-handoff-full-d908535f0-to-0.9.0-ce9371a62.md`.

## What changes

| Plan | Commit | Change |
|---|---|---|
| 420 | `490d66d9a` | Simulator test and a dead link on the developer page. Nothing the app imports. |
| 421 | `12308678c` | Before the bot calls a challenge free, it counts what the abilities of every opponent take. |
| 422 | `383b43712` | The bot counts Resist when it looks at damage. Until now it always read 0. |
| 423 | `1f2482e23` | The bot weighs the cost of a challenge against the strike it allows (Wasabi - Called into Battle). |

Only the choices of the bot change. No rules, card definitions, public exports, saved state or dependencies change, so no app code has to change. Recorded bot games with a fixed seed can take a different course.

## Evidence on `1f2482e23`

- Engine 2259 pass / 1 skip / 0 fail (the baseline is zero failures). Cards 12575 pass / 0 fail. Simulator 1621 pass / 9 skip / 0 fail. Interaction 61, server adapter 60, types 79, all 0 fail. Type checks 0 errors.
- 240 random games with real cards without a fault; 240, 96 and 96 bot games with 2, 3 and 4 seats, all with a winner.
- Paired games against v0.9.0 on 1f2482e23. 12 decks with Resist and damage cards, 2496 games a style: board-control 0.505 (se 0.0017), aggressive 0.506 (se 0.0019), best-deck-aware 0.507 (se 0.0019). 11 decks with the answering abilities, 2112 games a style: 0.508 (se 0.0035), 0.501 (se 0.0009), 0.507 (se 0.0026). Tournament decks: exactly 0.500, they play none of the changed situations. No refused move.

## Not checked

- The app's own suites and browser tests.
- An independent review covered 421 and found 422 and 423. The fixes for those two were reviewed by their author only, with tests that fail on the old code.
