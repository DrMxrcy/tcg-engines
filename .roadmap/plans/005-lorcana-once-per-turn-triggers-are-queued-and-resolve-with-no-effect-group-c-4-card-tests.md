---
id: 5
title: Lorcana: once-per-turn triggers are queued and resolve with no effect (group C, 4 card tests)
type: bug
version: 0.1.0
status: done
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
  > accepted: 2026-12-03 CR 2.2.0 6.1.13.2 and 6.1.1 quoted in the 2026-12-03 ruling (PDF pdftotext lines 1182-1184, 1038-1040); verdict: tests stale
- **Passes when:** if the tests are stale they pass after the update; if the engine is wrong a regression test fails before the fix and passes after, and the 4 tests pass
  > accepted: 2026-12-03 tests stale: Bruno, Tod, Tod Enchanted pass after the update (hp, 4 files 21 pass / 1 fail). The 4th, Alma, fails for an unrelated reason and moved to BUG-29 (ruling 2026-12-03)
- **Fails if:** any other once-per-turn card changes behaviour

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Find the current CR once-per-turn / 6.1.13.2 text and write it as a ruling on this item -> target: .roadmap ruling
  > evidence: CR 2.2.0 PDF fetched from files.disneylorcana.com, pdftotext lines 1038-1040 (6.1.1) and 1182-1184 (6.1.13.2); hp run of the 4 files at 6de59de1: 17 pass / 4 fail (2026-12-03)
- [x] Step 2: Fix the side the rules say is wrong (tests or resolve-bag.ts) -> target: the 4 test files or upstream resolve-bag.ts
  > evidence: fix/lorcana-once-per-turn-stale-tests baab0c555 (from 6de59de1c), tests only. hp docker bun 1.4.5: 4 files 21 pass / 1 fail (Alma, split out); lorcana-cards tsc --noEmit exit 0; vp fmt --check clean on the 3 files (2026-12-03)
- [x] Step 3: Verify: card suite fail count drops by 4, engine suite unchanged
  > evidence: hp docker bun 1.4.5, same env before/after: card suite 6de59de1c 10537 pass / 36 fail -> baab0c555 10541 pass / 33 fail; gone: Bruno once-per-turn, Tod and Tod Enchanted third-time; no new failures. Engine 1371 pass / 2 fail both. (36 = the 29 named + 7 generate-legacy-card-map env failures in this setup) (2026-12-03)

## ⚖️ Rulings

- **Ruling (2026-12-03, owner):** CR 2.2.0 (effective 2026-07-09) 6.1.13.2: "Once - An ability with this duration can happen only a single time within the specified period listed after the word once. The ability checks to see if it has fully resolved previously. If it has, it resolves with no effect." 6.1.1: an ability with an effect that "didn't happen or resolved with no effect ... isn't fully resolved." Verdict: engine right, 3 tests stale (Bruno: a declined first use does not spend once; Tod x2: readying an already-ready Tod is no effect, so it does not spend a use). Alma's failure is not once-per-turn: her definition lacks Pepa's once-per-song restriction, so Sing Together queues 2 triggers; fix the card file.
- **Ruling (2026-12-03, claude):** Correction: the ruling above was written by Claude from the CR 2.2.0 text, not by the owner (CLI default --by owner).
- **Ruling (2026-12-03, claude):** Scope: Alma's failing test is not a once-per-turn issue (see the Alma bug item filed 2026-12-03), so BUG-5 closes the 3 stale tests; the card suite drops by 3, not 4.
