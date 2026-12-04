---
id: 29
title: Lorcana: Alma - Accepting Grandmother triggers once per singer under Sing Together, printed text says one or more of your characters (set8-034, also Pepa set7-037)
type: bug
version: 0.1.0
status: active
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
- **Passes when:** the regression test fails on the old code and passes on the fix
- **Passes when:** Lorcana card suite and engine suite (bun) show no new failure beyond the baseline (29 card + 2 engine named; 36/2 in this environment)
- **Passes when:** "whenever one of your characters sings" triggers (Isabela, Dolores, Antonio) still trigger per singer, and Alma's once-per-turn still holds
- **Fails if:** a previously green card or engine test goes red

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: regression test: existing 008/034 Alma "readies all singers when multiple characters sing together" (one of the 29 baseline failures; expected bag 1, received 2) fails on 6de59de1c: Madrigal sing tests 12 pass 1 fail (hp bun). Branch fix/lorcana-one-or-more-singers-once-per-song e135ce19d. (2026-12-03)
- [ ] Step 2: Apply the fix
- [ ] Step 3: Verify suite is green
