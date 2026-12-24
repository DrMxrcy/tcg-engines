---
id: 256
title: Lorcana: the printed replacement index is cached by state ID and match ID, so another engine with the same match ID can serve a stale one
type: bug
version: 0.8.3
status: done
created: 2026-12-24
foundIn: 221
---

# 🐛 Plan 256: Lorcana: the printed replacement index is cached by state ID and match ID, so another engine with the same match ID can serve a stale one
> Type: bug · Target: v0.8.3

## 🔍 Symptom & Reproduction
- **Observed:** effects/replacement-effects.ts:35 and :70. Reproduced by the v0.8.2 release review with a forced shared match ID: Lilo - Bundled Up takes 1 damage instead of 0 at the same state ID.
- **Expected:** Damage prevention is read from the game the move is played in.
- **Repro steps:** Load the same match ID into two engines, let the one without Lilo - Bundled Up deal damage, then challenge Lilo in the other.

## 🩺 Root Cause
- **Culprit:** `buildPrintedReplacementIndex` in runtime-moves/effects/replacement-effects.ts
- **Why:** The index was cached for the whole process by state ID and match ID. It is now built for each event.

## ✅ Acceptance
- **Passes when:** the repro steps above no longer reproduce the symptom
  > accepted: 2026-12-24 195-lilo-bundled-up.test.ts "prevents the damage even after another engine read the same state": Lilo is banished on the old engine, undamaged on the new one
- **Passes when:** the regression test fails on the old code and passes on the fix
  > accepted: 2026-12-24 195-lilo-bundled-up.test.ts "prevents the damage even after another engine read the same state": Lilo is banished on the old engine, undamaged on the new one
- **Fails if:** the simulation or a normal game becomes measurably slower.

## 🛠️ Checklist
- [x] Step 1: Write a reproduction test
  > evidence: 195-lilo-bundled-up.test.ts "prevents the damage even after another engine read the same state": Lilo is banished on the old engine, undamaged on the new one (2026-12-24)
- [x] Step 2: Apply the fix
  > evidence: ink/app f6fe46f17 (2026-12-24)
- [x] Step 3: Verify suite is green
  > evidence: full suites on fivem at 059163204: engine 1907 pass / 0 fail, cards 12069 / 0, adapter 53 / 0; types 0 errors; format and lint clean (2026-12-24)

## ⚖️ Rulings

- **Ruling (2026-12-24, agent):** v0.8.3 release review: speed was measured on 2026-12-24. 14 games, two runs each: 42.7 and 43.2 ms per bot action before (a9f70f0f2), 33.8 and 39.3 ms after (3d2f35f09). Not slower.
