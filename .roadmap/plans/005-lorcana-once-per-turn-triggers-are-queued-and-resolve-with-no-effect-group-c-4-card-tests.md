---
id: 5
title: Lorcana: once-per-turn triggers are queued and resolve with no effect (group C, 4 card tests)
type: bug
version: 0.1.0
status: planned
created: 2026-12-03
---

# 🐛 Plan 5: Lorcana: once-per-turn triggers are queued and resolve with no effect (group C, 4 card tests)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** 4 card tests fail at 6de59de1 (group C): `012/characters/154` Bruno Madrigal - Oasis Oracle; `011/characters/092` and `230` Tod - Knows All the Tricks; `008/characters/034` Alma Madrigal - Accepting Grandmother. A "once per turn" trigger is queued and resolves with no effect.
- **Expected:** to be settled first from the rules: either the tests are stale or the engine drops a trigger that should resolve.
- **Repro steps:** run the 4 test files at 6de59de1.

## 🩺 Root Cause
- **Culprit:** unknown which side is wrong. "Once per turn" is now checked when the trigger resolves (CR 6.1.13.2 as upstream's `resolve-bag.ts` cites it); the app's `data/comprehensive-rules.pdf` predates that rule, so the rule text must be obtained before judging.
- **Why:** per the app's RULES.md #750 exception the failing tests all assume the old check point. Real risk if the engine is wrong: a card's first use of the turn silently does nothing. Not re-verified here.

## ✅ Acceptance
- **Passes when:** the current Comprehensive Rules text for once-per-turn is quoted in the plan ruling and decides test-vs-engine
- **Passes when:** if the tests are stale they pass after the update; if the engine is wrong a regression test fails before the fix and passes after, and the 4 tests pass
- **Fails if:** any other once-per-turn card changes behaviour

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [ ] Step 1: Find the current CR once-per-turn / 6.1.13.2 text and write it as a ruling on this item -> target: .roadmap ruling
- [ ] Step 2: Fix the side the rules say is wrong (tests or resolve-bag.ts) -> target: the 4 test files or upstream resolve-bag.ts
- [ ] Step 3: Verify: card suite fail count drops by 4, engine suite unchanged
