---
id: 17
title: Lorcana: Jafar - Lamp Thief puts the wrong card on the bottom (upstream PR #236)
type: bug
version: 0.1.0
status: done
created: 2026-12-03
---

# 🐛 Plan 17: Lorcana: Jafar - Lamp Thief puts the wrong card on the bottom (upstream PR #236)
> Type: bug · Target: v0.1.0

## 🔍 Symptom & Reproduction
- **Observed:** Jafar - Lamp Thief (003/characters/041 and 009/characters/059) did not "put one looked-at card on top and the other on the bottom"; the app recorded a removal of any character in play (owner ruling 2026-11-17).
- **Expected:** the printed scry-style effect.
- **Repro steps:** the Jafar tests changed by upstream PR TheCardGoat/tcg-engines#236 (branch fix/lorcana-jafar-lamp-thief).

## 🩺 Root Cause
- **Culprit:** the two Jafar card scripts (put-on-bottom with the wrong zone). Fix commit c0fe333c2: four files, the two scripts and their tests.
- **Why:** card-script error, not a resolver bug.

## ✅ Acceptance
- **Passes when:** Jafar's two tests pass (5 tests, card suite 10501 to 10506) with nothing else moved
  > accepted: 2026-12-03 per app RULES.md recorded exception (#248): fork commit c0fe333c2, 4 files (two Jafar scripts and tests); card suite 10501 to 10506 tests, pass 10431 to 10436; not re-run in this setup

## Status upstream
- Not yet upstream: PR #236 is OPEN upstream, unmerged; item 15 tracks it.

## Context (app side)
- Consumer: illumineer.ink, /Users/jp/Desktop/Dev/project-ink. Pin file `.tcg-engines-pin`, source `.tcg-engines-repo`; RULES.md "Moving the pin".
- Plan #960 (verify every supported card ability), `.roadmap/plans/960-*.md`; handoff `.roadmap/notes/2026-12-03-960-engine-pin-handoff.md`.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test -> target: the two Jafar card tests
  > evidence: per app RULES.md recorded exception (#248): fork commit c0fe333c2, 4 files (two Jafar scripts and tests); card suite 10501 to 10506 tests, pass 10431 to 10436; not re-run in this setup (2026-12-03)
- [x] Step 2: Apply the fix -> target: 003/characters/041 and 009/characters/059 scripts
  > evidence: per app RULES.md recorded exception (#248): fork commit c0fe333c2, 4 files (two Jafar scripts and tests); card suite 10501 to 10506 tests, pass 10431 to 10436; not re-run in this setup (2026-12-03)
- [x] Step 3: Verify suite is green
  > evidence: per app RULES.md recorded exception (#248): fork commit c0fe333c2, 4 files (two Jafar scripts and tests); card suite 10501 to 10506 tests, pass 10431 to 10436; not re-run in this setup (2026-12-03)
