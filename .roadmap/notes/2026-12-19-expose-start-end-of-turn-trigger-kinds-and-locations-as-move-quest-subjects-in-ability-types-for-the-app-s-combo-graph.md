# Expose start/end-of-turn trigger kinds and locations as move/quest subjects in ability types, for the app's combo graph (app ask 5)

App handoff 2026-12-19 ask 5 (/Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md): the app's ast-combo-graph.ts skips start-of-turn and end-of-turn triggers and locations as subjects, which turn-phase engines need. Needs a public type change: ask the owner before planning. Ask 6 (ability coverage: 2130 of 3827 verified in the app manifest) is served by CHORE-75 and the LorcanaJSON clarifications check.
