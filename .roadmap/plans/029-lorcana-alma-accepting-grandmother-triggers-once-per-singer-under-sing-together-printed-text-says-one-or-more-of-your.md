---
id: 29
title: Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 29: Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Found during BUG-5. Sing Together with 2 singers queues 2 THE MIRACLE IS YOU bag items (test 008/characters/034 'readies all singers when multiple characters sing together': expected 1, received 2). play-card.ts emits one sing event per singer; triggered-abilities/index.ts declares deduplicatedSingBatches but never uses it. once-per-song (Pepa's marker) does not fit Alma: it scopes the usage key per song, which breaks her once-per-turn check (tried, reverted). Second item resolves with no effect, so the visible cost is an extra prompt.
- **Expected:** one THE MIRACLE IS YOU per song, readying every singer of that song ("whenever one or more of your characters sings a song").
- **Repro steps:** 008/characters/034 test "readies all singers when multiple characters sing together" (Sing Together with 2 singers): bag count 2, expected 1.

## 🩺 Root Cause
- **Culprit:** `play-card.ts` emits one sing event per singer; `finalizeResolutionBoundary` (triggered-abilities/index.ts) declares `deduplicatedSingBatches` but never uses it.
- **Why:** nothing marks Alma's trigger as one-per-song. Pepa's `once-per-song` marker fits the "one or more" wording, but alone it song-scopes the usage key, which broke Alma's once-per-turn check.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-03 e135ce19d: Sing Together with 2 singers queues 1 THE MIRACLE IS YOU and readies both singers
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-03 Alma Sing Together test fails on 6de59de1c (12 pass 1 fail), passes on fix (13 pass 0 fail)
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the baseline (29 card + 2 engine named; 36/2 in this environment)
  > accepted: 2026-12-03 cards 10538 pass / 35 fail (baseline minus the Alma failure), engine 1371 / 2; 0 new failures
- **Passes when:** "whenever one of your characters sings" triggers (Isabela, Dolores, Antonio) still trigger per singer, and Alma's once-per-turn still holds
  > accepted: 2026-12-03 Isabela, Dolores, Antonio tests pass unchanged (no once-per-song, dedupe not applied); Alma "only triggers once per turn" passes
- **Fails if:** a previously green card or engine test goes red

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: regression test: existing 008/034 Alma "readies all singers when multiple characters sing together" (one of the 29 baseline failures; expected bag 1, received 2) fails on 6de59de1c: Madrigal sing tests 12 pass 1 fail (hp bun). Branch fix/lorcana-one-or-more-singers-once-per-song e135ce19d. (2026-12-03)
- [x] Step 2: Apply the fix
  > evidence: e135ce19d: sing triggers marked once-per-song dedupe per (source, ability, song) in finalizeResolutionBoundary (uses the declared deduplicatedSingBatches); usage key stays turn-wide when a per-turn limit is also present; Alma gets once-per-song. hp: Madrigal sing tests 13 pass 0 fail (Alma, Pepa, Antonio, Isabela, Dolores); engine + cards check-types 0; vp lint/fmt clean; stack apply-check passes. Review: verifier (sonnet, fresh context) CONFIRMED. (2026-12-03)
- [x] Step 3: Verify suite is green
  > evidence: hp bun suites on e135ce19d: cards 10538 pass / 35 fail, engine 1371 / 2; comm vs baseline: 0 new, 1 gone (the Alma Sing Together test). (2026-12-03)
