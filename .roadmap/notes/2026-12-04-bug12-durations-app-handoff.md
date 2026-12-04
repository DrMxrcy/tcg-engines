# BUG-12 handoff to the app: Iago, Rapunzel and Gazelle durations

Date: 2026-12-04. Three fix branches cut from `6de59de1c`, one card each (one rule per upstream PR). Not pushed, not posted upstream.

| Card | Branch | Commit | Change |
|---|---|---|---|
| Iago - Loud-Mouthed Parrot (set1-80) | `fix/lorcana-iago-reckless-duration` | `bc56a8d38` | Reckless `until-start-of-next-turn` → `their-next-turn` |
| Rapunzel - High Climber (set8-101, Enchanted 8-214) | `fix/lorcana-rapunzel-cant-quest-duration` | `99c38b92f` | cant-quest `until-start-of-next-turn` → `their-next-turn` (both printings) |
| Gazelle - Angel with Horns (set6-88) | `fix/lorcana-gazelle-evasive-duration` | `9349fdccf` | Evasive: no duration → `until-start-of-next-turn` |

- "Their next turn" is keyed on the target's owner (`effect-registry.ts` resolveEffectWindow): an opposing target gets it on its player's next turn, a target of yours on your next turn.
- Suites on hp with all three applied: cards 10541 pass / 36 fail, engine 1371 / 2 = baseline; 0 new failures.
- Each commit passes `git apply --check` onto the stack pin `febf86cc6`.
- For the app: drop the `set1-80`, `set8-101` and `set6-88` corrections once pinned. The app's `timing-rules.test.ts` and timing ledgers should then read the printed timings from the engine directly.
