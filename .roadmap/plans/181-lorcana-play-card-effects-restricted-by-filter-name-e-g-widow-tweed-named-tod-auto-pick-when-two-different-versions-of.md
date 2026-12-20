---
id: 181
title: Lorcana: play-card effects restricted by filter.name (e.g. Widow Tweed, "named Tod") auto-pick when two different versions of that name are playable
type: bug
version: 0.4.0
status: done
created: 2026-12-20
---

# 🐛 Plan 181: Lorcana: play-card effects restricted by filter.name (e.g. Widow Tweed, "named Tod") auto-pick when two different versions of that name are playable
> Type: bug · Target: v0.4.0

## 🔍 Symptom & Reproduction
- **Observed:** Found in the BUG-173 lane: buildPlayCardSelectionContext still returns early for filter.name effects, so with two different full names (same name, different versions) one is played automatically. BUG-173 fixed only sameNameAsChosenCard. Reproduce with a real card before fixing; start after BUG-173 merges (selection-context.ts).
- **Expected:**
- **Repro steps:**

## 🩺 Root Cause
- **Culprit:**
- **Why:**

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-20 not reproducible: Widow Tweed plays the returned Tod (probe 2 pass, both orders); the auto-pick is the correct rule
- **Passes when:** the regression test fails on the old code and passes on the fix
  > failed: 2026-12-20 not applicable: no fix
- **Fails if:** <previously green test or adjacent behavior breaks>

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: probe on fivem lane 181 (b5a63f6d8): returned Tod played, hand Tod untouched, both card orders · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 2: Apply the fix
  > evidence: no change: not a bug (ruling 2026-12-20) · forced past empty template (Root Cause, Acceptance) (2026-12-20)
- [x] Step 3: Verify suite is green
  > evidence: no code change · forced past empty template (Root Cause, Acceptance) · forced past unaccepted acceptance (#2) (2026-12-20)

## ⚖️ Rulings

- **Ruling (2026-12-20, engine):** 2026-12-20: not a bug. The only play-card effect with filter.name is Widow Tweed - Kindly Soul (011/026): "If that character is named Tod, you may play him for free". "Him" is the returned Tod only (pronoun rule; Into the Inklands/Wilds Unknown release-note ruling on "him"), so auto-playing the returned card is correct and a picker would allow an illegal choice. Probe on fivem (two different Tods, both orders): the returned Tod is played, the hand Tod stays. Redo as a picker only if a future card says "play a character named X" (any copy).
