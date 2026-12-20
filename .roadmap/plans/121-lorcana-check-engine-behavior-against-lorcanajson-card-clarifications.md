---
id: 121
title: Lorcana: check engine behavior against LorcanaJSON card clarifications
type: chore
version: 0.4.0
status: done
created: 2026-12-19
---

# Plan 121: Lorcana: check engine behavior against LorcanaJSON card clarifications
> Type: chore · Target: v0.4.0

## 🎯 Target Scope & Boundaries
- **Core objective:** LorcanaJSON (`lorcanajson.org/files/current/en/allCards.json`, generated 2026-11-08) carries `clarifications` (official Q&A rulings copied from set release notes) on 125 cards, `errata` on 8 and `historicData` on 74. For each clarification, find a card test on `ink/app` that asserts it; list the ones with none; write tests for those; route failures with `roadmap.py bug --found-in <this id>`. Also check the 8 errata against the engine card text. Helps app ask 6 (fewer abilities the app treats as unknown) and the app's rules answers. Set 14 rulings are already covered by CHORE-113: skip them here.
- **Out of scope:** changes the app does not need; any public type change beyond additive fields or exports (ask the owner first).

## 🏗️ Architectural Blueprint
- **Files to modify:** tests beside the cards in submodules/lorcana/packages/lorcana/lorcana-cards/src/cards; a notes file listing clarification -> test
- **Schema/interface changes:** additive only.
- **Downstream impact:** the app reads it through its wrappers in `src/lib/engine/tcg/` after a pin move under its RULES.md.

## ✅ Acceptance
- **Passes when:** a notes file maps every clarification on sets 1-13 (set 14 is covered by CHORE-113; Illumineer's Quest Q1-Q3 cards are out of scope) to a test path or to "no test"
  > accepted: 2026-12-19 notes/2026-12-19-chore-121-clarifications.md maps all 131 rulings (sets 1,2,3,9; no other set 1-13 has clarifications) to a test path or status
- **Passes when:** every "no test" ruling gets a test, or a recorded reason it cannot be tested in the engine
  > accepted: 2026-12-19 every untested ruling got a test (91 pass, 9 skipped-failing with bug ids); 5 untestable with recorded reasons in the notes
- **Passes when:** failing rulings are filed as bugs, not fixed in this item
  > accepted: 2026-12-19 9 failing rulings filed as BUG-163..171 in v0.4.0; no engine file changed in this item
- **Passes when:** focused tests and `check-types` are green on the test box, and the card and engine suites show no new failure against the baseline.
  > accepted: 2026-12-19 fivem at ink/app c41c61cc9: engine 1666 pass / 1 fail (normal match admission, baseline); cards 11529 pass / 35 skip / 7 fail (generate-legacy-card-map x7, baseline; +91 pass, +9 ruling skips); lorcana-cards check-types clean; vp fmt/lint clean; errata: 8 checked, engine matches (Befuddle text field outdated)
- **Fails if:** a seeded game plays differently with the change than without it (telemetry and exports only read), except where this plan says so.

## 🚶 Step-by-Step Checklist
- [x] Step 1: Map clarifications and errata to existing tests; write the notes file -> target: .roadmap/notes
  > evidence: 4 read-only scouts (sonnet) mapped 131 rulings on 125 cards: {"tested":26,"untested":100,"untestable":5}; 8 errata checked by hand (engine matches; Befuddle text field outdated); notes/2026-12-19-chore-121-clarifications.md + notes/chore-121/*.json (2026-12-19)
- [x] Step 2: Tests for unmapped rulings, sets 1-7 -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: sets 1-3: 70 new ruling tests (19+26+25 pass, 1+4+3 skipped failing -> BUG-163..170), runner 84/1/0, 105/5/0, 107/3/0 on fivem; executor agents per set, parent spot review; ink/app c41c61cc9 (2026-12-19)
- [x] Step 3: Tests for unmapped rulings, sets 8-13 -> target: submodules/lorcana/packages/lorcana/lorcana-cards/src/cards
  > evidence: set 9 (only set 8-13 with clarifications): 21 pass, 1 skip (Mickey Trumpeter -> BUG-164), runner 63/5/0 on fivem; ink/app c41c61cc9 (2026-12-19)
- [x] Step 4: Errata check and full suites against the baseline -> target: test box
  > evidence: fivem at ink/app c41c61cc9: engine 1666 pass / 1 fail (normal match admission, baseline); cards 11529 pass / 35 skip / 7 fail (generate-legacy-card-map x7, baseline; +91 pass, +9 ruling skips); lorcana-cards check-types clean; vp fmt/lint clean; errata: 8 checked, engine matches (Befuddle text field outdated) (2026-12-19)

## 📚 Sources
- App handoff 2026-12-19: /Users/jp/Desktop/Dev/handoff-2026-12-12-v115/ai-audit-2026-12-19/engine-handoff.md (app plans #1403, #1429, #1430, #1432, #1435). Constraints from the app: additive, backward-compatible exports only; deterministic under a seed; no network or model calls; every ask ships with a test; report each commit SHA and the asks it covers.
