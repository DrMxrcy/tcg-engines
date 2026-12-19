# Expose start/end-of-turn trigger kinds and locations as move/quest subjects in ability types, for the app's combo graph (app ask 5)

App handoff 2026-12-19 ask 5 (/Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md): the app's ast-combo-graph.ts skips start-of-turn and end-of-turn triggers and locations as subjects, which turn-phase engines need. Needs a public type change: ask the owner before planning. Ask 6 (ability coverage: 2130 of 3827 verified in the app manifest) is served by CHORE-75 and the LorcanaJSON clarifications check.

## Resolved 2026-12-19: no engine change needed

The public ability types on ink/app (5b8b5bed3) already carry what the app's combo graph skips: trigger events `start-turn` (51 card files) and `end-turn` (52), with unused aliases `start-of-turn` / `end-of-turn`, and `move` (20); location subjects in `on`: `YOUR_LOCATIONS`, `CHARACTERS_HERE`, `CHARACTERS_AT_LOCATION`, `CHARACTERS_MOVED_HERE`, `CHARACTER_HERE`, `YOUR_CHARACTERS_OR_LOCATIONS` (`lorcana-types/src/abilities/trigger-types.ts`). The skip is a choice in the app's `src/lib/synergy/ast-combo-graph.ts:14`; the app can read these today. Removed from the incubator.
