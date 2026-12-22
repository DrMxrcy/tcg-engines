# Pin handoff for the app: ebc3b8839 -> 5b6497aa5 (engine v0.8.1)

Date: 2026-12-22. From the engine roadmap to illumineer.ink. No app file was changed.

| | |
|---|---|
| New pin | `5b6497aa5b018e8fe61feca0d9fdded7e86b7c94` |
| Branch | `ink/app` on DrMxrcy/tcg-engines, a fast-forward of ebc3b8839 and 43af13169 |

The app can go straight to this pin. Everything in [the v0.8.0 handoff](2026-12-22-app-pin-handoff-ebc3b8839.md) applies too, including "Drain live games before the deploy" and the manifest regeneration.

## Fixed

- **BUG-220:** Flynn Rider - Breaking and Entering, 3-4 players. A challenging player who picked "discard a card" and leaves before choosing the card has not discarded, so Flynn's player gains 2 lore. This was the one fault listed as "known, not fixed" in v0.8.0.

## What changes in the app

Nothing beyond the v0.8.0 list. A pending effect can carry a new optional field, `pickedFrom` (the printed choice an option was picked from). It is public card text and can be ignored.

## Results (fivem, on this commit)

- Suites: engine 1877 pass, 1 fail; cards 12004 pass, 7 fail; server adapter 52 pass. The 8 failures are the known baseline. Types and lint clean.
- Bot games: 200 two-player games play out exactly as on the reference. 4 players: 200 Coconut and 200 Pod games; 3 players: 100 Coconut games. Every game ended with a winner, no errors.
- An independent reviewer read this fix and the two log changes of v0.8.0 that had not been reviewed: verdict ship.
