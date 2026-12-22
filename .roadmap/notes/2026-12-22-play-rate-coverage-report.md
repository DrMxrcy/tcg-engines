# Ability check of the 25 most-played cards (2026-12-22)

Plan 184. The full rows, with card id, ability and test path, are in [the JSON report](2026-12-22-play-rate-coverage-report.json).

- 28 listed abilities on 25 cards: 27 verified, 1 open question, 0 without an engine model.
- Seven cards were already fully covered by their tests. 18 cards got new tests.
- Two bugs were found and fixed in v0.8.0: "takes no damage from the challenge" could protect in a later challenge (Rafiki - Mystical Fighter, Boo - Energetic Child, Peter Pan - Pirate's Bane, Raya - Leader of Heart), and Retro Evolution Device could be used with no character to banish.
- Open question: Mike Wazowski - Heroic Climber, FIND A FRIEND. When the player declines to take the character card, the engine puts it on the bottom of the deck. Neither the printed text nor the rules references settle this.

The app can reuse the test boards as fixtures for its own checks. Ranks 26 to 50 were never received and are parked as an idea.
