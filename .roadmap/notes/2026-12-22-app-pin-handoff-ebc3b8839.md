# Pin handoff for the app: 43af13169 -> ebc3b8839 (engine v0.8.0)

**Superseded by [5b6497aa5 (v0.8.1)](2026-12-22-app-pin-handoff-5b6497aa5.md).** This note still lists what v0.8.0 changes for the app.

Date: 2026-12-22. From the engine roadmap to illumineer.ink. No app file was changed.

| | |
|---|---|
| New pin | `ebc3b88396a56b060b3e76c8f247d697dff81b22` |
| Branch | `ink/app` on DrMxrcy/tcg-engines, a fast-forward of 43af13169 |

If the app has not moved to 43af13169 yet, it can go straight to this pin. The points in [the v0.7.0 handoff](2026-12-22-app-pin-handoff-43af13169.md) then apply too, including "Drain live games before the deploy".

## Fixed

The five faults listed as "known, not fixed" in the v0.7.0 handoff:

- **BUG-212:** a `resolveBag` move can carry only the player's own answers. Event data and other internal fields sent with it are ignored. `playCard` no longer accepts `eventSnapshot`.
- **BUG-215:** Prince John - Gold Lover, Lady Tremaine - Sinister Socialite, and Woody and Buzz's choice refuse a card they cannot play. The player keeps the use and can choose again or decline.
- **BUG-216:** the bot keeps Just in Time and When You Need Help, Just Call when it has nothing to play with them.
- **BUG-217:** a free play that is skipped because the hand has no card for it writes the same public "declined" line as a real decline. The same goes for optional discards. An opponent can still see that no pause came before the line.
- **BUG-218:** with 3-4 players, Flynn Rider, Tiana, Source of the Vine and Hades - Looking for a Deal no longer get stuck when the deciding player leaves. "Unless their player pays or discards" counts as not done, whether the prompt was open or still waiting.

Two found while checking the 25 most-played cards (CHORE-184):

- **"Takes no damage from the challenge"** ends with that challenge. It used to protect in a later one when no damage had been dealt (Rafiki - Mystical Fighter, Boo - Energetic Child, Peter Pan - Pirate's Bane, Raya - Leader of Heart).
- **Retro Evolution Device** cannot be used without a character to banish.

## What changes in the app

- **Drain live games before the deploy.** Moves that are now refused, and the different result when a player leaves, mean that a move tail recorded on an older pin may not replay.
- **Log lines:** a skipped free play now shows as "declined" next to the move that caused it. For triggers this replaces the "ability skipped" line.
- **Ability manifest:** Retro Evolution Device has a new `condition`, so regenerate the manifest and ledger.
- **Coverage report:** [2026-12-22-play-rate-coverage-report.json](2026-12-22-play-rate-coverage-report.json) has a row per ability of your top 25: 27 of 28 verified. Mike Wazowski - Heroic Climber has one open question. The tests named there can be used as fixtures.

## Results (fivem)

- Suites on this commit: engine 1877 pass, 1 fail; cards 12003 pass, 7 fail; server adapter 52 pass. The 8 failures are the known baseline (match admission; `generate-legacy-card-map`). Types clean.
- Bot games on `d389458e5`, one commit earlier (the last commit changes only log lines): 200 two-player games play out exactly as on 43af13169. 4 players: 200 Coconut and 200 Pod games; 3 players: 100 Coconut games. Every game ended with a winner, no errors.

An independent reviewer (Fable) read the changes twice. The first pass found one wrong result and several smaller faults, all fixed. The second pass said ship and named one remaining log leak. That leak and the same one for optional discards are fixed and tested, but those two log changes were not reviewed again.

## Known, not fixed

- Flynn Rider, 3-4 players: a challenging player who has already picked "discard a card" and leaves before choosing the card leaves Flynn's player with nothing instead of 2 lore.

## Not waiting on you any more

Ranks 26 to 50 of the play-rate list and the "Dogs" deck for the search-bot comparison are parked as ideas. Send them whenever you have them; no engine version waits for them.
